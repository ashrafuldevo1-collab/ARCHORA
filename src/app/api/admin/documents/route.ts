import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'
import { signFileUrl } from '@/lib/auth'

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const clientProjectId = String(body.clientProjectId || '')
    const name = String(body.name || '').trim()
    const url = String(body.url || '').trim()
    if (!clientProjectId || !name || !url) return fail('clientProjectId, name and url required')

    const cp = await db.clientProject.findUnique({ where: { id: clientProjectId }, include: { project: true, client: true } })
    if (!cp) return fail('Client project not found', 404)

    const doc = await db.projectDocument.create({
      data: { clientProjectId, name, url, type: String(body.type || 'PDF').toUpperCase().slice(0, 10) },
    })
    await db.notification.create({
      data: {
        clientId: cp.clientId,
        audience: 'CLIENT',
        title: 'New document available',
        body: `${name} was added to "${cp.project.title}".`,
        type: 'INFO',
        link: '#/client',
      },
    })
    await logActivity('DOCUMENT_UPLOADED', { session, entity: 'ProjectDocument', entityId: doc.id, detail: name, req })
    return ok({ ...doc, signedUrl: `${doc.url}?${signFileUrl(doc.url.replace('/api/media/file/', ''))}` }, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to add document', 500)
  }
}

export async function DELETE(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return fail('id required')
  try {
    await db.projectDocument.delete({ where: { id } })
    return ok({ success: true })
  } catch {
    return fail('Failed to delete document', 400)
  }
}
