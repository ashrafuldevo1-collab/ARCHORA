import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    const body = await req.json()
    const data: Record<string, unknown> = {}
    for (const f of ['title', 'titleBn', 'excerpt', 'excerptBn', 'description', 'descriptionBn', 'image', 'icon', 'priceFrom']) {
      if (typeof body[f] === 'string') data[f] = body[f]
    }
    if (Array.isArray(body.features)) data.features = JSON.stringify(body.features.slice(0, 12))
    if (typeof body.order === 'number') data.order = body.order
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive
    const service = await db.service.update({ where: { id }, data })
    await logActivity('SERVICE_UPDATED', { session, entity: 'Service', entityId: id, detail: service.title, req })
    return ok(service)
  } catch (e) {
    console.error(e)
    return fail('Failed to update service', 500)
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    await db.service.delete({ where: { id } })
    await logActivity('SERVICE_DELETED', { session, entity: 'Service', entityId: id, req })
    return ok({ success: true })
  } catch {
    return fail('Failed to delete service', 400)
  }
}
