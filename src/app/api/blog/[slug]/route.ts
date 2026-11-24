import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-helpers'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  try {
    const post = await db.blogPost.findUnique({ where: { slug } })
    if (!post || !post.isPublished) return fail('Article not found', 404)
    const related = await db.blogPost.findMany({
      where: { isPublished: true, id: { not: post.id } },
      orderBy: { publishedAt: 'desc' },
      take: 3,
    })
    return ok({ post, related })
  } catch (e) {
    console.error(e)
    return fail('Failed to load article', 500)
  }
}
