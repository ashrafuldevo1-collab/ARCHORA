import { db } from '@/lib/db'
import { ok, fail, guardCsrf, logActivity } from '@/lib/api-helpers'

// Public secure quotation view + response via access token

export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params
  try {
    const quotation = await db.quotation.findUnique({
      where: { accessToken: token },
      include: {
        client: { select: { name: true, email: true, company: true } },
        project: { select: { title: true, slug: true, coverImage: true } },
        items: { orderBy: { order: 'asc' } },
      },
    })
    if (!quotation) return fail('Invalid quotation link', 404)

    // Mark as VIEWED once
    if (quotation.status === 'SENT') {
      await db.quotation.update({ where: { id: quotation.id }, data: { status: 'VIEWED', viewedAt: new Date() } })
    }
    const validUntil = quotation.validUntil ? new Date(quotation.validUntil) : null
    const expired = validUntil ? validUntil.getTime() < Date.now() : false

    return ok({
      ...quotation,
      expired,
      client: quotation.client ? { name: quotation.client.name, company: quotation.client.company } : null,
    })
  } catch (e) {
    console.error(e)
    return fail('Failed to load quotation', 500)
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const { token } = await params

  let body: { response?: string }
  try {
    body = await req.json()
  } catch {
    return fail('Invalid body')
  }
  const response = body.response === 'ACCEPTED' ? 'ACCEPTED' : body.response === 'DECLINED' ? 'DECLINED' : null
  if (!response) return fail('Invalid response')

  try {
    const quotation = await db.quotation.findUnique({ where: { accessToken: token } })
    if (!quotation) return fail('Invalid quotation link', 404)
    if (quotation.status === 'ACCEPTED' || quotation.status === 'DECLINED') {
      return ok({ status: quotation.status, alreadyResponded: true })
    }
    const validUntil = quotation.validUntil ? new Date(quotation.validUntil) : null
    if (validUntil && validUntil.getTime() < Date.now()) {
      await db.quotation.update({ where: { id: quotation.id }, data: { status: 'EXPIRED' } })
      return fail('This quotation has expired', 410)
    }

    await db.quotation.update({
      where: { id: quotation.id },
      data: { status: response, respondedAt: new Date() },
    })
    await db.notification.create({
      data: {
        clientId: quotation.clientId,
        audience: 'CLIENT',
        title: response === 'ACCEPTED' ? `Proposal ${quotation.quoteNumber} accepted` : `Proposal ${quotation.quoteNumber} declined`,
        body: response === 'ACCEPTED' ? 'Thank you. Our team will begin onboarding immediately.' : 'The studio has been notified of your decision.',
        type: response === 'ACCEPTED' ? 'SUCCESS' : 'WARNING',
      },
    })
    await logActivity(`QUOTATION_${response}`, { entity: 'Quotation', entityId: quotation.id, detail: quotation.quoteNumber, req })
    return ok({ status: response })
  } catch (e) {
    console.error(e)
    return fail('Failed to record response', 500)
  }
}
