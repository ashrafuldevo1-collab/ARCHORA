import { db } from '@/lib/db'
import { ok } from '@/lib/api-helpers'

export async function GET() {
  const rows = await db.websiteSettings.findMany()
  const out: Record<string, string> = {}
  for (const r of rows) out[r.key] = r.value
  return ok(out)
}
