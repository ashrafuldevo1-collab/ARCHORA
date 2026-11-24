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
    const existing = await db.quotation.findUnique({ where: { id } })
    if (!existing) return fail('Not found', 404)

    const data: Record<string, unknown> = {}
    for (const f of ['title', 'projectScope', 'timeline', 'validUntil', 'terms', 'noteToClient', 'currency', 'status']) {
      if (typeof body[f] === 'string') data[f] = body[f]
    }
    if (typeof body.projectId === 'string' || body.projectId === null) data.projectId = body.projectId

    // Recalculate totals when items change
    if (Array.isArray(body.items)) {
      const items = body.items.slice(0, 30).map((it: Record<string, unknown>, i: number) => {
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
      const subtotal = items.reduce((s: number, it: { total: number }) => s + it.total, 0)
      const taxRate = Number(body.taxRate ?? existing.taxRate) || 0
      const discount = Number(body.discount ?? existing.discount) || 0
      data.taxRate = taxRate
      data.discount = discount
      data.subtotal = subtotal
      data.total = subtotal + (subtotal * taxRate) / 100 - discount
      await db.quotationItem.deleteMany({ where: { quotationId: id } })
      data.items = { create: items }
    }

    const quotation = await db.quotation.update({
      where: { id },
      data,
      include: { items: { orderBy: { order: 'asc' } }, client: { select: { id: true, name: true, email: true, company: true } } },
    })
    await logActivity('QUOTATION_UPDATED', { session, entity: 'Quotation', entityId: id, detail: quotation.quoteNumber, req })
    return ok(quotation)
  } catch (e) {
    console.error(e)
    return fail('Failed to update quotation', 500)
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    const q = await db.quotation.delete({ where: { id } })
    await logActivity('QUOTATION_DELETED', { session, entity: 'Quotation', entityId: id, detail: q.quoteNumber, req })
    return ok({ success: true })
  } catch {
    return fail('Failed to delete quotation', 400)
  }
}
