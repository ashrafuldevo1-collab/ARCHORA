import { NextResponse } from 'next/server'
import { db } from './db'
import { getSession, assertSameOrigin, type SessionPayload } from './auth'
import { clientIp } from './rate-limit'

export function ok(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init)
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function unauthorized() {
  return fail('Authentication required', 401)
}

export function forbidden() {
  return fail('Insufficient permissions', 403)
}

export async function requireAdmin(req: Request): Promise<SessionPayload | null> {
  const session = getSession(req)
  if (!session || session.role !== 'ADMIN') return null
  return session
}

export async function requireClient(req: Request): Promise<SessionPayload | null> {
  const session = getSession(req)
  if (!session || session.role !== 'CLIENT') return null
  return session
}

export function guardCsrf(req: Request): NextResponse | null {
  if (!assertSameOrigin(req)) return fail('Cross-origin request blocked', 403)
  return null
}

export async function logActivity(
  action: string,
  opts: {
    session?: SessionPayload | null
    entity?: string
    entityId?: string
    detail?: string
    req?: Request
  } = {}
) {
  try {
    await db.activityLog.create({
      data: {
        action,
        entity: opts.entity,
        entityId: opts.entityId,
        detail: opts.detail,
        userEmail: opts.session?.email,
        userId: opts.session?.role === 'ADMIN' ? opts.session.sub : undefined,
        ip: opts.req ? clientIp(opts.req) : undefined,
      },
    })
  } catch {
    // logging must never break the request
  }
}

export function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}
