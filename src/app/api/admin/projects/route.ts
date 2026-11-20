import { db } from '@/lib/db'
import { ok, fail, guardCsrf, requireAdmin, logActivity, safeJson } from '@/lib/api-helpers'

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 80)
}

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)
  const projects = await db.project.findMany({
    include: {
      category: { select: { id: true, slug: true, name: true, nameBn: true } },
      images: { orderBy: { order: 'asc' } },
      clientProjects: { select: { id: true, clientId: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return ok(projects.map((p) => ({ ...p, specs: safeJson<{ label: string; value: string }[]>(p.specs, []) })))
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
    const exists = await db.project.findUnique({ where: { slug } })
    if (exists) slug = `${slug}-${Date.now().toString(36).slice(-4)}`

    const images = Array.isArray(body.images) ? body.images : []
    const project = await db.project.create({
      data: {
        title,
        slug,
        titleBn: typeof body.titleBn === 'string' ? body.titleBn : undefined,
        categoryId: typeof body.categoryId === 'string' ? body.categoryId : undefined,
        location: typeof body.location === 'string' ? body.location : undefined,
        clientName: typeof body.clientName === 'string' ? body.clientName : undefined,
        clientPrivate: body.clientPrivate !== false,
        description: typeof body.description === 'string' ? body.description : undefined,
        descriptionBn: typeof body.descriptionBn === 'string' ? body.descriptionBn : undefined,
        concept: typeof body.concept === 'string' ? body.concept : undefined,
        conceptBn: typeof body.conceptBn === 'string' ? body.conceptBn : undefined,
        completionDate: typeof body.completionDate === 'string' ? body.completionDate : undefined,
        size: typeof body.size === 'string' ? body.size : undefined,
        status: typeof body.status === 'string' ? body.status : 'ONGOING',
        coverImage: typeof body.coverImage === 'string' && body.coverImage ? body.coverImage : images[0]?.url || '',
        videoUrl: typeof body.videoUrl === 'string' ? body.videoUrl : undefined,
        specs: JSON.stringify(Array.isArray(body.specs) ? body.specs.slice(0, 20) : []),
        isFeatured: !!body.isFeatured,
        images: {
          create: images.slice(0, 40).map((img: { url: string; caption?: string; type?: string; order?: number }, i: number) => ({
            url: String(img.url || ''),
            caption: img.caption || undefined,
            type: img.type || 'GALLERY',
            order: img.order ?? i,
          })),
        },
      },
      include: { images: true, category: true },
    })
    await logActivity('PROJECT_CREATED', { session, entity: 'Project', entityId: project.id, detail: title, req })
    return ok(project, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Failed to create project', 500)
  }
}
