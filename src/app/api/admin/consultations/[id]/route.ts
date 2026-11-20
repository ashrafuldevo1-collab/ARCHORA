import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'
import { safeJson } from '@/lib/api-helpers'

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)

  const { id } = await params
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return fail('Invalid body')
  }

  try {
    const existing = await db.consultationRequest.findUnique({ where: { id } })
    if (!existing) return fail('Not found', 404)

    const data: Record<string, unknown> = {}
    if (typeof body.status === 'string') data.status = body.status
    if (typeof body.adminNotes === 'string') data.adminNotes = body.adminNotes.slice(0, 4000)
    if (typeof body.assignedToId === 'string' || body.assignedToId === null) data.assignedToId = body.assignedToId

    const consultation = await db.consultationRequest.update({ where: { id }, data })

    // Appointment scheduling
    if (body.scheduledAt) {
      const when = new Date(String(body.scheduledAt))
      if (!isNaN(when.getTime())) {
        await db.consultationAppointment.upsert({
          where: { consultationId: id },
          create: {
            consultationId: id,
            scheduledAt: when,
            mode: typeof body.mode === 'string' ? body.mode : 'IN_PERSON',
            meetingNote: typeof body.meetingNote === 'string' ? body.meetingNote.slice(0, 1000) : undefined,
          },
          update: {
            scheduledAt: when,
            mode: typeof body.mode === 'string' ? body.mode : 'IN_PERSON',
            meetingNote: typeof body.meetingNote === 'string' ? body.meetingNote.slice(0, 1000) : undefined,
          },
        })
        await db.consultationRequest.update({ where: { id }, data: { status: 'SCHEDULED' } })
      }
    }

    await logActivity('CONSULTATION_UPDATED', {
      session,
      entity: 'ConsultationRequest',
      entityId: id,
      detail: `status=${typeof body.status === 'string' ? body.status : existing.status}`,
      req,
    })

    const fresh = await db.consultationRequest.findUnique({
      where: { id },
      include: { assignedTo: { select: { id: true, name: true } }, appointment: true },
    })
    return ok({ ...fresh, refImages: safeJson<string[]>(fresh?.refImages, []) })
  } catch (e) {
    console.error(e)
    return fail('Failed to update consultation', 500)
  }
}
