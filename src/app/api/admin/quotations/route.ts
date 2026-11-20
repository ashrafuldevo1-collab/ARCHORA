import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const quotations = await db.quotation.findMany({
    include: {
      client: { select: { id: true, name: true, email: true, company: true } },
      project: { select: { title: true, slug: true, coverImage: true } },
      items: { orderBy: { order: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return ok(quotations)
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)

  try {
    const body = await req.json()
    const clientId = typeof body.clientId === 'string' ? body.clientId : ''
    if (!clientId) return fail('clientId is required')
    const client = await db.client.findUnique({ where: { id: clientId } })
    if (!client) return fail('Client not found', 404)

    const count = await db.quotation.count()
    const quoteNumber = `AR-Q-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`
    const items = Array.isArray(body.items)
      ? body.items.slice(0, 30).map((it: Record<string, unknown>, i: number) => {
          const quantity = Number(it.quantity) || 1
          const unitPrice = Number(it.unitPrice) || 0
          return {
            description: String(it.description || 'Service'),
            detail: typeof it.detail === 'string' ? it.detail : undefined,
            quantity,
            unit: typeof it.unit === 'string' ? it.unit : 'lot',
            unitPrice,
            total: quantity * unitPrice,
            order: i,
          }
        })
      : []

    const subtotal = items.reduce((s: number, it: { total: number }) => s + it.total, 0)
    const taxRate = Number(body.taxRate) || 0
    const discount = Number(body.discount) || 0
    const total = subtotal + (subtotal * taxRate) / 100 - discount

    const quotation = await db.quotation.create({
      data: {
        quoteNumber,
        clientId,
        consultationId: typeof body.consultationId === 'string' ? body.consultationId : undefined,
        projectId: typeof body.projectId === 'string' ? body.projectId : undefined,
        title: String(body.title || `Proposal ${quoteNumber}`),
        projectScope: typeof body.projectScope === 'string' ? body.projectScope : undefined,
        timeline: typeof body.timeline === 'string' ? body.timeline : undefined,
        validUntil: typeof body.validUntil === 'string' ? body.validUntil : undefined,
        subtotal,
        taxRate,
        discount,
        total,
        currency: typeof body.currency === 'string' ? body.currency : 'USD',
        status: 'DRAFT',
        terms: typeof body.terms === 'string' ? body.terms : undefined,
        noteToClient: typeof body.noteToClient === 'string' ? body.noteToClient : undefined,
        accessToken: `qt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`,
        items: { create: items },
      },
      include: { items: true, client: { select: { id: true, name: true, email: true, company: true } } },
    })
    await logActivity('QUOTATION_CREATED', { session, entity: 'Quotation', entityId: quotation.id, detail: quoteNumber, req })
    return ok(quotation, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to create quotation', 500)
  }
}
