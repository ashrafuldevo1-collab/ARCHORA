import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

const ALLOWED_KEYS = new Set([
  'heroTitle', 'heroSubtitle', 'heroImage',
  'aboutHeadline', 'contactEmail', 'contactPhone', 'contactAddress',
  'seoTitle', 'seoDescription', 'logoText',
  'instagramUrl', 'linkedinUrl', 'pinterestUrl',
])

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const rows = await db.websiteSettings.findMany()
  const out: Record<string, string> = {}
  for (const r of rows) out[r.key] = r.value
  return ok(out)
}

export async function PUT(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const entries = Object.entries(body as Record<string, unknown>).filter(([k]) => ALLOWED_KEYS.has(k) && typeof k === 'string')
    for (const [key, value] of entries) {
      await db.websiteSettings.upsert({
        where: { key },
        create: { key, value: String(value ?? '') },
        update: { value: String(value ?? '') },
      })
    }
    await logActivity('SETTINGS_UPDATED', { session, entity: 'WebsiteSettings', detail: `${entries.length} keys`, req })
    const rows = await db.websiteSettings.findMany()
    const out: Record<string, string> = {}
    for (const r of rows) out[r.key] = r.value
    return ok(out)
  } catch (e) {
    console.error(e)
    return fail('Failed to save settings', 500)
  }
}
