import { ok, guardCsrf } from '@/lib/api-helpers'
import { clearSessionCookieHeader } from '@/lib/auth'

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  return ok({ success: true }, { headers: { 'Set-Cookie': clearSessionCookieHeader() } })
}
