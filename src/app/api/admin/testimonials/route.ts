import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  return ok(await db.testimonial.findMany({ orderBy: { createdAt: 'desc' } }))
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const quote = String(body.quote || '').trim()
    const clientName = String(body.clientName || '').trim()
    if (!quote || !clientName) return fail('Client name and quote are required')
    const t = await db.testimonial.create({
      data: {
        clientName,
        clientRole: typeof body.clientRole === 'string' ? body.clientRole : undefined,
        clientCompany: typeof body.clientCompany === 'string' ? body.clientCompany : undefined,
        projectRef: typeof body.projectRef === 'string' ? body.projectRef : undefined,
        rating: Math.min(Math.max(Number(body.rating) || 5, 1), 5),
        quote,
        quoteBn: typeof body.quoteBn === 'string' ? body.quoteBn : undefined,
        photo: typeof body.photo === 'string' ? body.photo : undefined,
        isFeatured: !!body.isFeatured,
      },
    })
    await logActivity('TESTIMONIAL_ADDED', { session, entity: 'Testimonial', entityId: t.id, req })
    return ok(t, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to add testimonial', 500)
  }
}
