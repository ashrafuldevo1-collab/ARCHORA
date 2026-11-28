'use client'

import { useQuery } from '@tanstack/react-query'
import {
  Activity,
  CalendarClock,
  CheckCircle2,
  DollarSign,
  FileText,
  FolderKanban,
  Inbox,
  Mail,
  Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { apiFetch, EmptyState, PageLoader, StatusPill } from '@/components/app/primitives'
import type { AdminStatsDTO } from '@/lib/types'
import { fmtMoney, PageHead, prettyAction, QUOTE_BAR, StatCard, timeAgo } from '@/components/admin/admin-ui'

// ─────────────────────────────── Dashboard ───────────────────────────────

export function DashboardSection() {
  const t = useT()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => apiFetch<AdminStatsDTO>('/api/admin/stats'),
  })

  if (isLoading) return <PageLoader label={t('common.loading')} />
  if (!data) return <EmptyState title={t('common.error')} />

  const maxTrend = Math.max(1, ...data.consultationTrend.map((x) => x.count))
  const quoteTotal = Math.max(1, data.totalQuotations)

  return (
    <div className="space-y-8">
      <PageHead title={t('admin.dashboard')} sub={t('admin.overview')} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={FolderKanban} label={t('admin.totalProjects')} value={data.totalProjects} />
        <StatCard icon={Activity} label={t('admin.activeProjects')} value={data.activeProjects} />
        <StatCard icon={CheckCircle2} label={t('admin.completedProjects')} value={data.completedProjects} />
        <StatCard icon={Inbox} label={t('admin.newInquiries')} value={data.newInquiries} />
        <StatCard icon={CalendarClock} label={t('admin.pendingConsultations')} value={data.pendingConsultations} />
        <StatCard icon={Users} label={t('admin.totalClients')} value={data.totalClients} />
        <StatCard icon={Mail} label={t('admin.subscribers')} value={data.newsletterSubscribers ?? 0} />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <StatCard icon={FileText} label={t('admin.totalQuotations')} value={data.totalQuotations} />
        <StatCard icon={CheckCircle2} label={t('admin.acceptedQuotes')} value={data.acceptedQuotations} />
        <div className="border border-border bg-card p-4 md:p-5">
          <DollarSign className="size-4 text-gold-deep dark:text-gold-soft" />
          <div className="mt-3 font-display text-2xl font-light text-foreground md:text-3xl">
            {fmtMoney(data.pipelineValue)}
          </div>
          <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{t('admin.quoteValue')}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Consultation trend — hand-rolled bar chart */}
        <div className="border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-light text-foreground">{t('admin.consultations')}</h3>
            <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">6M</span>
          </div>
          <div className="mt-6 grid grid-cols-6 gap-2 md:gap-4">
            {data.consultationTrend.map((m) => {
              const pct = Math.max(4, Math.round((m.count / maxTrend) * 100))
              return (
                <div key={m.month} className="flex flex-col gap-2">
                  <div className="flex h-28 items-end border-b border-border/60">
                    <div className="w-full bg-gold transition-all" style={{ height: `${pct}%` }} title={String(m.count)} />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-medium text-foreground">{m.count}</p>
                    <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{m.month}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quotation breakdown — horizontal labeled bars */}
        <div className="border border-border bg-card p-5">
          <h3 className="font-display text-xl font-light text-foreground">{t('admin.quotationStats')}</h3>
          <div className="mt-6 space-y-3.5">
            {data.quotationBreakdown.map((b) => (
              <div key={b.status} className="flex items-center gap-3">
                <StatusPill status={b.status} className="w-24 shrink-0 text-center" />
                <div className="h-2 flex-1 bg-muted">
                  <div
                    className={cn('h-full', QUOTE_BAR[b.status] ?? 'bg-muted-foreground/40')}
                    style={{ width: `${Math.round((b.count / quoteTotal) * 100)}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right text-xs text-muted-foreground">{b.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="border border-border bg-card p-5">
        <h3 className="font-display text-xl font-light text-foreground">{t('admin.recentActivity')}</h3>
        {data.recentActivity.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">{t('admin.noData')}</p>
        ) : (
          <div className="mt-3 max-h-72 overflow-y-auto">
            {data.recentActivity.map((a) => (
              <div key={a.id} className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2.5 last:border-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium capitalize text-foreground">{prettyAction(a.action)}</p>
                  {a.detail && <p className="truncate text-xs text-muted-foreground">{a.detail}</p>}
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">{timeAgo(a.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
