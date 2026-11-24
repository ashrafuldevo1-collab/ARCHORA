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
    for (const f of ['name', 'nameBn', 'role', 'roleBn', 'bio', 'bioBn', 'photo', 'email', 'linkedin', 'instagram']) {
      if (typeof body[f] === 'string') data[f] = body[f]
    }
    if (typeof body.order === 'number') data.order = body.order
    if (typeof body.isFeatured === 'boolean') data.isFeatured = body.isFeatured
    if (typeof body.isActive === 'boolean') data.isActive = body.isActive
    const member = await db.teamMember.update({ where: { id }, data })
    await logActivity('TEAM_MEMBER_UPDATED', { session, entity: 'TeamMember', entityId: id, req })
    return ok(member)
  } catch (e) {
    console.error(e)
    return fail('Failed to update team member', 500)
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const { id } = await params
  try {
    await db.teamMember.delete({ where: { id } })
    await logActivity('TEAM_MEMBER_DELETED', { session, entity: 'TeamMember', entityId: id, req })
    return ok({ success: true })
  } catch {
    return fail('Failed to delete team member', 400)
  }
}
