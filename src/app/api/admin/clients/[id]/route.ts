import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  const client = await db.client.findUnique({
    where: { id },
    include: {
      clientProjects: { include: { project: true, milestones: { orderBy: { order: 'asc' } }, documents: true } },
      consultations: { include: { appointment: true }, orderBy: { createdAt: 'desc' } },
      quotations: { include: { items: true }, orderBy: { createdAt: 'desc' } },
    },
  })
  if (!client) return fail('Not found', 404)
  return ok({ ...client, passwordHash: undefined })
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    const body = await req.json()
    const data: Record<string, unknown> = {}
    for (const f of ['name', 'phone', 'company', 'address', 'internalNotes']) {
      if (typeof body[f] === 'string') data[f] = body[f]
    }
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive
    const client = await db.client.update({ where: { id }, data })
    await logActivity('CLIENT_UPDATED', { session, entity: 'Client', entityId: id, detail: client.email, req })
    return ok({ ...client, passwordHash: undefined })
  } catch (e) {
    console.error(e)
    return fail('Failed to update client', 500)
  }
}
