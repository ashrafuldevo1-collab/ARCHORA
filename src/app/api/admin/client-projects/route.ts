import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const list = await db.clientProject.findMany({
    include: {
      client: { select: { id: true, name: true, email: true } },
      project: { select: { id: true, title: true, slug: true, coverImage: true, status: true } },
      milestones: { orderBy: { order: 'asc' } },
      documents: true,
    },
    orderBy: { createdAt: 'desc' },
  })
  return ok(list)
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const clientId = String(body.clientId || '')
    const projectId = String(body.projectId || '')
    if (!clientId || !projectId) return fail('clientId and projectId required')
    const exists = await db.clientProject.findUnique({
      where: { clientId_projectId: { clientId, projectId } },
    })
    if (exists) return fail('Client is already assigned to this project')

    const milestones = Array.isArray(body.milestones)
      ? body.milestones.slice(0, 12).map((m: Record<string, unknown>, i: number) => ({
          title: String(m.title || `Phase ${i + 1}`),
          description: typeof m.description === 'string' ? m.description : undefined,
          dueDate: typeof m.dueDate === 'string' ? m.dueDate : undefined,
          status: typeof m.status === 'string' ? m.status : 'PENDING',
          order: i,
        }))
      : []

    const cp = await db.clientProject.create({
      data: {
        clientId,
        projectId,
        progress: Math.min(Math.max(Number(body.progress) || 0, 0), 100),
        startedAt: typeof body.startedAt === 'string' ? body.startedAt : undefined,
        dueDate: typeof body.dueDate === 'string' ? body.dueDate : undefined,
        milestones: { create: milestones },
      },
      include: { milestones: true, project: true, client: { select: { name: true } } },
    })
    await db.notification.create({
      data: {
        clientId,
        audience: 'CLIENT',
        title: 'Project access granted',
        body: `You now have access to "${cp.project.title}". Milestones and documents will appear in your portal.`,
        type: 'INFO',
        link: '#/client',
      },
    })
    await logActivity('CLIENT_PROJECT_CREATED', { session, entity: 'ClientProject', entityId: cp.id, req })
    return ok(cp, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to assign project', 500)
  }
}
