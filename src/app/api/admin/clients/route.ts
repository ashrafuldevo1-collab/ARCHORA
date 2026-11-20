import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'
import { hashPassword } from '@/lib/auth'

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const clients = await db.client.findMany({
    include: {
      clientProjects: { include: { project: { select: { title: true, slug: true, status: true, coverImage: true } } } },
      consultations: { select: { id: true, ref: true, status: true, projectType: true, createdAt: true } },
      quotations: { select: { id: true, quoteNumber: true, status: true, total: true, currency: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return ok(clients.map((c) => ({ ...c, passwordHash: undefined })))
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)

  try {
    const body = await req.json()
    const email = String(body.email || '').trim().toLowerCase()
    const name = String(body.name || '').trim()
    const password = String(body.password || '')
    if (!email || !name || password.length < 8) return fail('Name, email and 8+ char password required')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Invalid email')

    const exists = await db.client.findUnique({ where: { email } })
    if (exists) return fail('A client with this email already exists')

    const client = await db.client.create({
      data: {
        email,
        name,
        passwordHash: hashPassword(password),
        phone: typeof body.phone === 'string' ? body.phone : undefined,
        company: typeof body.company === 'string' ? body.company : undefined,
        address: typeof body.address === 'string' ? body.address : undefined,
        internalNotes: typeof body.internalNotes === 'string' ? body.internalNotes : undefined,
      },
    })
    await logActivity('CLIENT_CREATED', { session, entity: 'Client', entityId: client.id, detail: email, req })
    return ok({ ...client, passwordHash: undefined }, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to create client', 500)
  }
}
