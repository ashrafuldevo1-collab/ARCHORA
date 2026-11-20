import { db } from '@/lib/db'
import { ok, fail, requireClient } from '@/lib/api-helpers'
import { safeJson } from '@/lib/api-helpers'

// Everything the logged-in client may see — strictly scoped to their own records
export async function GET(req: Request) {
  const session = await requireClient(req)
  if (!session) return fail('Authentication required', 401)

  try {
    const client = await db.client.findUnique({ where: { id: session.sub } })
    if (!client || !client.isActive) return fail('Account not found', 404)

    const [consultations, clientProjects, quotations, notifications] = await Promise.all([
      db.consultationRequest.findMany({
        where: { clientId: client.id },
        include: { appointment: true },
        orderBy: { createdAt: 'desc' },
      }),
      db.clientProject.findMany({
        where: { clientId: client.id },
        include: {
          project: {
            include: {
              category: { select: { id: true, slug: true, name: true, nameBn: true } },
              images: { orderBy: { order: 'asc' } },
            },
          },
          milestones: { orderBy: { order: 'asc' } },
          documents: { orderBy: { uploadedAt: 'desc' } },
        },
      }),
      db.quotation.findMany({
        where: { clientId: client.id },
        include: { items: { orderBy: { order: 'asc' } }, project: { select: { title: true, slug: true, coverImage: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      db.notification.findMany({
        where: { clientId: client.id },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
    ])

    return ok({
      profile: {
        id: client.id,
        name: client.name,
        email: client.email,
        phone: client.phone,
        company: client.company,
        address: client.address,
        avatarUrl: client.avatarUrl,
      },
      consultations: consultations.map((c) => ({ ...c, refImages: safeJson<string[]>(c.refImages, []) })),
      clientProjects: clientProjects.map((cp) => ({
        ...cp,
        project: { ...cp.project, specs: safeJson<{ label: string; value: string }[]>(cp.project.specs, []) },
      })),
      quotations,
      notifications,
    })
  } catch (e) {
    console.error(e)
    return fail('Failed to load portal data', 500)
  }
}
