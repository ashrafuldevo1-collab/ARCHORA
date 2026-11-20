import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity } from '@/lib/api-helpers'

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 80)
}

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const services = await db.service.findMany({ orderBy: { order: 'asc' } })
  return ok(services)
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
    if (await db.service.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36).slice(-4)}`
    const service = await db.service.create({
      data: {
        title,
        slug,
        titleBn: typeof body.titleBn === 'string' ? body.titleBn : undefined,
        excerpt: typeof body.excerpt === 'string' ? body.excerpt : undefined,
        excerptBn: typeof body.excerptBn === 'string' ? body.excerptBn : undefined,
        description: typeof body.description === 'string' ? body.description : undefined,
        descriptionBn: typeof body.descriptionBn === 'string' ? body.descriptionBn : undefined,
        image: typeof body.image === 'string' ? body.image : undefined,
        icon: typeof body.icon === 'string' ? body.icon : undefined,
        features: JSON.stringify(Array.isArray(body.features) ? body.features.slice(0, 12) : []),
        priceFrom: typeof body.priceFrom === 'string' ? body.priceFrom : undefined,
        order: Number(body.order) || 0,
        isActive: body.isActive !== false,
      },
    })
    await logActivity('SERVICE_CREATED', { session, entity: 'Service', entityId: service.id, detail: title, req })
    return ok(service, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to create service', 500)
  }
}
