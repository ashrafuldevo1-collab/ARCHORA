import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  return ok(await db.mediaLibrary.findMany({ orderBy: { createdAt: 'desc' }, take: 300 }))
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const url = String(body.url || '').trim()
    if (!url) return fail('URL is required')
    if (!/^https?:\/\//.test(url) && !url.startsWith('/api/media/file/')) return fail('Must be an http(s) URL or an uploaded file URL')
    const media = await db.mediaLibrary.upsert({
      where: { url },
      create: { url, title: typeof body.title === 'string' ? body.title : undefined, folder: typeof body.folder === 'string' ? body.folder : 'general', source: 'URL' },
      update: {},
    })
    return ok(media, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to add media', 500)
  }
}

export async function DELETE(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const url = new URL(req.url).searchParams.get('url')
  if (!url) return fail('url query param required')
  await db.mediaLibrary.deleteMany({ where: { url } })
  return ok({ success: true })
}
