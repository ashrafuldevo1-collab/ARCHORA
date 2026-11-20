import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    const body = await req.json()
    const data: Record<string, unknown> = {}
    for (const f of ['title', 'titleBn', 'excerpt', 'excerptBn', 'content', 'contentBn', 'cover', 'author', 'category', 'tags']) {
      if (typeof body[f] === 'string') data[f] = body[f]
    }
    if (typeof body.readMinutes === 'number') data.readMinutes = body.readMinutes
    if (typeof body.isPublished === 'boolean') data.isPublished = body.isPublished
    const post = await db.blogPost.update({ where: { id }, data })
    await logActivity('POST_UPDATED', { session, entity: 'BlogPost', entityId: id, req })
    return ok(post)
  } catch (e) {
    console.error(e)
    return fail('Failed to update post', 500)
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    await db.blogPost.delete({ where: { id } })
    await logActivity('POST_DELETED', { session, entity: 'BlogPost', entityId: id, req })
    return ok({ success: true })
  } catch {
    return fail('Failed to delete post', 400)
  }
}
