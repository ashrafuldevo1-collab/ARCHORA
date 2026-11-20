import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const category = url.searchParams.get('category') || undefined
  const limit = Math.min(Number(url.searchParams.get('limit')) || 50, 50)
  try {
    const posts = await db.blogPost.findMany({
      where: {
        isPublished: true,
        ...(category ? { category } : {}),
      },
      orderBy: { publishedAt: 'desc' },
      take: limit,
    })
    return ok(posts)
  } catch (e) {
    console.error(e)
    return fail('Failed to load journal', 500)
  }
}
