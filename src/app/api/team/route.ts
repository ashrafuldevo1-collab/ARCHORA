import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-helpers'

export async function GET() {
  try {
    const team = await db.teamMember.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    })
    return ok(team)
  } catch (e) {
    console.error(e)
    return fail('Failed to load team', 500)
  }
}
