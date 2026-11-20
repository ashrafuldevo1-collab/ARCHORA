import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'
import { rateLimit, clientIp } from '@/lib/rate-limit'
import { safeJson } from '@/lib/api-helpers'

function makeRef() {
  return `AR-C-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf

  const ip = clientIp(req)
  const limited = rateLimit(`consult:${ip}`, 8, 60 * 60 * 1000)
  if (!limited.allowed) {
    return fail(`Too many submissions. Try again in ${Math.ceil(limited.retryAfterSec / 60)} min`, 429)
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return fail('Invalid body')
  }

  const str = (k: string, maxLen = 2000) => {
    const v = body[k]
    return typeof v === 'string' ? v.trim().slice(0, maxLen) : undefined
  }

  const name = str('name', 120)
  const phone = str('phone', 40)
  const email = str('email', 190)?.toLowerCase()
  const projectType = str('projectType', 80)

  if (!name || !phone || !email || !projectType) {
    return fail('Name, phone, email and project type are required')
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Invalid email')
  if (!/^[+\d\s()-]{6,20}$/.test(phone)) return fail('Invalid phone number')

  try {
    const rawRefImages = Array.isArray(body.refImages)
      ? JSON.stringify(body.refImages.slice(0, 6))
      : typeof body.refImages === 'string'
        ? body.refImages
        : '[]'
    const refImages = safeJson<string[]>(rawRefImages, [])
    const ref = makeRef()

    // Link to existing client account if the email matches
    const client = await db.client.findUnique({ where: { email } })

    const consultation = await db.consultationRequest.create({
      data: {
        ref,
        name,
        phone,
        email,
        projectType,
        propertyType: str('propertyType', 80),
        size: str('size', 80),
        location: str('location', 190),
        budget: str('budget', 80),
        preferredDate: str('preferredDate', 40),
        message: str('message', 4000),
        refImages: JSON.stringify(refImages.slice(0, 6)),
        clientId: client?.id,
      },
    })

    await db.notification.create({
      data: {
        audience: 'ADMIN',
        title: `New consultation request ${ref}`,
        body: `${name} — ${projectType} — ${email}`,
        type: 'INFO',
      },
    })
    if (client) {
      await db.notification.create({
        data: {
          clientId: client.id,
          audience: 'CLIENT',
          title: 'Consultation request received',
          body: `Your request ${ref} has been logged. Our team will contact you shortly.`,
          type: 'SUCCESS',
          link: '#/client',
        },
      })
    }
    await logActivity('CONSULTATION_CREATED', { entity: 'ConsultationRequest', entityId: consultation.id, detail: `${ref} from ${email}`, req })

    return ok({ id: consultation.id, ref }, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to submit request', 500)
  }
}

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)

  const url = new URL(req.url)
  const status = url.searchParams.get('status') || undefined
  try {
    const items = await db.consultationRequest.findMany({
      where: status ? { status } : {},
      include: {
        assignedTo: { select: { id: true, name: true } },
        appointment: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    return ok(items.map((c) => ({ ...c, refImages: safeJson<string[]>(c.refImages, []) })))
  } catch (e) {
    console.error(e)
    return fail('Failed to load consultations', 500)
  }
}
