import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-helpers'

export async function GET() {
  try {
    const items = await db.testimonial.findMany({ orderBy: { createdAt: 'desc' } })
    return ok(items)
  } catch (e) {
    console.error(e)
    return fail('Failed to load testimonials', 500)
  }
}
