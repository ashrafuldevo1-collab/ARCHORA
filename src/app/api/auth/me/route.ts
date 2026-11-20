import { ok } from '@/lib/api-helpers'
import { getSession } from '@/lib/auth'

export async function GET(req: Request) {
  const session = getSession(req)
  if (!session) return ok({ authenticated: false, session: null })
  return ok({
    authenticated: true,
    session: {
      id: session.sub,
      role: session.role,
      email: session.email,
      name: session.name,
    },
  })
}
