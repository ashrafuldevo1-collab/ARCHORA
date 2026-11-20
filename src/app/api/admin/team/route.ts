import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  return ok(await db.teamMember.findMany({ orderBy: { order: 'asc' } }))
}

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  try {
    const body = await req.json()
    const name = String(body.name || '').trim()
    if (!name) return fail('Name is required')
    const member = await db.teamMember.create({
      data: {
        name,
        nameBn: typeof body.nameBn === 'string' ? body.nameBn : undefined,
        role: String(body.role || 'Architect'),
        roleBn: typeof body.roleBn === 'string' ? body.roleBn : undefined,
        bio: typeof body.bio === 'string' ? body.bio : undefined,
        bioBn: typeof body.bioBn === 'string' ? body.bioBn : undefined,
        photo: String(body.photo || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80'),
        email: typeof body.email === 'string' ? body.email : undefined,
        linkedin: typeof body.linkedin === 'string' ? body.linkedin : undefined,
        instagram: typeof body.instagram === 'string' ? body.instagram : undefined,
        order: Number(body.order) || 0,
        isFeatured: !!body.isFeatured,
      },
    })
    await logActivity('TEAM_MEMBER_ADDED', { session, entity: 'TeamMember', entityId: member.id, detail: name, req })
    return ok(member, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to add team member', 500)
  }
}
