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
    for (const f of ['clientName', 'clientRole', 'clientCompany', 'projectRef', 'quote', 'quoteBn', 'photo']) {
      if (typeof body[f] === 'string') data[f] = body[f]
    }
    if (typeof body.rating === 'number') data.rating = Math.min(Math.max(body.rating, 1), 5)
    if (typeof body.isFeatured === 'boolean') data.isFeatured = body.isFeatured
    const t = await db.testimonial.update({ where: { id }, data })
    await logActivity('TESTIMONIAL_UPDATED', { session, entity: 'Testimonial', entityId: id, req })
    return ok(t)
  } catch (e) {
    console.error(e)
    return fail('Failed to update testimonial', 500)
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    await db.testimonial.delete({ where: { id } })
    await logActivity('TESTIMONIAL_DELETED', { session, entity: 'Testimonial', entityId: id, req })
    return ok({ success: true })
  } catch {
    return fail('Failed to delete testimonial', 400)
  }
}
