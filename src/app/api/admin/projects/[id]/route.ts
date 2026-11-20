import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity, safeJson } from '@/lib/api-helpers'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  const project = await db.project.findUnique({
    where: { id },
    include: { category: true, images: { orderBy: { order: 'asc' } } },
  })
  if (!project) return fail('Not found', 404)
  return ok({ ...project, specs: safeJson<{ label: string; value: string }[]>(project.specs, []) })
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params

  try {
    const body = await req.json()
    const data: Record<string, unknown> = {}
    const strFields = ['title', 'titleBn', 'location', 'clientName', 'description', 'descriptionBn', 'concept', 'conceptBn', 'completionDate', 'size', 'status', 'coverImage', 'videoUrl']
    for (const f of strFields) if (typeof body[f] === 'string') data[f] = body[f]
    if (typeof body.categoryId === 'string' || body.categoryId === null) data.categoryId = body.categoryId
    if (typeof body.clientPrivate === 'boolean') data.clientPrivate = body.clientPrivate
    if (typeof body.isFeatured === 'boolean') data.isFeatured = body.isFeatured
    if (Array.isArray(body.specs)) data.specs = JSON.stringify(body.specs.slice(0, 20))

    // Replace gallery if images array provided
    if (Array.isArray(body.images)) {
      await db.projectImage.deleteMany({ where: { projectId: id } })
      data.images = {
        create: body.images.slice(0, 40).map((img: { url: string; caption?: string; captionBn?: string; type?: string; order?: number }, i: number) => ({
          url: String(img.url || ''),
          caption: img.caption || undefined,
          captionBn: img.captionBn || undefined,
          type: img.type || 'GALLERY',
          order: img.order ?? i,
        })),
      }
    }

    const project = await db.project.update({ where: { id }, data, include: { images: { orderBy: { order: 'asc' } }, category: true } })
    await logActivity('PROJECT_UPDATED', { session, entity: 'Project', entityId: id, detail: project.title, req })
    return ok({ ...project, specs: safeJson<{ label: string; value: string }[]>(project.specs, []) })
  } catch (e) {
    console.error(e)
    return fail('Failed to update project', 500)
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    const p = await db.project.delete({ where: { id } })
    await logActivity('PROJECT_DELETED', { session, entity: 'Project', entityId: id, detail: p.title, req })
    return ok({ success: true })
  } catch {
    return fail('Failed to delete — it may be referenced by client records', 400)
  }
}
