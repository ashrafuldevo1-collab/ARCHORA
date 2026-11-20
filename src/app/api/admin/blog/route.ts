import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 90)
}

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  return ok(await db.blogPost.findMany({ orderBy: { publishedAt: 'desc' } }))
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const title = String(body.title || '').trim()
    if (!title) return fail('Title is required')
    let slug = typeof body.slug === 'string' && body.slug ? slugify(body.slug) : slugify(title)
    if (await db.blogPost.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36).slice(-4)}`
    const post = await db.blogPost.create({
      data: {
        slug,
        title,
        titleBn: typeof body.titleBn === 'string' ? body.titleBn : undefined,
        excerpt: typeof body.excerpt === 'string' ? body.excerpt : undefined,
        excerptBn: typeof body.excerptBn === 'string' ? body.excerptBn : undefined,
        content: typeof body.content === 'string' ? body.content : undefined,
        contentBn: typeof body.contentBn === 'string' ? body.contentBn : undefined,
        cover: typeof body.cover === 'string' ? body.cover : undefined,
        author: typeof body.author === 'string' ? body.author : 'ARCHORA Studio',
        category: typeof body.category === 'string' ? body.category : 'Journal',
        tags: typeof body.tags === 'string' ? body.tags : undefined,
        readMinutes: Number(body.readMinutes) || 5,
        isPublished: body.isPublished !== false,
      },
    })
    await logActivity('POST_CREATED', { session, entity: 'BlogPost', entityId: post.id, detail: title, req })
    return ok(post, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to create post', 500)
  }
}
