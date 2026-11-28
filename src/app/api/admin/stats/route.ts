import { db } from '@/lib/db'
import { ok, fail, requireAdmin } from '@/lib/api-helpers'

export async function GET(req: Request) {
  const session = await requireAdmin(req)
  if (!session) return fail('Authentication required', 401)

  try {
    const [totalProjects, activeProjects, completedProjects, newInquiries, pendingConsultations, totalClients, quotations, recentActivity, consultations, newsletterSubscribers] =
      await Promise.all([
        db.project.count(),
        db.project.count({ where: { status: 'ONGOING' } }),
        db.project.count({ where: { status: 'COMPLETED' } }),
        db.consultationRequest.count({ where: { status: 'PENDING' } }),
        db.consultationRequest.count({ where: { status: { in: ['PENDING', 'APPROVED'] } } }),
        db.client.count(),
        db.quotation.findMany({ select: { status: true, total: true, currency: true } }),
        db.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
        db.consultationRequest.findMany({ select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 200 }),
        db.newsletterSubscriber.count({ where: { isActive: true } }),
      ])

    const quotationBreakdown = ['DRAFT', 'SENT', 'VIEWED', 'ACCEPTED', 'DECLINED', 'EXPIRED'].map((status) => ({
      status,
      count: quotations.filter((q) => q.status === status).length,
    }))

    const acceptedQuotations = quotations.filter((q) => q.status === 'ACCEPTED').length
    const pipelineValue = quotations
      .filter((q) => ['SENT', 'VIEWED', 'ACCEPTED'].includes(q.status))
      .reduce((sum, q) => sum + q.total, 0)

    // last 6 months consultation trend
    const trend: { month: string; count: number }[] = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const month = d.toLocaleString('en', { month: 'short' })
      const count = consultations.filter((c) => {
        const cd = new Date(c.createdAt)
        return cd.getFullYear() === d.getFullYear() && cd.getMonth() === d.getMonth()
      }).length
      trend.push({ month, count })
    }

    return ok({
      totalProjects,
      activeProjects,
      completedProjects,
      newInquiries,
      pendingConsultations,
      totalClients,
      totalQuotations: quotations.length,
      acceptedQuotations,
      pipelineValue,
      quotationBreakdown,
      recentActivity,
      consultationTrend: trend,
      newsletterSubscribers,
    })
  } catch (e) {
    console.error(e)
    return fail('Failed to load stats', 500)
  }
}
