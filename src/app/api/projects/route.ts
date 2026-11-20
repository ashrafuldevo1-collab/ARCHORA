import { db } from '@/lib/db'
import { ok, fail } from '@/lib/api-helpers'
import { safeJson } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const category = url.searchParams.get('category') || undefined
  const search = url.searchParams.get('search') || undefined
  const featured = url.searchParams.get('featured')
  const status = url.searchParams.get('status') || undefined
  const limit = Math.min(Number(url.searchParams.get('limit')) || 100, 100)

  try {
    const projects = await db.project.findMany({
      where: {
        AND: [
          category ? { category: { slug: category } } : {},
          status ? { status } : {},
          featured === 'true' ? { isFeatured: true } : {},
          search
            ? {
                OR: [
                  { title: { contains: search } },
                  { location: { contains: search } },
                  { description: { contains: search } },
                ],
              }
            : {},
        ],
      },
      include: {
        category: { select: { id: true, slug: true, name: true, nameBn: true } },
        images: { orderBy: { order: 'asc' } },
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      take: limit,
    })

    return ok(
      projects.map((p) => ({
        ...p,
        specs: safeJson<{ label: string; value: string }[]>(p.specs, []),
      }))
    )
  } catch (e) {
    console.error(e)
    return fail('Failed to load projects', 500)
  }
}
