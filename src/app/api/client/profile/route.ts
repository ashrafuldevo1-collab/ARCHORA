import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireClient } from '@/lib/api-helpers'

export async function PUT(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireClient(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const data: Record<string, unknown> = {}
    for (const f of ['name', 'phone', 'company', 'address']) {
      if (typeof body[f] === 'string' && body[f].trim()) data[f] = body[f].trim().slice(0, 200)
    }
    const client = await db.client.update({ where: { id: session.sub }, data })
    return ok({ profile: { ...client, passwordHash: undefined } })
  } catch (e) {
    console.error(e)
    return fail('Failed to update profile', 500)
  }
}
