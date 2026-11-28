import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto'

// ───────────────────────────── Session secret ─────────────────────────────
// Resolved lazily (on first use) instead of at module load time.
// Why: `next build` evaluates route modules with NODE_ENV=production during
// "Collecting page data" — a module-scope throw here breaks deployments
// (e.g. Vercel) that have not yet configured SESSION_SECRET.
//
// Resolution order:
//   1. SESSION_SECRET env var          → recommended in production (stable)
//   2. Production fallback             → cryptographically random ephemeral
//      secret. Sessions remain properly signed; they are simply invalidated
//      on every redeploy until a stable SESSION_SECRET is configured.
//   3. Development fallback            → fixed dev-only secret.
let cachedSecret: string | null = null
let warnedMissingSecret = false

function getSessionSecret(): string {
  if (cachedSecret) return cachedSecret
  const fromEnv = process.env.SESSION_SECRET
  if (fromEnv && fromEnv.trim().length > 0) {
    cachedSecret = fromEnv
  } else if (process.env.NODE_ENV === 'production') {
    if (!warnedMissingSecret) {
      console.warn(
        '[auth] SESSION_SECRET is not configured — using an ephemeral random secret. ' +
          'Sessions and signed download links will be invalidated on every redeploy. ' +
          'Add a stable value (generate with: openssl rand -hex 32) to your environment.'
      )
      warnedMissingSecret = true
    }
    cachedSecret = randomBytes(32).toString('hex')
  } else {
    cachedSecret = 'archora-dev-secret-change-in-production-7one'
  }
  return cachedSecret
}

const SESSION_COOKIE = 'archora_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

// ─────────────── Password hashing (scrypt — memory-hard KDF) ───────────────

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(':')
    if (!salt || !hash) return false
    const candidate = scryptSync(password, salt, 64)
    const expected = Buffer.from(hash, 'hex')
    if (candidate.length !== expected.length) return false
    return timingSafeEqual(candidate, expected)
  } catch {
    return false
  }
}

// ───────────────────── HMAC-signed session tokens ─────────────────────

export interface SessionPayload {
  sub: string
  role: 'ADMIN' | 'CLIENT'
  email: string
  name: string
  exp: number
}

function sign(data: string): string {
  return createHmac('sha256', getSessionSecret()).update(data).digest('base64url')
}

export function createSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const body: SessionPayload = { ...payload, exp: Date.now() + SESSION_TTL_MS }
  const data = Buffer.from(JSON.stringify(body)).toString('base64url')
  return `${data}.${sign(data)}`
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null
  const [data, sig] = token.split('.')
  if (!data || !sig) return null
  const expected = sign(data)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString()) as SessionPayload
    if (payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

export function extractToken(req: Request): string | null {
  const cookie = req.headers.get('cookie') || ''
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`))
  return match ? decodeURIComponent(match[1]) : null
}

export function getSession(req: Request): SessionPayload | null {
  return verifySessionToken(extractToken(req))
}

export function sessionCookieHeader(token: string): string {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
}

export function clearSessionCookieHeader(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE

// ───────────────── Signed temporary download URLs ─────────────────

export function signFileUrl(fileName: string, ttlMs = 1000 * 60 * 10): string {
  const exp = Date.now() + ttlMs
  const sig = createHmac('sha256', getSessionSecret()).update(`${fileName}:${exp}`).digest('base64url')
  return `exp=${exp}&sig=${sig}`
}

export function verifyFileSignature(fileName: string, exp: string | null, sig: string | null): boolean {
  if (!exp || !sig) return false
  if (Number(exp) < Date.now()) return false
  const expected = createHmac('sha256', getSessionSecret()).update(`${fileName}:${exp}`).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

// ───────────────────────── CSRF: same-origin guard ─────────────────────────

export function assertSameOrigin(req: Request): boolean {
  const method = req.method.toUpperCase()
  if (method === 'GET' || method === 'HEAD') return true
  const origin = req.headers.get('origin')
  if (!origin) return true // same-origin fetches from server components may omit
  try {
    const host = req.headers.get('host')
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export function sanitizeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() || 'file'
  return base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100)
}
