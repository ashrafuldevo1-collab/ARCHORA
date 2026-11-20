import { db } from '@/lib/db'
import { ok, fail, safeJson } from '@/lib/api-helpers'

export async function GET() {
  try {
    const services = await db.service.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })
    return ok(services.map((s) => ({ ...s, features: safeJson<{ title: string; desc: string }[]>(s.features, []) })))
  } catch (e) {
    console.error(e)
    return fail('Failed to load services', 500)
  }
}
