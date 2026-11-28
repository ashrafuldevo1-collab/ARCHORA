import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin } from '@/lib/api-helpers'
import { rateLimit, clientIp } from '@/lib/rate-limit'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

// POST /api/newsletter — public newsletter subscription (footer form)
export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf

  const limit = rateLimit(`newsletter:${clientIp(req)}`, 5, 60_000)
  if (!limit.allowed) {
    return fail(`Too many attempts. Try again in ${limit.retryAfterSec}s`, 429)
  }

  try {
    const body = (await req.json().catch(() => null)) as { email?: string } | null
    const email = body?.email?.trim().toLowerCase()
    if (!email || !EMAIL_RE.test(email) || email.length > 254) {
      return fail('Please provide a valid email address', 400)
    }

    const existing = await db.newsletterSubscriber.findUnique({ where: { email } })
    if (existing?.isActive) {
      return ok({ subscribed: true, message: 'You are already on the list.' })
    }
    if (existing) {
      await db.newsletterSubscriber.update({
        where: { email },
        data: { isActive: true, source: 'FOOTER' },
      })
      return ok({ subscribed: true, message: 'Welcome back — subscription re-activated.' })
    }

    await db.newsletterSubscriber.create({ data: { email, source: 'FOOTER' } })
    return ok({ subscribed: true, message: 'Subscribed. See you in the next dispatch.' }, { status: 201 })
  } catch (e) {
    console.error('[newsletter] subscribe failed:', e)
    return fail('Could not subscribe right now. Please try again later.', 500)
  }
}

// GET /api/newsletter — admin: list subscribers
export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)

  try {
    const subscribers = await db.newsletterSubscriber.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
    })
    return ok(subscribers)
  } catch (e) {
    console.error('[newsletter] list failed:', e)
    return fail('Failed to load subscribers', 500)
  }
}
