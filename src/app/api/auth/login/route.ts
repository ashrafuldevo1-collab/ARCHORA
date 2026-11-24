import { db } from '@/lib/db'
import {
  verifyPassword,
  createSessionToken,
  sessionCookieHeader,
} from '@/lib/auth'
import { fail, ok, guardCsrf, logActivity } from '@/lib/api-helpers'
import { rateLimit, clientIp } from '@/lib/rate-limit'

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf

  const ip = clientIp(req)
  const limited = rateLimit(`login:${ip}`, 15, 10 * 60 * 1000)
  if (!limited.allowed) {
    return fail(`Too many attempts. Try again in ${limited.retryAfterSec}s`, 429)
  }

  let body: { email?: string; password?: string; role?: string }
  try {
    body = await req.json()
  } catch {
    return fail('Invalid body')
  }

  const email = (body.email || '').trim().toLowerCase()
  const password = body.password || ''
  const portal = body.role === 'CLIENT' ? 'CLIENT' : 'ADMIN'

  if (!email || !password) return fail('Email and password are required')

  try {
    if (portal === 'ADMIN') {
      const admin = await db.adminUser.findUnique({
        where: { email },
        include: { role: true },
      })
      if (!admin || !admin.isActive || !verifyPassword(password, admin.passwordHash)) {
        return fail('Invalid email or password', 401)
      }
      const token = createSessionToken({
        sub: admin.id,
        role: 'ADMIN',
        email: admin.email,
        name: admin.name,
      })
      await db.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } })
      await logActivity('ADMIN_LOGIN', { entity: 'AdminUser', entityId: admin.id, req })
      return ok(
        {
          user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role?.name || 'ADMIN' },
          portal: 'ADMIN',
        },
        { headers: { 'Set-Cookie': sessionCookieHeader(token) } }
      )
    } else {
      const client = await db.client.findUnique({ where: { email } })
      if (!client || !client.isActive || !verifyPassword(password, client.passwordHash)) {
        return fail('Invalid email or password', 401)
      }
      const token = createSessionToken({
        sub: client.id,
        role: 'CLIENT',
        email: client.email,
        name: client.name,
      })
      await logActivity('CLIENT_LOGIN', { entity: 'Client', entityId: client.id, req })
      return ok(
        {
          user: { id: client.id, name: client.name, email: client.email },
          portal: 'CLIENT',
        },
        { headers: { 'Set-Cookie': sessionCookieHeader(token) } }
      )
    }
  } catch (e) {
    console.error('login error', e)
    return fail('Login failed', 500)
  }
}
