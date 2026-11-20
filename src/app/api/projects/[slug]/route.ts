import { db } from '@/lib/db'
import { ok, fail, safeJson } from '@/lib/api-helpers'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  try {
    const project = await db.project.findUnique({
      where: { slug },
      include: {
        category: { select: { id: true, slug: true, name: true, nameBn: true } },
        images: { orderBy: { order: 'asc' } },
      },
    })
    if (!project) return fail('Project not found', 404)

    const related = await db.project.findMany({
      where: { categoryId: project.categoryId, id: { not: project.id } },
      include: { category: { select: { id: true, slug: true, name: true, nameBn: true } } },
      take: 3,
      orderBy: { createdAt: 'desc' },
    })

    const next = await db.project.findFirst({
      where: { id: { not: project.id } },
      orderBy: { createdAt: 'desc' },
      select: { slug: true, title: true, coverImage: true },
    })

    return ok({ ...project, specs: safeJson<{ label: string; value: string }[]>(project.specs, []), related, next })
  } catch (e) {
    console.error(e)
    return fail('Failed to load project', 500)
  }
}
