import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireClient } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const session = await requireClient(req)
  if (!session) return fail('Authentication required', 401)
  const notifications = await db.notification.findMany({
    where: { clientId: session.sub },
    orderBy: { createdAt: 'desc' },
    take: 30,
  })
  return ok(notifications)
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireClient(req)
  if (!session) return fail('Authentication required', 401)
  await db.notification.updateMany({ where: { clientId: session.sub, read: false }, data: { read: true } })
  return ok({ success: true })
}
