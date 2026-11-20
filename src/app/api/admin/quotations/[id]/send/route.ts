import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

// Marks a DRAFT quotation as SENT and notifies the client
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params

  try {
    const quotation = await db.quotation.findUnique({ where: { id }, include: { client: true } })
    if (!quotation) return fail('Not found', 404)

    await db.quotation.update({ where: { id }, data: { status: 'SENT', sentAt: new Date() } })
    await db.notification.create({
      data: {
        clientId: quotation.clientId,
        audience: 'CLIENT',
        title: `New proposal: ${quotation.quoteNumber}`,
        body: `A quotation "${quotation.title}" (${quotation.currency} ${quotation.total.toLocaleString()}) is ready for your review.`,
        type: 'QUOTATION',
        link: `#/quotation/${quotation.accessToken}`,
      },
    })
    await logActivity('QUOTATION_SENT', { session, entity: 'Quotation', entityId: id, detail: quotation.quoteNumber, req })

    const updated = await db.quotation.findUnique({ where: { id }, include: { items: true, client: { select: { id: true, name: true, email: true, company: true } } } })
    return ok(updated)
  } catch (e) {
    console.error(e)
    return fail('Failed to send quotation', 500)
  }
}
