import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

// Update client project: progress, schedule, milestones (full replace), documents append via /documents
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    const body = await req.json()
    const existing = await db.clientProject.findUnique({ where: { id }, include: { project: true } })
    if (!existing) return fail('Not found', 404)

    const data: Record<string, unknown> = {}
    if (typeof body.progress === 'number') data.progress = Math.min(Math.max(body.progress, 0), 100)
    if (typeof body.startedAt === 'string') data.startedAt = body.startedAt
    if (typeof body.dueDate === 'string') data.dueDate = body.dueDate

    if (Array.isArray(body.milestones)) {
      await db.projectMilestone.deleteMany({ where: { clientProjectId: id } })
      data.milestones = {
        create: body.milestones.slice(0, 12).map((m: Record<string, unknown>, i: number) => ({
          title: String(m.title || `Phase ${i + 1}`),
          titleBn: typeof m.titleBn === 'string' ? m.titleBn : undefined,
          description: typeof m.description === 'string' ? m.description : undefined,
          dueDate: typeof m.dueDate === 'string' ? m.dueDate : undefined,
          completedAt: typeof m.completedAt === 'string' ? m.completedAt : undefined,
          status: typeof m.status === 'string' ? m.status : 'PENDING',
          order: i,
        })),
      }
    }

    const cp = await db.clientProject.update({ where: { id }, data, include: { milestones: { orderBy: { order: 'asc' } }, documents: true, project: true } })
    await db.notification.create({
      data: {
        clientId: existing.clientId,
        audience: 'CLIENT',
        title: 'Project updated',
        body: `"${existing.project.title}" progress is now ${cp.progress}%.`,
        type: 'MILESTONE',
        link: '#/client',
      },
    })
    await logActivity('CLIENT_PROJECT_UPDATED', { session, entity: 'ClientProject', entityId: id, detail: `progress=${cp.progress}`, req })
    return ok(cp)
  } catch (e) {
    console.error(e)
    return fail('Failed to update client project', 500)
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    await db.clientProject.delete({ where: { id } })
    await logActivity('CLIENT_PROJECT_DELETED', { session, entity: 'ClientProject', entityId: id, req })
    return ok({ success: true })
  } catch {
    return fail('Failed to remove assignment', 400)
  }
}
