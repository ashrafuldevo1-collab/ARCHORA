'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast, Toaster } from 'sonner'
import {
  Activity,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Copy,
  DollarSign,
  FileText,
  FolderKanban,
  Images,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Newspaper,
  Pencil,
  Plus,
  Send,
  Settings,
  Star,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store'
import type { Lang } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { useProjects } from '@/lib/hooks'
import {
  apiFetch,
  ArrowLink,
  Counter,
  EmptyState,
  GoldButton,
  PageLoader,
  StatusPill,
} from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { AdminStatsDTO, BlogPostDTO, ConsultationDTO, ProjectDTO, QuotationDTO } from '@/lib/types'

// ─────────────────────────────── Types ───────────────────────────────

type Section =
  | 'dashboard'
  | 'projects'
  | 'consultations'
  | 'quotations'
  | 'clients'
  | 'services'
  | 'team'
  | 'testimonials'
  | 'journal'
  | 'media'
  | 'settings'

interface MeResponse {
  authenticated: boolean
  session: { id: string; role: string; email: string; name: string } | null
}

type AdminProject = ProjectDTO & { createdAt?: string }

interface ServiceRow {
  id: string
  slug: string
  title: string
  titleBn?: string | null
  excerpt?: string | null
  excerptBn?: string | null
  description?: string | null
  descriptionBn?: string | null
  image?: string | null
  icon?: string | null
  features?: string | null
  priceFrom?: string | null
  order?: number
  isActive?: boolean
}

interface TeamRow {
  id: string
  name: string
  nameBn?: string | null
  role: string
  roleBn?: string | null
  bio?: string | null
  bioBn?: string | null
  photo: string
  email?: string | null
  linkedin?: string | null
  instagram?: string | null
  order?: number
  isFeatured?: boolean
}

interface TestimonialRow {
  id: string
  clientName: string
  clientRole?: string | null
  clientCompany?: string | null
  projectRef?: string | null
  rating?: number
  quote: string
  quoteBn?: string | null
  photo?: string | null
  isFeatured?: boolean
}

interface JournalRow extends BlogPostDTO {
  isPublished?: boolean
}

interface AdminClientRow {
  id: string
  email: string
  name: string
  phone?: string | null
  company?: string | null
  address?: string | null
  internalNotes?: string | null
  isActive?: boolean
  createdAt?: string
  clientProjects: { id: string; progress?: number; project?: { title?: string; slug?: string; status?: string; coverImage?: string } | null }[]
  consultations: { id: string; ref: string; status: string; projectType: string; createdAt: string }[]
  quotations: { id: string; quoteNumber: string; status: string; total: number; currency: string }[]
}

interface ClientProjectRow {
  id: string
  clientId?: string
  client?: { id?: string; name?: string; email?: string } | null
  project?: { id?: string; title?: string; slug?: string; coverImage?: string; status?: string } | null
  progress?: number
  startedAt?: string | null
  dueDate?: string | null
  milestones: { id: string; title: string; dueDate?: string | null; status: string; order?: number }[]
  documents: { id: string; name: string; url: string; type: string; uploadedAt?: string }[]
}

interface MediaRow {
  id: string
  url: string
  title?: string | null
  folder?: string
  source?: string
  createdAt?: string
}

// Forms

interface SpecRow { label: string; value: string }
interface ImageRow { url: string; caption: string; type: string }
interface FeatureRow { title: string; desc: string }
interface QuoteItemRow { description: string; detail: string; quantity: string; unit: string; unitPrice: string }
interface CpMilestoneRow { title: string; dueDate: string; status: string }

interface ProjectForm {
  title: string
  titleBn: string
  categoryId: string
  location: string
  clientName: string
  clientPrivate: boolean
  completionDate: string
  size: string
  status: string
  coverImage: string
  videoUrl: string
  isFeatured: boolean
  description: string
  descriptionBn: string
  concept: string
  conceptBn: string
  specs: SpecRow[]
  images: ImageRow[]
}

interface QuoteForm {
  clientId: string
  consultationId: string
  title: string
  projectScope: string
  timeline: string
  validUntil: string
  currency: string
  taxRate: string
  discount: string
  terms: string
  noteToClient: string
  items: QuoteItemRow[]
}

interface CpForm {
  clientId: string
  projectId: string
  progress: string
  startedAt: string
  dueDate: string
  milestones: CpMilestoneRow[]
}

// ─────────────────────────────── Constants ───────────────────────────────

const NAV: { id: Section; icon: LucideIcon; key: string }[] = [
  { id: 'dashboard', icon: LayoutDashboard, key: 'admin.dashboard' },
  { id: 'projects', icon: FolderKanban, key: 'admin.projects' },
  { id: 'consultations', icon: CalendarClock, key: 'admin.consultations' },
  { id: 'quotations', icon: FileText, key: 'admin.quotations' },
  { id: 'clients', icon: Users, key: 'admin.clients' },
  { id: 'services', icon: Briefcase, key: 'admin.services' },
  { id: 'team', icon: UserRound, key: 'admin.team' },
  { id: 'testimonials', icon: MessageSquareQuote, key: 'admin.testimonials' },
  { id: 'journal', icon: Newspaper, key: 'admin.journal' },
  { id: 'media', icon: Images, key: 'admin.media' },
  { id: 'settings', icon: Settings, key: 'admin.settings' },
]

const IMAGE_TYPES = ['GALLERY', 'RENDER', 'BEFORE', 'AFTER', 'CONSTRUCTION']
const MILESTONE_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED']
const NONE = '__none__'

const DARK_FIELD = 'h-11 border-ivory/20 bg-charcoal-soft/60 text-ivory placeholder:text-ivory/40'

const SETTINGS_KEYS: { key: string; label: string; textarea?: boolean }[] = [
  { key: 'heroTitle', label: 'Hero Title' },
  { key: 'heroSubtitle', label: 'Hero Subtitle' },
  { key: 'heroImage', label: 'Hero Image' },
  { key: 'aboutHeadline', label: 'About Headline' },
  { key: 'contactEmail', label: 'Contact Email' },
  { key: 'contactPhone', label: 'Contact Phone' },
  { key: 'contactAddress', label: 'Contact Address' },
  { key: 'seoTitle', label: 'SEO Title' },
  { key: 'seoDescription', label: 'SEO Description', textarea: true },
  { key: 'logoText', label: 'Logo Text' },
  { key: 'instagramUrl', label: 'Instagram URL' },
  { key: 'linkedinUrl', label: 'LinkedIn URL' },
  { key: 'pinterestUrl', label: 'Pinterest URL' },
]

const QUOTE_BAR: Record<string, string> = {
  DRAFT: 'bg-charcoal/25 dark:bg-ivory/15',
  SENT: 'bg-gold',
  VIEWED: 'bg-gold-deep dark:bg-gold-soft',
  ACCEPTED: 'bg-emerald-700 dark:bg-emerald-400/80',
  DECLINED: 'bg-destructive/80',
  EXPIRED: 'bg-charcoal/15 dark:bg-ivory/10',
}

// ─────────────────────────────── Helpers ───────────────────────────────

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function toInputDate(v?: string | null): string {
  if (!v) return ''
  const d = new Date(v)
  if (isNaN(d.getTime())) return v.slice(0, 10)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function toInputDateTime(v?: string | null): string {
  if (!v) return ''
  const d = new Date(v)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function fmtDate(v: string | null | undefined, lang: Lang): string {
  if (!v) return '—'
  const d = new Date(v)
  if (isNaN(d.getTime())) return v
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'now'
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function prettyAction(a: string): string {
  const s = a.toLowerCase().replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function fmtMoney(n: number): string {
  return `$${Math.round(n).toLocaleString()}`
}

function toastErr(e: unknown, fallback: string) {
  toast.error(e instanceof Error ? e.message : fallback)
}

// ─────────────────────────────── Shared sub-components ───────────────────────────────

function Field({
  label,
  children,
  className,
  hint,
  dark,
}: {
  label: string
  children: ReactNode
  className?: string
  hint?: string
  dark?: boolean
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label className={cn('text-[11px] uppercase tracking-[0.15em]', dark ? 'text-ivory/70' : 'text-muted-foreground')}>
        {label}
      </Label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

function IconBtn({
  onClick,
  title,
  children,
  danger,
}: {
  onClick: () => void
  title: string
  children: ReactNode
  danger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={cn(
        'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center border border-border bg-transparent text-muted-foreground transition-colors hover:border-gold hover:text-gold-deep dark:hover:text-gold-soft md:size-8',
        danger && 'hover:border-destructive hover:text-destructive'
      )}
    >
      {children}
    </button>
  )
}

function OutlineBtn({
  children,
  onClick,
  className,
  disabled,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 border border-border bg-transparent px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors hover:border-gold hover:text-gold-deep disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-gold-soft',
        className
      )}
    >
      {children}
    </button>
  )
}

function UploadBtn({
  onUploaded,
  accept = 'image/jpeg,image/png,image/webp,image/gif',
  label = 'Upload',
  className,
}: {
  onUploaded: (url: string) => void
  accept?: string
  label?: string
  className?: string
}) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const ref = useRef<HTMLInputElement>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setBusy(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await apiFetch<{ url: string; name: string }>('/api/upload', { method: 'POST', body: fd })
      onUploaded(res.url)
      toast.success(res.name)
    } catch (e) {
      toastErr(e, t('common.error'))
    } finally {
      setBusy(false)
      if (ref.current) ref.current.value = ''
    }
  }

  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <OutlineBtn onClick={() => ref.current?.click()} disabled={busy} className={className}>
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
        {label}
      </OutlineBtn>
    </>
  )
}

function RowEditor<T>({
  items,
  onChange,
  create,
  addLabel,
  render,
}: {
  items: T[]
  onChange: (next: T[]) => void
  create: () => T
  addLabel: string
  render: (item: T, update: (patch: Partial<T>) => void, remove: () => void, index: number) => ReactNode
}) {
  return (
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="border border-border/70 bg-muted/30 p-3">
          {render(
            item,
            (patch) => onChange(items.map((it, i) => (i === idx ? { ...it, ...patch } : it))),
            () => onChange(items.filter((_, i) => i !== idx)),
            idx
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, create()])}
        className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-deep transition-colors hover:text-gold-soft dark:text-gold-soft"
      >
        <Plus className="size-3.5" />
        {addLabel}
      </button>
    </div>
  )
}

function ConfirmDelete({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onConfirm: () => void
}) {
  const t = useT()
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display font-light">{t('admin.delete')}</AlertDialogTitle>
          <AlertDialogDescription>{t('admin.confirmDelete')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="cursor-pointer">{t('admin.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="cursor-pointer bg-destructive text-white hover:bg-destructive/90"
          >
            {t('admin.delete')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function InfoItem({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-0.5 break-words text-sm text-foreground">{value || '—'}</p>
    </div>
  )
}

function StatCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="border border-border bg-card p-4 md:p-5">
      <Icon className="size-4 text-gold-deep dark:text-gold-soft" />
      <div className="mt-3 font-display text-3xl font-light text-foreground">
        <Counter value={value} />
      </div>
      <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
    </div>
  )
}

function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {sub && <p className="eyebrow text-gold-deep dark:text-gold-soft">{sub}</p>}
        <h1 className="mt-2 font-display text-3xl font-light tracking-tight text-foreground md:text-4xl">{title}</h1>
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  )
}

function ListShell({ children, empty, emptyTitle }: { children: ReactNode; empty?: boolean; emptyTitle?: string }) {
  return (
    <div className="border border-border bg-card">
      {empty ? (
        <EmptyState title={emptyTitle || 'Nothing here yet.'} />
      ) : (
        <div className="overflow-x-auto">{children}</div>
      )}
    </div>
  )
}

// ─────────────────────────────── Login screen ───────────────────────────────

function AdminLogin() {
  const t = useT()
  const navigate = useApp((s) => s.navigate)
  const qc = useQueryClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    setBusy(true)
    setError('')
    try {
      await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role: 'ADMIN' }),
      })
      await qc.invalidateQueries({ queryKey: ['me'] })
    } catch (e) {
      setError(e instanceof Error ? e.message : t('auth.invalid'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-charcoal grain">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-gold/10 to-transparent" />
      <div className="relative z-10 w-full max-w-sm px-5 py-12">
        <div className="text-center">
          <p className="font-display text-2xl tracking-[0.4em] text-ivory">ARCHORA</p>
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.35em] text-gold-soft">Backoffice</p>
          <h1 className="mt-6 font-display text-3xl font-light text-ivory">{t('auth.adminLogin')}</h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="mt-8 space-y-4 border border-ivory/15 bg-charcoal-soft p-6 md:p-8"
        >
          <Field label={t('auth.email')} dark>
            <Input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@archora.studio"
              className={DARK_FIELD}
            />
          </Field>
          <Field label={t('auth.password')} dark>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={DARK_FIELD}
            />
          </Field>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <GoldButton type="submit" disabled={busy} className="w-full">
            {busy ? t('auth.signingIn') : t('auth.signIn')}
          </GoldButton>
          <p className="text-xs leading-relaxed text-ivory/50">{t('auth.adminHint')}</p>
        </form>

        <div className="mt-6 text-center">
          <ArrowLink dark onClick={() => navigate({ name: 'home' })}>
            {t('auth.backToSite')}
          </ArrowLink>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────── Dashboard ───────────────────────────────

function DashboardSection() {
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

// ─────────────────────────────── Projects ───────────────────────────────

const emptyProject: ProjectForm = {
  title: '',
  titleBn: '',
  categoryId: '',
  location: '',
  clientName: '',
  clientPrivate: true,
  completionDate: '',
  size: '',
  status: 'ONGOING',
  coverImage: '',
  videoUrl: '',
  isFeatured: false,
  description: '',
  descriptionBn: '',
  concept: '',
  conceptBn: '',
  specs: [],
  images: [],
}

function ProjectsSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data: projects, isLoading } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => apiFetch<AdminProject[]>('/api/admin/projects'),
  })
  const { data: publicProjects } = useProjects({ limit: 100 })

  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<AdminProject | null>(null)
  const [form, setForm] = useState<ProjectForm>(emptyProject)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const catOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const p of projects ?? []) if (p.category) map.set(p.category.id, p.category.name)
    for (const p of publicProjects ?? []) if (p.category && !map.has(p.category.id)) map.set(p.category.id, p.category.name)
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [projects, publicProjects])

  function openNew() {
    setEditing(null)
    setForm(emptyProject)
    setDlgOpen(true)
  }

  function openEdit(p: AdminProject) {
    setEditing(p)
    setForm({
      title: p.title,
      titleBn: p.titleBn ?? '',
      categoryId: p.categoryId ?? '',
      location: p.location ?? '',
      clientName: p.clientName ?? '',
      clientPrivate: p.clientPrivate,
      completionDate: toInputDate(p.completionDate),
      size: p.size ?? '',
      status: p.status || 'ONGOING',
      coverImage: p.coverImage ?? '',
      videoUrl: p.videoUrl ?? '',
      isFeatured: p.isFeatured,
      description: p.description ?? '',
      descriptionBn: p.descriptionBn ?? '',
      concept: p.concept ?? '',
      conceptBn: p.conceptBn ?? '',
      specs: (p.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
      images: (p.images ?? []).map((im) => ({ url: im.url, caption: im.caption ?? '', type: im.type || 'GALLERY' })),
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    setSaving(true)
    try {
      const images = form.images
        .filter((im) => im.url.trim())
        .map((im, i) => ({ url: im.url.trim(), caption: im.caption || undefined, type: im.type, order: i }))
      const specs = form.specs
        .filter((s) => s.label.trim())
        .map((s) => ({ label: s.label.trim(), value: s.value }))

      if (editing) {
        await apiFetch(`/api/admin/projects/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: form.title,
            titleBn: form.titleBn,
            categoryId: form.categoryId || null,
            location: form.location,
            clientName: form.clientName,
            clientPrivate: form.clientPrivate,
            completionDate: form.completionDate,
            size: form.size,
            status: form.status,
            coverImage: form.coverImage || images[0]?.url || '',
            videoUrl: form.videoUrl,
            isFeatured: form.isFeatured,
            description: form.description,
            descriptionBn: form.descriptionBn,
            concept: form.concept,
            conceptBn: form.conceptBn,
            specs,
            images,
          }),
        })
        toast.success('Project updated')
      } else {
        const body: Record<string, unknown> = {
          title: form.title.trim(),
          status: form.status,
          clientPrivate: form.clientPrivate,
          isFeatured: form.isFeatured,
          specs,
          images,
          coverImage: form.coverImage.trim() || images[0]?.url || '',
        }
        if (form.titleBn.trim()) body.titleBn = form.titleBn.trim()
        if (form.categoryId) body.categoryId = form.categoryId
        if (form.location.trim()) body.location = form.location.trim()
        if (form.clientName.trim()) body.clientName = form.clientName.trim()
        if (form.description.trim()) body.description = form.description
        if (form.descriptionBn.trim()) body.descriptionBn = form.descriptionBn
        if (form.concept.trim()) body.concept = form.concept
        if (form.conceptBn.trim()) body.conceptBn = form.conceptBn
        if (form.completionDate) body.completionDate = form.completionDate
        if (form.size.trim()) body.size = form.size.trim()
        if (form.videoUrl.trim()) body.videoUrl = form.videoUrl.trim()
        await apiFetch('/api/admin/projects', { method: 'POST', body: JSON.stringify(body) })
        toast.success('Project created')
      }
      setDlgOpen(false)
      await qc.invalidateQueries({ queryKey: ['admin-projects'] })
      await qc.invalidateQueries({ queryKey: ['projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/projects/${deleteId}`, { method: 'DELETE' })
      toast.success('Project deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-projects'] })
      await qc.invalidateQueries({ queryKey: ['projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.projects')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            {t('admin.newProject')}
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(projects ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="w-16">Cover</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead>{t('admin.featured')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(projects ?? []).map((p) => (
                <TableRow key={p.id} className="border-border/60">
                  <TableCell>
                    {p.coverImage ? (
                      <div className="h-10 w-14 overflow-hidden border border-border/60">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.coverImage} alt={p.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{p.title}</p>
                    {p.titleBn && <p className="mt-0.5 text-xs text-muted-foreground">{p.titleBn}</p>}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.category?.name ?? '—'}</TableCell>
                  <TableCell>
                    <StatusPill status={p.status} />
                  </TableCell>
                  <TableCell>
                    <Star className={cn('size-4', p.isFeatured ? 'fill-gold text-gold' : 'text-muted-foreground/30')} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <IconBtn onClick={() => openEdit(p)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(p.id)} title={t('admin.delete')} danger>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      {/* Editor dialog */}
      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.editProject') : t('admin.newProject')}
            </DialogTitle>
            <DialogDescription className="sr-only">Project editor</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title *" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Title (Bangla)">
              <Input value={form.titleBn} onChange={(e) => setForm((f) => ({ ...f, titleBn: e.target.value }))} />
            </Field>
            <Field label="Category">
              <Select
                value={form.categoryId || NONE}
                onValueChange={(v) => setForm((f) => ({ ...f, categoryId: v === NONE ? '' : v }))}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>—</SelectItem>
                  {catOptions.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Location">
              <Input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
            </Field>
            <Field label="Client name">
              <Input value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} />
            </Field>
            <Field label="Completion date">
              <Input
                type="date"
                value={form.completionDate}
                onChange={(e) => setForm((f) => ({ ...f, completionDate: e.target.value }))}
              />
            </Field>
            <Field label="Size">
              <Input
                value={form.size}
                onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
                placeholder="e.g. 4,200 sq ft"
              />
            </Field>
            <Field label={t('admin.status')}>
              <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UPCOMING">{t('status.UPCOMING')}</SelectItem>
                  <SelectItem value="ONGOING">{t('status.ONGOING')}</SelectItem>
                  <SelectItem value="COMPLETED">{t('status.COMPLETED')}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Cover image" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.coverImage}
                  onChange={(e) => setForm((f) => ({ ...f, coverImage: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, coverImage: url }))} />
              </div>
              {form.coverImage && (
                <div className="mt-2 h-32 w-full max-w-sm overflow-hidden border border-border/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.coverImage} alt="Cover preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label="Video URL" className="md:col-span-2">
              <Input
                value={form.videoUrl}
                onChange={(e) => setForm((f) => ({ ...f, videoUrl: e.target.value }))}
                placeholder="https://…"
              />
            </Field>

            <div className="flex flex-wrap gap-6 md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch
                  checked={form.clientPrivate}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, clientPrivate: v }))}
                />
                Client identity private
              </label>
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isFeatured} onCheckedChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))} />
                {t('admin.featured')}
              </label>
            </div>

            <Field label="Description" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </Field>
            <Field label="Description (Bangla)" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.descriptionBn}
                onChange={(e) => setForm((f) => ({ ...f, descriptionBn: e.target.value }))}
              />
            </Field>
            <Field label="Concept" className="md:col-span-2">
              <Textarea rows={3} value={form.concept} onChange={(e) => setForm((f) => ({ ...f, concept: e.target.value }))} />
            </Field>
            <Field label="Concept (Bangla)" className="md:col-span-2">
              <Textarea
                rows={3}
                value={form.conceptBn}
                onChange={(e) => setForm((f) => ({ ...f, conceptBn: e.target.value }))}
              />
            </Field>

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">Specs</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.specs}
                  onChange={(specs) => setForm((f) => ({ ...f, specs }))}
                  create={() => ({ label: '', value: '' })}
                  addLabel="Add spec"
                  render={(s, update, remove) => (
                    <div className="flex flex-wrap gap-2">
                      <Input
                        placeholder="Label"
                        value={s.label}
                        onChange={(e) => update({ label: e.target.value })}
                        className="min-w-32 flex-1"
                      />
                      <Input
                        placeholder="Value"
                        value={s.value}
                        onChange={(e) => update({ value: e.target.value })}
                        className="min-w-32 flex-1"
                      />
                      <IconBtn onClick={remove} title="Remove" danger>
                        <X className="size-3.5" />
                      </IconBtn>
                    </div>
                  )}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">Gallery images</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.images}
                  onChange={(images) => setForm((f) => ({ ...f, images }))}
                  create={() => ({ url: '', caption: '', type: 'GALLERY' })}
                  addLabel="Add image URL"
                  render={(im, update, remove) => (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Input
                          placeholder="Image URL"
                          value={im.url}
                          onChange={(e) => update({ url: e.target.value })}
                          className="min-w-48 flex-1"
                        />
                        <UploadBtn onUploaded={(url) => update({ url })} />
                        <IconBtn onClick={remove} title="Remove" danger>
                          <X className="size-3.5" />
                        </IconBtn>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Input
                          placeholder="Caption"
                          value={im.caption}
                          onChange={(e) => update({ caption: e.target.value })}
                          className="min-w-40 flex-1"
                        />
                        <Select value={im.type} onValueChange={(v) => update({ type: v })}>
                          <SelectTrigger className="w-44 cursor-pointer">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {IMAGE_TYPES.map((ty) => (
                              <SelectItem key={ty} value={ty}>
                                {ty}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} disabled={saving} className="px-6 py-3 text-[11px]">
              {saving ? t('admin.saving') : t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}

// ─────────────────────────────── Consultations ───────────────────────────────

function ConsultationsSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const { data: items, isLoading } = useQuery({
    queryKey: ['admin-consultations'],
    queryFn: () => apiFetch<ConsultationDTO[]>('/api/consultations'),
  })

  const [active, setActive] = useState<ConsultationDTO | null>(null)
  const [notes, setNotes] = useState('')
  const [scheduleAt, setScheduleAt] = useState('')
  const [mode, setMode] = useState('IN_PERSON')
  const [meetingNote, setMeetingNote] = useState('')
  const [busy, setBusy] = useState(false)

  const activeFresh = active ? (items ?? []).find((c) => c.id === active.id) ?? active : null

  function openDialog(c: ConsultationDTO) {
    setActive(c)
    setNotes(c.adminNotes ?? '')
    setScheduleAt(toInputDateTime(c.appointment?.scheduledAt))
    setMode(c.appointment?.mode || 'IN_PERSON')
    setMeetingNote(c.appointment?.meetingNote ?? '')
  }

  async function put(id: string, body: Record<string, unknown>, msg: string): Promise<boolean> {
    setBusy(true)
    try {
      await apiFetch(`/api/admin/consultations/${id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success(msg)
      await qc.invalidateQueries({ queryKey: ['admin-consultations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
      return true
    } catch (e) {
      toastErr(e, t('common.error'))
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHead title={t('admin.consultations')} />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(items ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead>Ref</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>{t('consult.budget')}</TableHead>
                <TableHead>{t('consult.preferredDate')}</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(items ?? []).map((c) => (
                <TableRow key={c.id} className="border-border/60">
                  <TableCell className="font-mono text-xs text-muted-foreground">{c.ref}</TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{c.email}</p>
                    <p className="text-xs text-muted-foreground">{c.phone}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.projectType}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.budget || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.preferredDate || '—'}</TableCell>
                  <TableCell>
                    <StatusPill status={c.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{fmtDate(c.createdAt, lang)}</TableCell>
                  <TableCell className="text-right">
                    <IconBtn onClick={() => openDialog(c)} title={t('admin.edit')}>
                      <Pencil className="size-3.5" />
                    </IconBtn>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      {/* Detail dialog */}
      <Dialog open={active !== null} onOpenChange={(v) => !v && setActive(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {activeFresh?.name} <span className="font-mono text-sm text-muted-foreground">{activeFresh?.ref}</span>
            </DialogTitle>
            <DialogDescription className="sr-only">Consultation detail</DialogDescription>
          </DialogHeader>

          {activeFresh && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-3">
                <InfoItem label={t('consult.email')} value={activeFresh.email} />
                <InfoItem label={t('consult.phone')} value={activeFresh.phone} />
                <InfoItem label={t('consult.projectType')} value={activeFresh.projectType} />
                <InfoItem label={t('consult.propertyType')} value={activeFresh.propertyType} />
                <InfoItem label={t('consult.size')} value={activeFresh.size} />
                <InfoItem label={t('consult.location')} value={activeFresh.location} />
                <InfoItem label={t('consult.budget')} value={activeFresh.budget} />
                <InfoItem label={t('consult.preferredDate')} value={activeFresh.preferredDate} />
                <InfoItem label="Assigned to" value={activeFresh.assignedTo?.name} />
              </div>

              {activeFresh.message && (
                <div className="whitespace-pre-wrap border border-border/60 bg-muted/40 p-3 text-sm text-foreground/80">
                  {activeFresh.message}
                </div>
              )}

              {(activeFresh.refImages ?? []).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {activeFresh.refImages!.map((u) => (
                    <div key={u} className="h-20 w-20 overflow-hidden border border-border/60">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={u} alt="Reference" className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {activeFresh.appointment && (
                <div className="border border-gold/40 bg-gold/5 p-3 text-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-deep dark:text-gold-soft">
                    Scheduled
                  </p>
                  <p className="mt-1 text-foreground">
                    {new Date(activeFresh.appointment.scheduledAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                    {' — '}
                    {activeFresh.appointment.mode.replace('_', ' ')}
                  </p>
                  {activeFresh.appointment.meetingNote && (
                    <p className="mt-1 text-xs text-muted-foreground">{activeFresh.appointment.meetingNote}</p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { status: 'APPROVED' }, 'Approved')}>
                  {t('admin.approve')}
                </OutlineBtn>
                <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { status: 'REJECTED' }, 'Rejected')}>
                  {t('admin.reject')}
                </OutlineBtn>
                <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { status: 'COMPLETED' }, 'Completed')}>
                  Complete
                </OutlineBtn>
              </div>

              <Field label={t('admin.notes')}>
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field>
              <OutlineBtn disabled={busy} onClick={() => put(activeFresh.id, { adminNotes: notes }, 'Notes saved')}>
                {t('admin.save')}
              </OutlineBtn>

              <div className="space-y-3 border border-border p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t('admin.schedule')}
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <Field label="Date & time">
                    <Input type="datetime-local" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
                  </Field>
                  <Field label="Mode">
                    <Select value={mode} onValueChange={setMode}>
                      <SelectTrigger className="w-full cursor-pointer">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IN_PERSON">In person</SelectItem>
                        <SelectItem value="VIDEO">Video call</SelectItem>
                        <SelectItem value="PHONE">Phone call</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Meeting note" className="md:col-span-2">
                    <Textarea rows={2} value={meetingNote} onChange={(e) => setMeetingNote(e.target.value)} />
                  </Field>
                </div>
                <GoldButton
                  disabled={busy || !scheduleAt}
                  className="px-6 py-3 text-[11px]"
                  onClick={() => {
                    if (!activeFresh || !scheduleAt) return
                    put(
                      activeFresh.id,
                      { scheduledAt: new Date(scheduleAt).toISOString(), mode, meetingNote },
                      'Appointment scheduled'
                    )
                  }}
                >
                  {t('admin.schedule')}
                </GoldButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─────────────────────────────── Quotations ───────────────────────────────

const emptyQuote: QuoteForm = {
  clientId: '',
  consultationId: '',
  title: '',
  projectScope: '',
  timeline: '',
  validUntil: '',
  currency: 'USD',
  taxRate: '0',
  discount: '0',
  terms: '',
  noteToClient: '',
  items: [],
}

function QuotationsSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const { data: quotes, isLoading } = useQuery({
    queryKey: ['admin-quotations'],
    queryFn: () => apiFetch<QuotationDTO[]>('/api/admin/quotations'),
  })
  const { data: clients } = useQuery({
    queryKey: ['admin-clients'],
    queryFn: () => apiFetch<AdminClientRow[]>('/api/admin/clients'),
  })
  const { data: consultations } = useQuery({
    queryKey: ['admin-consultations'],
    queryFn: () => apiFetch<ConsultationDTO[]>('/api/consultations'),
  })

  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<QuotationDTO | null>(null)
  const [form, setForm] = useState<QuoteForm>(emptyQuote)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const computed = useMemo(() => {
    const subtotal = form.items.reduce((s, it) => s + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0)
    const taxRate = Number(form.taxRate) || 0
    const discount = Number(form.discount) || 0
    return { subtotal, tax: (subtotal * taxRate) / 100, discount, total: subtotal + (subtotal * taxRate) / 100 - discount }
  }, [form])

  function openNew() {
    setEditing(null)
    setForm(emptyQuote)
    setDlgOpen(true)
  }

  function openEdit(q: QuotationDTO) {
    setEditing(q)
    setForm({
      clientId: q.client?.id ?? '',
      consultationId: q.consultationId ?? '',
      title: q.title,
      projectScope: q.projectScope ?? '',
      timeline: q.timeline ?? '',
      validUntil: q.validUntil ?? '',
      currency: q.currency || 'USD',
      taxRate: String(q.taxRate ?? 0),
      discount: String(q.discount ?? 0),
      terms: q.terms ?? '',
      noteToClient: q.noteToClient ?? '',
      items: (q.items ?? []).map((it) => ({
        description: it.description,
        detail: it.detail ?? '',
        quantity: String(it.quantity),
        unit: it.unit ?? 'lot',
        unitPrice: String(it.unitPrice),
      })),
    })
    setDlgOpen(true)
  }

  function buildBody() {
    return {
      clientId: form.clientId,
      title: form.title.trim() || undefined,
      consultationId: form.consultationId || undefined,
      projectScope: form.projectScope || undefined,
      timeline: form.timeline || undefined,
      validUntil: form.validUntil || undefined,
      currency: form.currency || 'USD',
      taxRate: Number(form.taxRate) || 0,
      discount: Number(form.discount) || 0,
      terms: form.terms || undefined,
      noteToClient: form.noteToClient || undefined,
      items: form.items
        .filter((it) => it.description.trim() || Number(it.unitPrice) > 0)
        .map((it, i) => ({
          description: it.description.trim() || 'Service',
          detail: it.detail || undefined,
          quantity: Number(it.quantity) || 1,
          unit: it.unit || 'lot',
          unitPrice: Number(it.unitPrice) || 0,
          order: i,
        })),
    }
  }

  async function save() {
    if (!form.clientId) {
      toast.error('Select a client')
      return
    }
    setSaving(true)
    try {
      if (editing) {
        await apiFetch(`/api/admin/quotations/${editing.id}`, { method: 'PUT', body: JSON.stringify(buildBody()) })
        toast.success('Quotation updated')
      } else {
        await apiFetch('/api/admin/quotations', { method: 'POST', body: JSON.stringify(buildBody()) })
        toast.success('Quotation created')
      }
      setDlgOpen(false)
      await qc.invalidateQueries({ queryKey: ['admin-quotations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  async function sendQuote(q: QuotationDTO) {
    try {
      await apiFetch(`/api/admin/quotations/${q.id}/send`, { method: 'POST' })
      toast.success('Proposal sent to client portal')
      await qc.invalidateQueries({ queryKey: ['admin-quotations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function copyLink(q: QuotationDTO) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/#/quotation/${q.accessToken}`)
      toast.success(t('admin.copied'))
    } catch {
      toast.error(t('common.error'))
    }
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/quotations/${deleteId}`, { method: 'DELETE' })
      toast.success('Quotation deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-quotations'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.quotations')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Proposal
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(quotes ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead>No.</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>{t('quote.total')}</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead>{t('admin.sent')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(quotes ?? []).map((q) => (
                <TableRow key={q.id} className="border-border/60">
                  <TableCell className="font-mono text-xs text-muted-foreground">{q.quoteNumber}</TableCell>
                  <TableCell className="font-medium text-foreground">{q.title}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{q.client?.name ?? '—'}</TableCell>
                  <TableCell className="text-sm">
                    {q.currency} {Number(q.total).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <StatusPill status={q.status} />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{fmtDate(q.sentAt, lang)}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      {q.status === 'DRAFT' && (
                        <IconBtn onClick={() => sendQuote(q)} title={t('admin.send')}>
                          <Send className="size-3.5" />
                        </IconBtn>
                      )}
                      <IconBtn onClick={() => copyLink(q)} title={t('admin.copyLink')}>
                        <Copy className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => openEdit(q)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(q.id)} title={t('admin.delete')} danger>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      {/* Editor dialog */}
      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? editing.quoteNumber : t('quote.title')}
            </DialogTitle>
            <DialogDescription className="sr-only">Quotation editor</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client *">
              <Select
                value={form.clientId || undefined}
                onValueChange={(v) => setForm((f) => ({ ...f, clientId: v }))}
                disabled={!!editing}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  {(clients ?? []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} — {c.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Linked consultation">
              <Select
                value={form.consultationId || NONE}
                onValueChange={(v) => setForm((f) => ({ ...f, consultationId: v === NONE ? '' : v }))}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>—</SelectItem>
                  {(consultations ?? []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.ref} — {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Title" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label={t('quote.scope')} className="md:col-span-2">
              <Textarea
                rows={3}
                value={form.projectScope}
                onChange={(e) => setForm((f) => ({ ...f, projectScope: e.target.value }))}
              />
            </Field>
            <Field label={t('quote.timeline')}>
              <Input value={form.timeline} onChange={(e) => setForm((f) => ({ ...f, timeline: e.target.value }))} />
            </Field>
            <Field label={t('quote.validUntil')}>
              <Input
                type="date"
                value={toInputDate(form.validUntil)}
                onChange={(e) => setForm((f) => ({ ...f, validUntil: e.target.value }))}
              />
            </Field>
            <Field label="Currency">
              <Select value={form.currency} onValueChange={(v) => setForm((f) => ({ ...f, currency: v }))}>
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="BDT">BDT</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label={`${t('quote.tax')} (%)`}>
              <Input
                type="number"
                min="0"
                step="any"
                value={form.taxRate}
                onChange={(e) => setForm((f) => ({ ...f, taxRate: e.target.value }))}
              />
            </Field>
            <Field label={t('quote.discount')}>
              <Input
                type="number"
                min="0"
                step="any"
                value={form.discount}
                onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))}
              />
            </Field>
            <Field label={t('quote.terms')} className="md:col-span-2">
              <Textarea rows={3} value={form.terms} onChange={(e) => setForm((f) => ({ ...f, terms: e.target.value }))} />
            </Field>
            <Field label={t('quote.note')} className="md:col-span-2">
              <Textarea
                rows={2}
                value={form.noteToClient}
                onChange={(e) => setForm((f) => ({ ...f, noteToClient: e.target.value }))}
              />
            </Field>

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{t('quote.items')}</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.items}
                  onChange={(items) => setForm((f) => ({ ...f, items }))}
                  create={() => ({ description: '', detail: '', quantity: '1', unit: 'lot', unitPrice: '0' })}
                  addLabel="Add item"
                  render={(it, update, remove) => (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <Input
                          placeholder={t('quote.item')}
                          value={it.description}
                          onChange={(e) => update({ description: e.target.value })}
                          className="min-w-48 flex-1"
                        />
                        <Input
                          placeholder="Detail"
                          value={it.detail}
                          onChange={(e) => update({ detail: e.target.value })}
                          className="min-w-36 flex-1"
                        />
                        <IconBtn onClick={remove} title="Remove" danger>
                          <X className="size-3.5" />
                        </IconBtn>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Input
                          type="number"
                          min="0"
                          step="any"
                          placeholder={t('quote.qty')}
                          value={it.quantity}
                          onChange={(e) => update({ quantity: e.target.value })}
                          className="w-24"
                        />
                        <Input
                          placeholder="Unit"
                          value={it.unit}
                          onChange={(e) => update({ unit: e.target.value })}
                          className="w-28"
                        />
                        <Input
                          type="number"
                          min="0"
                          step="any"
                          placeholder={t('quote.unitPrice')}
                          value={it.unitPrice}
                          onChange={(e) => update({ unitPrice: e.target.value })}
                          className="w-32"
                        />
                        <span className="ml-auto text-sm text-muted-foreground">
                          {((Number(it.quantity) || 0) * (Number(it.unitPrice) || 0)).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>

            <div className="border border-border bg-muted/40 p-4 text-sm md:col-span-2 md:ml-auto md:w-72">
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">{t('quote.subtotal')}</span>
                <span>{computed.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">{t('quote.tax')}</span>
                <span>{computed.tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-0.5">
                <span className="text-muted-foreground">{t('quote.discount')}</span>
                <span>-{computed.discount.toLocaleString()}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between py-0.5 font-semibold">
                <span>{t('quote.total')}</span>
                <span>{computed.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} disabled={saving} className="px-6 py-3 text-[11px]">
              {saving ? t('admin.saving') : t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}

// ─────────────────────────────── Clients + Client Projects ───────────────────────────────

const emptyCp: CpForm = {
  clientId: '',
  projectId: '',
  progress: '0',
  startedAt: '',
  dueDate: '',
  milestones: [],
}

function ClientsSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const { data: clients, isLoading } = useQuery({
    queryKey: ['admin-clients'],
    queryFn: () => apiFetch<AdminClientRow[]>('/api/admin/clients'),
  })
  const { data: cps } = useQuery({
    queryKey: ['admin-client-projects'],
    queryFn: () => apiFetch<ClientProjectRow[]>('/api/admin/client-projects'),
  })
  const { data: projects } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => apiFetch<AdminProject[]>('/api/admin/projects'),
  })

  const [tab, setTab] = useState<'clients' | 'assignments'>('clients')

  // Manage client
  const [manage, setManage] = useState<AdminClientRow | null>(null)
  const [notes, setNotes] = useState('')
  const [activeSw, setActiveSw] = useState(true)
  const manageFresh = manage ? (clients ?? []).find((c) => c.id === manage.id) ?? manage : null

  // Add client
  const [addOpen, setAddOpen] = useState(false)
  const [newClient, setNewClient] = useState({ name: '', email: '', password: '', phone: '', company: '', address: '' })

  // Client project dialog
  const [cpOpen, setCpOpen] = useState(false)
  const [cpEditingId, setCpEditingId] = useState<string | null>(null)
  const [cpForm, setCpForm] = useState<CpForm>(emptyCp)
  const [deleteCpId, setDeleteCpId] = useState<string | null>(null)

  // Documents (edit dialog)
  const [docName, setDocName] = useState('')
  const [docUrl, setDocUrl] = useState('')

  const cpEditing = cpEditingId ? (cps ?? []).find((c) => c.id === cpEditingId) ?? null : null

  function openManage(c: AdminClientRow) {
    setManage(c)
    setNotes(c.internalNotes ?? '')
    setActiveSw(c.isActive ?? true)
  }

  function openCpNew() {
    setCpEditingId(null)
    setCpForm(emptyCp)
    setDocName('')
    setDocUrl('')
    setCpOpen(true)
  }

  function openCpEdit(cp: ClientProjectRow) {
    setCpEditingId(cp.id)
    setCpForm({
      clientId: cp.clientId ?? '',
      projectId: cp.project?.id ?? '',
      progress: String(cp.progress ?? 0),
      startedAt: toInputDate(cp.startedAt),
      dueDate: toInputDate(cp.dueDate),
      milestones: (cp.milestones ?? []).map((m) => ({
        title: m.title,
        dueDate: toInputDate(m.dueDate),
        status: m.status || 'PENDING',
      })),
    })
    setDocName('')
    setDocUrl('')
    setCpOpen(true)
  }

  async function saveClient() {
    if (!manageFresh) return
    try {
      await apiFetch(`/api/admin/clients/${manageFresh.id}`, {
        method: 'PUT',
        body: JSON.stringify({ internalNotes: notes, isActive: activeSw }),
      })
      toast.success('Client updated')
      setManage(null)
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function addClient() {
    if (!newClient.name.trim() || !newClient.email.trim()) {
      toast.error('Name and email are required')
      return
    }
    if (newClient.password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    try {
      await apiFetch('/api/admin/clients', {
        method: 'POST',
        body: JSON.stringify({
          name: newClient.name.trim(),
          email: newClient.email.trim(),
          password: newClient.password,
          phone: newClient.phone || undefined,
          company: newClient.company || undefined,
          address: newClient.address || undefined,
        }),
      })
      toast.success('Client created')
      setAddOpen(false)
      setNewClient({ name: '', email: '', password: '', phone: '', company: '', address: '' })
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function saveCp() {
    const milestones = cpForm.milestones
      .filter((m) => m.title.trim())
      .map((m, i) => ({ title: m.title.trim(), dueDate: m.dueDate || undefined, status: m.status, order: i }))
    try {
      if (cpEditing) {
        await apiFetch(`/api/admin/client-projects/${cpEditing.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            progress: Number(cpForm.progress) || 0,
            startedAt: cpForm.startedAt || undefined,
            dueDate: cpForm.dueDate || undefined,
            milestones,
          }),
        })
        toast.success('Assignment updated')
      } else {
        if (!cpForm.clientId || !cpForm.projectId) {
          toast.error('Select a client and a project')
          return
        }
        await apiFetch('/api/admin/client-projects', {
          method: 'POST',
          body: JSON.stringify({
            clientId: cpForm.clientId,
            projectId: cpForm.projectId,
            progress: Number(cpForm.progress) || 0,
            startedAt: cpForm.startedAt || undefined,
            dueDate: cpForm.dueDate || undefined,
            milestones,
          }),
        })
        toast.success('Project assigned')
      }
      setCpOpen(false)
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
      await qc.invalidateQueries({ queryKey: ['admin-stats'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function removeCp() {
    if (!deleteCpId) return
    try {
      await apiFetch(`/api/admin/client-projects/${deleteCpId}`, { method: 'DELETE' })
      toast.success('Assignment removed')
      setDeleteCpId(null)
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
      await qc.invalidateQueries({ queryKey: ['admin-clients'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function addDoc() {
    if (!cpEditing || !docName.trim() || !docUrl.trim()) {
      toast.error('Document name and URL are required')
      return
    }
    try {
      await apiFetch('/api/admin/documents', {
        method: 'POST',
        body: JSON.stringify({
          clientProjectId: cpEditing.id,
          name: docName.trim(),
          url: docUrl.trim(),
          type: 'PDF',
        }),
      })
      toast.success('Document added')
      setDocName('')
      setDocUrl('')
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function delDoc(id: string) {
    try {
      await apiFetch(`/api/admin/documents?id=${id}`, { method: 'DELETE' })
      await qc.invalidateQueries({ queryKey: ['admin-client-projects'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.clients')}
        action={
          <>
            <div className="flex border border-border p-1">
              <button
                type="button"
                onClick={() => setTab('clients')}
                className={cn(
                  'cursor-pointer px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors',
                  tab === 'clients' ? 'bg-charcoal text-ivory dark:bg-gold dark:text-charcoal' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t('admin.clients')}
              </button>
              <button
                type="button"
                onClick={() => setTab('assignments')}
                className={cn(
                  'cursor-pointer px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors',
                  tab === 'assignments' ? 'bg-charcoal text-ivory dark:bg-gold dark:text-charcoal' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Assignments
              </button>
            </div>
            {tab === 'clients' ? (
              <GoldButton onClick={() => setAddOpen(true)} className="px-5 py-3 text-[11px]">
                {t('admin.addClient')}
              </GoldButton>
            ) : (
              <GoldButton onClick={openCpNew} className="px-5 py-3 text-[11px]">
                <Plus className="size-4" />
                New Assignment
              </GoldButton>
            )}
          </>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : tab === 'clients' ? (
        <ListShell empty={(clients ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead>Client</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Projects</TableHead>
                <TableHead>Consultations</TableHead>
                <TableHead>Quote Value</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(clients ?? []).map((c) => (
                <TableRow key={c.id} className="border-border/60">
                  <TableCell>
                    <p className="font-medium text-foreground">{c.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{c.email}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.company || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.phone || '—'}</TableCell>
                  <TableCell className="text-sm">{(c.clientProjects ?? []).length}</TableCell>
                  <TableCell className="text-sm">{(c.consultations ?? []).length}</TableCell>
                  <TableCell className="text-sm">
                    {fmtMoney((c.quotations ?? []).reduce((s, q) => s + Number(q.total), 0))}
                  </TableCell>
                  <TableCell className="text-right">
                    <IconBtn onClick={() => openManage(c)} title={t('admin.edit')}>
                      <Pencil className="size-3.5" />
                    </IconBtn>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      ) : (
        <ListShell empty={(cps ?? []).length === 0} emptyTitle={t('admin.noData')}>
          {(cps ?? []).map((cp) => (
            <div
              key={cp.id}
              className="flex flex-col gap-3 border-b border-border/60 p-4 last:border-0 md:flex-row md:items-center"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {cp.client?.name ?? '—'} <span className="text-gold-deep dark:text-gold-soft">→</span>{' '}
                  {cp.project?.title ?? '—'}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {(cp.milestones ?? []).length} milestones · due {fmtDate(cp.dueDate, lang)}
                </p>
              </div>
              <div className="flex items-center gap-3 md:w-64">
                <Progress value={cp.progress ?? 0} className="h-1.5 flex-1" />
                <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">{cp.progress ?? 0}%</span>
              </div>
              <div className="flex gap-1.5">
                <IconBtn onClick={() => openCpEdit(cp)} title={t('admin.edit')}>
                  <Pencil className="size-3.5" />
                </IconBtn>
                <IconBtn onClick={() => setDeleteCpId(cp.id)} title={t('admin.delete')} danger>
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </div>
          ))}
        </ListShell>
      )}

      {/* Manage client dialog */}
      <Dialog open={manage !== null} onOpenChange={(v) => !v && setManage(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">{manageFresh?.name}</DialogTitle>
            <DialogDescription className="sr-only">Client details</DialogDescription>
          </DialogHeader>
          {manageFresh && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <InfoItem label={t('consult.email')} value={manageFresh.email} />
                <InfoItem label={t('consult.phone')} value={manageFresh.phone} />
                <InfoItem label="Company" value={manageFresh.company} />
                <InfoItem label="Address" value={manageFresh.address} />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="border border-border/60 p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Projects</p>
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                    {(manageFresh.clientProjects ?? []).length === 0 && (
                      <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                    )}
                    {(manageFresh.clientProjects ?? []).map((cp) => (
                      <div key={cp.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-foreground">{cp.project?.title}</span>
                        <span className="shrink-0 text-muted-foreground">{cp.progress ?? 0}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-border/60 p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Consultations</p>
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                    {(manageFresh.consultations ?? []).length === 0 && (
                      <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                    )}
                    {(manageFresh.consultations ?? []).map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-mono text-foreground">{c.ref}</span>
                        <StatusPill status={c.status} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-border/60 p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Quotations</p>
                  <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto">
                    {(manageFresh.quotations ?? []).length === 0 && (
                      <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                    )}
                    {(manageFresh.quotations ?? []).map((q) => (
                      <div key={q.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-mono text-foreground">{q.quoteNumber}</span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          <StatusPill status={q.status} />
                          <span className="text-muted-foreground">{Number(q.total).toLocaleString()}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <Field label={t('admin.notes')}>
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </Field>

              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={activeSw} onCheckedChange={setActiveSw} />
                Account active
              </label>

              <div className="flex justify-end gap-2">
                <OutlineBtn onClick={() => setManage(null)}>{t('admin.cancel')}</OutlineBtn>
                <GoldButton onClick={saveClient} className="px-6 py-3 text-[11px]">
                  {t('admin.save')}
                </GoldButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add client dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">{t('admin.addClient')}</DialogTitle>
            <DialogDescription className="sr-only">Create a client account</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field label="Name *">
              <Input
                value={newClient.name}
                onChange={(e) => setNewClient((c) => ({ ...c, name: e.target.value }))}
              />
            </Field>
            <Field label={t('consult.email') + ' *'}>
              <Input
                type="email"
                value={newClient.email}
                onChange={(e) => setNewClient((c) => ({ ...c, email: e.target.value }))}
              />
            </Field>
            <Field label={t('auth.password') + ' *'} hint="Minimum 8 characters">
              <Input
                type="password"
                value={newClient.password}
                onChange={(e) => setNewClient((c) => ({ ...c, password: e.target.value }))}
              />
            </Field>
            <Field label={t('consult.phone')}>
              <Input
                value={newClient.phone}
                onChange={(e) => setNewClient((c) => ({ ...c, phone: e.target.value }))}
              />
            </Field>
            <Field label="Company">
              <Input
                value={newClient.company}
                onChange={(e) => setNewClient((c) => ({ ...c, company: e.target.value }))}
              />
            </Field>
            <Field label="Address">
              <Input
                value={newClient.address}
                onChange={(e) => setNewClient((c) => ({ ...c, address: e.target.value }))}
              />
            </Field>
          </div>
          <DialogFooter className="gap-2">
            <OutlineBtn onClick={() => setAddOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={addClient} className="px-6 py-3 text-[11px]">
              {t('admin.create')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Client project dialog (new assignment / edit) */}
      <Dialog open={cpOpen} onOpenChange={setCpOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {cpEditing ? 'Edit Assignment' : 'New Assignment'}
            </DialogTitle>
            <DialogDescription className="sr-only">Client project assignment</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client *">
              <Select
                value={cpForm.clientId || undefined}
                onValueChange={(v) => setCpForm((f) => ({ ...f, clientId: v }))}
                disabled={!!cpEditing}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  {(clients ?? []).map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} — {c.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Project *">
              <Select
                value={cpForm.projectId || undefined}
                onValueChange={(v) => setCpForm((f) => ({ ...f, projectId: v }))}
                disabled={!!cpEditing}
              >
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={t('common.select')} />
                </SelectTrigger>
                <SelectContent>
                  {(projects ?? []).map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={`${t('client.progress')} (0-100)`}>
              <Input
                type="number"
                min="0"
                max="100"
                value={cpForm.progress}
                onChange={(e) => setCpForm((f) => ({ ...f, progress: e.target.value }))}
              />
              <Progress value={Number(cpForm.progress) || 0} className="mt-2 h-1.5" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Started">
                <Input
                  type="date"
                  value={cpForm.startedAt}
                  onChange={(e) => setCpForm((f) => ({ ...f, startedAt: e.target.value }))}
                />
              </Field>
              <Field label="Due">
                <Input
                  type="date"
                  value={cpForm.dueDate}
                  onChange={(e) => setCpForm((f) => ({ ...f, dueDate: e.target.value }))}
                />
              </Field>
            </div>

            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                {t('client.milestones')}
              </Label>
              <div className="mt-2">
                <RowEditor
                  items={cpForm.milestones}
                  onChange={(milestones) => setCpForm((f) => ({ ...f, milestones }))}
                  create={() => ({ title: '', dueDate: '', status: 'PENDING' })}
                  addLabel="Add milestone"
                  render={(m, update, remove) => (
                    <div className="flex flex-wrap gap-2">
                      <Input
                        placeholder="Milestone title"
                        value={m.title}
                        onChange={(e) => update({ title: e.target.value })}
                        className="min-w-40 flex-1"
                      />
                      <Input
                        type="date"
                        value={m.dueDate}
                        onChange={(e) => update({ dueDate: e.target.value })}
                        className="w-40"
                      />
                      <Select value={m.status} onValueChange={(v) => update({ status: v })}>
                        <SelectTrigger className="w-40 cursor-pointer">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {MILESTONE_STATUSES.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s.replace('_', ' ')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <IconBtn onClick={remove} title="Remove" danger>
                        <X className="size-3.5" />
                      </IconBtn>
                    </div>
                  )}
                />
              </div>
            </div>

            {cpEditing && (
              <div className="md:col-span-2">
                <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                  {t('client.documents')}
                </Label>
                <div className="mt-2 space-y-1.5">
                  {(cpEditing.documents ?? []).length === 0 && (
                    <p className="text-xs text-muted-foreground">{t('admin.noData')}</p>
                  )}
                  {(cpEditing.documents ?? []).map((d) => (
                    <div key={d.id} className="flex items-center justify-between gap-2 border border-border/60 px-3 py-2">
                      <a
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="cursor-pointer truncate text-sm text-gold-deep underline-offset-4 hover:underline dark:text-gold-soft"
                      >
                        {d.name}
                      </a>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{d.type}</span>
                        <IconBtn onClick={() => delDoc(d.id)} title={t('admin.delete')} danger>
                          <X className="size-3.5" />
                        </IconBtn>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Input
                    placeholder="Document name"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    className="w-44"
                  />
                  <Input
                    placeholder="Document URL"
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    className="min-w-40 flex-1"
                  />
                  <UploadBtn onUploaded={(url) => setDocUrl(url)} label="Upload" />
                  <OutlineBtn onClick={addDoc}>
                    <Plus className="size-3.5" />
                    Add
                  </OutlineBtn>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setCpOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={saveCp} className="px-6 py-3 text-[11px]">
              {t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteCpId !== null} onOpenChange={(v) => !v && setDeleteCpId(null)} onConfirm={removeCp} />
    </div>
  )
}

// ─────────────────────────────── Services ───────────────────────────────

const emptyService = {
  title: '',
  titleBn: '',
  excerpt: '',
  excerptBn: '',
  description: '',
  descriptionBn: '',
  image: '',
  icon: '',
  priceFrom: '',
  order: '0',
  isActive: true,
  features: [] as FeatureRow[],
}

function ServicesSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const pick = (en?: string | null, bn?: string | null) => (lang === 'bn' && bn ? bn : (en ?? ''))

  const { data, isLoading } = useQuery({
    queryKey: ['admin-services'],
    queryFn: () => apiFetch<ServiceRow[]>('/api/admin/services'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<ServiceRow | null>(null)
  const [form, setForm] = useState(emptyService)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyService)
    setDlgOpen(true)
  }

  function openEdit(row: ServiceRow) {
    setEditing(row)
    setForm({
      title: row.title,
      titleBn: row.titleBn ?? '',
      excerpt: row.excerpt ?? '',
      excerptBn: row.excerptBn ?? '',
      description: row.description ?? '',
      descriptionBn: row.descriptionBn ?? '',
      image: row.image ?? '',
      icon: row.icon ?? '',
      priceFrom: row.priceFrom ?? '',
      order: String(row.order ?? 0),
      isActive: row.isActive ?? true,
      features: parseJson<FeatureRow[]>(row.features, []).map((f) => ({ title: f.title ?? '', desc: f.desc ?? '' })),
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    const body: Record<string, unknown> = {
      title: form.title.trim(),
      features: form.features.filter((f) => f.title.trim()).map((f) => ({ title: f.title, desc: f.desc || undefined })),
      order: Number(form.order) || 0,
      isActive: form.isActive,
    }
    if (editing) {
      body.titleBn = form.titleBn
      body.excerpt = form.excerpt
      body.excerptBn = form.excerptBn
      body.description = form.description
      body.descriptionBn = form.descriptionBn
      body.image = form.image
      body.icon = form.icon
      body.priceFrom = form.priceFrom
      await apiFetch(`/api/admin/services/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Service updated')
    } else {
      if (form.titleBn.trim()) body.titleBn = form.titleBn.trim()
      if (form.excerpt.trim()) body.excerpt = form.excerpt
      if (form.excerptBn.trim()) body.excerptBn = form.excerptBn
      if (form.description.trim()) body.description = form.description
      if (form.descriptionBn.trim()) body.descriptionBn = form.descriptionBn
      if (form.image.trim()) body.image = form.image.trim()
      if (form.icon.trim()) body.icon = form.icon.trim()
      if (form.priceFrom.trim()) body.priceFrom = form.priceFrom.trim()
      await apiFetch('/api/admin/services', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Service created')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-services'] })
    await qc.invalidateQueries({ queryKey: ['services'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/services/${deleteId}`, { method: 'DELETE' })
      toast.success('Service deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-services'] })
      await qc.invalidateQueries({ queryKey: ['services'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.services')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Service
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(data ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="w-16">Image</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Price from</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    {row.image ? (
                      <div className="h-10 w-14 overflow-hidden border border-border/60">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={row.image} alt={row.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{pick(row.title, row.titleBn)}</p>
                    <p className="mt-0.5 max-w-xs truncate text-xs text-muted-foreground">{row.excerpt}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.priceFrom || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.order ?? 0}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]',
                        (row.isActive ?? true) ? 'bg-gold/15 text-gold-deep dark:text-gold-soft' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {(row.isActive ?? true) ? 'Active' : 'Hidden'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <IconBtn onClick={() => openEdit(row)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(row.id)} title={t('admin.delete')} danger>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.edit') : 'New Service'}
            </DialogTitle>
            <DialogDescription className="sr-only">Service editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title *" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Title (Bangla)">
              <Input value={form.titleBn} onChange={(e) => setForm((f) => ({ ...f, titleBn: e.target.value }))} />
            </Field>
            <Field label="Price from">
              <Input
                value={form.priceFrom}
                onChange={(e) => setForm((f) => ({ ...f, priceFrom: e.target.value }))}
                placeholder="e.g. $8,000"
              />
            </Field>
            <Field label="Excerpt" className="md:col-span-2">
              <Textarea rows={2} value={form.excerpt} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))} />
            </Field>
            <Field label="Excerpt (Bangla)" className="md:col-span-2">
              <Textarea
                rows={2}
                value={form.excerptBn}
                onChange={(e) => setForm((f) => ({ ...f, excerptBn: e.target.value }))}
              />
            </Field>
            <Field label="Description" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </Field>
            <Field label="Description (Bangla)" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.descriptionBn}
                onChange={(e) => setForm((f) => ({ ...f, descriptionBn: e.target.value }))}
              />
            </Field>
            <Field label="Image" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, image: url }))} />
              </div>
              {form.image && (
                <div className="mt-2 h-28 w-full max-w-sm overflow-hidden border border-border/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.image} alt="Service preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label="Icon name">
              <Input
                value={form.icon}
                onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
                placeholder="e.g. compass"
              />
            </Field>
            <Field label="Order">
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
              />
            </Field>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isActive} onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))} />
                Active (visible on website)
              </label>
            </div>
            <div className="md:col-span-2">
              <Label className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">Features</Label>
              <div className="mt-2">
                <RowEditor
                  items={form.features}
                  onChange={(features) => setForm((f) => ({ ...f, features }))}
                  create={() => ({ title: '', desc: '' })}
                  addLabel="Add feature"
                  render={(ft, update, remove) => (
                    <div className="flex flex-wrap gap-2">
                      <Input
                        placeholder="Title"
                        value={ft.title}
                        onChange={(e) => update({ title: e.target.value })}
                        className="min-w-32 flex-1"
                      />
                      <Input
                        placeholder="Description"
                        value={ft.desc}
                        onChange={(e) => update({ desc: e.target.value })}
                        className="min-w-32 flex-1"
                      />
                      <IconBtn onClick={remove} title="Remove" danger>
                        <X className="size-3.5" />
                      </IconBtn>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} className="px-6 py-3 text-[11px]">
              {t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}

// ─────────────────────────────── Team ───────────────────────────────

const emptyTeam = {
  name: '',
  nameBn: '',
  role: '',
  roleBn: '',
  bio: '',
  bioBn: '',
  photo: '',
  email: '',
  linkedin: '',
  instagram: '',
  order: '0',
  isFeatured: false,
}

function TeamSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const pick = (en?: string | null, bn?: string | null) => (lang === 'bn' && bn ? bn : (en ?? ''))

  const { data, isLoading } = useQuery({
    queryKey: ['admin-team'],
    queryFn: () => apiFetch<TeamRow[]>('/api/admin/team'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<TeamRow | null>(null)
  const [form, setForm] = useState(emptyTeam)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyTeam)
    setDlgOpen(true)
  }

  function openEdit(row: TeamRow) {
    setEditing(row)
    setForm({
      name: row.name,
      nameBn: row.nameBn ?? '',
      role: row.role,
      roleBn: row.roleBn ?? '',
      bio: row.bio ?? '',
      bioBn: row.bioBn ?? '',
      photo: row.photo ?? '',
      email: row.email ?? '',
      linkedin: row.linkedin ?? '',
      instagram: row.instagram ?? '',
      order: String(row.order ?? 0),
      isFeatured: row.isFeatured ?? false,
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.name.trim()) {
      toast.error('Name is required')
      return
    }
    const body: Record<string, unknown> = {
      name: form.name.trim(),
      role: form.role.trim() || 'Architect',
      photo: form.photo.trim() || undefined,
      order: Number(form.order) || 0,
      isFeatured: form.isFeatured,
    }
    if (editing) {
      body.nameBn = form.nameBn
      body.roleBn = form.roleBn
      body.bio = form.bio
      body.bioBn = form.bioBn
      body.photo = form.photo
      body.email = form.email
      body.linkedin = form.linkedin
      body.instagram = form.instagram
      await apiFetch(`/api/admin/team/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Team member updated')
    } else {
      if (form.nameBn.trim()) body.nameBn = form.nameBn.trim()
      if (form.roleBn.trim()) body.roleBn = form.roleBn.trim()
      if (form.bio.trim()) body.bio = form.bio
      if (form.bioBn.trim()) body.bioBn = form.bioBn
      if (form.email.trim()) body.email = form.email.trim()
      if (form.linkedin.trim()) body.linkedin = form.linkedin.trim()
      if (form.instagram.trim()) body.instagram = form.instagram.trim()
      await apiFetch('/api/admin/team', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Team member added')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-team'] })
    await qc.invalidateQueries({ queryKey: ['team'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/team/${deleteId}`, { method: 'DELETE' })
      toast.success('Team member removed')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-team'] })
      await qc.invalidateQueries({ queryKey: ['team'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.team')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Member
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(data ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="w-14">Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>{t('admin.featured')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border/60">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={row.photo} alt={row.name} className="h-full w-full object-cover" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{pick(row.name, row.nameBn)}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{row.email}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{pick(row.role, row.roleBn)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.order ?? 0}</TableCell>
                  <TableCell>
                    <Star
                      className={cn('size-4', row.isFeatured ? 'fill-gold text-gold' : 'text-muted-foreground/30')}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <IconBtn onClick={() => openEdit(row)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(row.id)} title={t('admin.delete')} danger>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.edit') : 'New Team Member'}
            </DialogTitle>
            <DialogDescription className="sr-only">Team member editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name *">
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </Field>
            <Field label="Name (Bangla)">
              <Input value={form.nameBn} onChange={(e) => setForm((f) => ({ ...f, nameBn: e.target.value }))} />
            </Field>
            <Field label="Role">
              <Input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} />
            </Field>
            <Field label="Role (Bangla)">
              <Input value={form.roleBn} onChange={(e) => setForm((f) => ({ ...f, roleBn: e.target.value }))} />
            </Field>
            <Field label="Bio" className="md:col-span-2">
              <Textarea rows={3} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} />
            </Field>
            <Field label="Bio (Bangla)" className="md:col-span-2">
              <Textarea rows={3} value={form.bioBn} onChange={(e) => setForm((f) => ({ ...f, bioBn: e.target.value }))} />
            </Field>
            <Field label="Photo" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.photo}
                  onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, photo: url }))} />
              </div>
              {form.photo && (
                <div className="mt-2 h-28 w-28 overflow-hidden rounded-full border border-border/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.photo} alt="Photo preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label={t('consult.email')}>
              <Input value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </Field>
            <Field label="Order">
              <Input
                type="number"
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: e.target.value }))}
              />
            </Field>
            <Field label="LinkedIn">
              <Input value={form.linkedin} onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))} />
            </Field>
            <Field label="Instagram">
              <Input value={form.instagram} onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))} />
            </Field>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isFeatured} onCheckedChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))} />
                {t('admin.featured')}
              </label>
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} className="px-6 py-3 text-[11px]">
              {t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}

// ─────────────────────────────── Testimonials ───────────────────────────────

const emptyTestimonial = {
  clientName: '',
  clientRole: '',
  clientCompany: '',
  projectRef: '',
  rating: '5',
  quote: '',
  quoteBn: '',
  photo: '',
  isFeatured: false,
}

function TestimonialsSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: () => apiFetch<TestimonialRow[]>('/api/admin/testimonials'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<TestimonialRow | null>(null)
  const [form, setForm] = useState(emptyTestimonial)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyTestimonial)
    setDlgOpen(true)
  }

  function openEdit(row: TestimonialRow) {
    setEditing(row)
    setForm({
      clientName: row.clientName,
      clientRole: row.clientRole ?? '',
      clientCompany: row.clientCompany ?? '',
      projectRef: row.projectRef ?? '',
      rating: String(row.rating ?? 5),
      quote: row.quote,
      quoteBn: row.quoteBn ?? '',
      photo: row.photo ?? '',
      isFeatured: row.isFeatured ?? false,
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.clientName.trim() || !form.quote.trim()) {
      toast.error('Client name and quote are required')
      return
    }
    const body: Record<string, unknown> = {
      clientName: form.clientName.trim(),
      quote: form.quote,
      rating: Math.min(Math.max(Number(form.rating) || 5, 1), 5),
      isFeatured: form.isFeatured,
    }
    if (editing) {
      body.clientRole = form.clientRole
      body.clientCompany = form.clientCompany
      body.projectRef = form.projectRef
      body.quoteBn = form.quoteBn
      body.photo = form.photo
      await apiFetch(`/api/admin/testimonials/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Testimonial updated')
    } else {
      if (form.clientRole.trim()) body.clientRole = form.clientRole.trim()
      if (form.clientCompany.trim()) body.clientCompany = form.clientCompany.trim()
      if (form.projectRef.trim()) body.projectRef = form.projectRef.trim()
      if (form.quoteBn.trim()) body.quoteBn = form.quoteBn
      if (form.photo.trim()) body.photo = form.photo.trim()
      await apiFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Testimonial added')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-testimonials'] })
    await qc.invalidateQueries({ queryKey: ['testimonials'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/testimonials/${deleteId}`, { method: 'DELETE' })
      toast.success('Testimonial deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-testimonials'] })
      await qc.invalidateQueries({ queryKey: ['testimonials'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.testimonials')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Testimonial
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(data ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead>Client</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Quote</TableHead>
                <TableHead>{t('admin.featured')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    <p className="font-medium text-foreground">{row.clientName}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[row.clientRole, row.clientCompany].filter(Boolean).join(', ') || '—'}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={cn('size-3.5', n <= (row.rating ?? 0) ? 'fill-gold text-gold' : 'text-muted-foreground/30')}
                        />
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="clamp-2 text-sm text-muted-foreground">{row.quote}</p>
                  </TableCell>
                  <TableCell>
                    <Star
                      className={cn('size-4', row.isFeatured ? 'fill-gold text-gold' : 'text-muted-foreground/30')}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <IconBtn onClick={() => openEdit(row)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(row.id)} title={t('admin.delete')} danger>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.edit') : 'New Testimonial'}
            </DialogTitle>
            <DialogDescription className="sr-only">Testimonial editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Client name *">
              <Input value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} />
            </Field>
            <Field label="Role">
              <Input value={form.clientRole} onChange={(e) => setForm((f) => ({ ...f, clientRole: e.target.value }))} />
            </Field>
            <Field label="Company">
              <Input
                value={form.clientCompany}
                onChange={(e) => setForm((f) => ({ ...f, clientCompany: e.target.value }))}
              />
            </Field>
            <Field label="Project reference">
              <Input value={form.projectRef} onChange={(e) => setForm((f) => ({ ...f, projectRef: e.target.value }))} />
            </Field>
            <Field label="Rating (1-5)">
              <Input
                type="number"
                min="1"
                max="5"
                value={form.rating}
                onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
              />
            </Field>
            <Field label="Photo">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.photo}
                  onChange={(e) => setForm((f) => ({ ...f, photo: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-32 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, photo: url }))} />
              </div>
            </Field>
            <Field label="Quote *" className="md:col-span-2">
              <Textarea rows={4} value={form.quote} onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))} />
            </Field>
            <Field label="Quote (Bangla)" className="md:col-span-2">
              <Textarea
                rows={4}
                value={form.quoteBn}
                onChange={(e) => setForm((f) => ({ ...f, quoteBn: e.target.value }))}
              />
            </Field>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isFeatured} onCheckedChange={(v) => setForm((f) => ({ ...f, isFeatured: v }))} />
                {t('admin.featured')}
              </label>
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} className="px-6 py-3 text-[11px]">
              {t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}

// ─────────────────────────────── Journal ───────────────────────────────

const emptyPost = {
  title: '',
  titleBn: '',
  excerpt: '',
  excerptBn: '',
  content: '',
  contentBn: '',
  cover: '',
  author: 'ARCHORA Studio',
  category: 'Journal',
  tags: '',
  readMinutes: '5',
  isPublished: true,
}

function JournalSection() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const qc = useQueryClient()
  const pick = (en?: string | null, bn?: string | null) => (lang === 'bn' && bn ? bn : (en ?? ''))

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: () => apiFetch<JournalRow[]>('/api/admin/blog'),
  })
  const [dlgOpen, setDlgOpen] = useState(false)
  const [editing, setEditing] = useState<JournalRow | null>(null)
  const [form, setForm] = useState(emptyPost)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openNew() {
    setEditing(null)
    setForm(emptyPost)
    setDlgOpen(true)
  }

  function openEdit(row: JournalRow) {
    setEditing(row)
    setForm({
      title: row.title,
      titleBn: row.titleBn ?? '',
      excerpt: row.excerpt ?? '',
      excerptBn: row.excerptBn ?? '',
      content: row.content ?? '',
      contentBn: row.contentBn ?? '',
      cover: row.cover ?? '',
      author: row.author,
      category: row.category,
      tags: row.tags ?? '',
      readMinutes: String(row.readMinutes ?? 5),
      isPublished: row.isPublished ?? true,
    })
    setDlgOpen(true)
  }

  async function save() {
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    const body: Record<string, unknown> = {
      title: form.title.trim(),
      author: form.author.trim() || 'ARCHORA Studio',
      category: form.category.trim() || 'Journal',
      readMinutes: Number(form.readMinutes) || 5,
      isPublished: form.isPublished,
    }
    if (editing) {
      body.titleBn = form.titleBn
      body.excerpt = form.excerpt
      body.excerptBn = form.excerptBn
      body.content = form.content
      body.contentBn = form.contentBn
      body.cover = form.cover
      body.tags = form.tags
      await apiFetch(`/api/admin/blog/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      toast.success('Post updated')
    } else {
      if (form.titleBn.trim()) body.titleBn = form.titleBn.trim()
      if (form.excerpt.trim()) body.excerpt = form.excerpt
      if (form.excerptBn.trim()) body.excerptBn = form.excerptBn
      if (form.content.trim()) body.content = form.content
      if (form.contentBn.trim()) body.contentBn = form.contentBn
      if (form.cover.trim()) body.cover = form.cover.trim()
      if (form.tags.trim()) body.tags = form.tags.trim()
      await apiFetch('/api/admin/blog', { method: 'POST', body: JSON.stringify(body) })
      toast.success('Post created')
    }
    setDlgOpen(false)
    await qc.invalidateQueries({ queryKey: ['admin-blog'] })
    await qc.invalidateQueries({ queryKey: ['blog'] })
  }

  async function remove() {
    if (!deleteId) return
    try {
      await apiFetch(`/api/admin/blog/${deleteId}`, { method: 'DELETE' })
      toast.success('Post deleted')
      setDeleteId(null)
      await qc.invalidateQueries({ queryKey: ['admin-blog'] })
      await qc.invalidateQueries({ queryKey: ['blog'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.journal')}
        action={
          <GoldButton onClick={openNew} className="px-5 py-3 text-[11px]">
            <Plus className="size-4" />
            New Post
          </GoldButton>
        }
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : (
        <ListShell empty={(data ?? []).length === 0} emptyTitle={t('admin.noData')}>
          <Table>
            <TableHeader>
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="w-16">Cover</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Read</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>{t('admin.status')}</TableHead>
                <TableHead className="text-right">{t('admin.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data ?? []).map((row) => (
                <TableRow key={row.id} className="border-border/60">
                  <TableCell>
                    {row.cover ? (
                      <div className="h-10 w-14 overflow-hidden border border-border/60">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={row.cover} alt={row.title} className="h-full w-full object-cover" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <p className="max-w-xs truncate font-medium text-foreground">{pick(row.title, row.titleBn)}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.author}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.category}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{row.readMinutes} min</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{fmtDate(row.publishedAt, lang)}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]',
                        (row.isPublished ?? true) ? 'bg-gold/15 text-gold-deep dark:text-gold-soft' : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {(row.isPublished ?? true) ? 'Published' : 'Draft'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1.5">
                      <IconBtn onClick={() => openEdit(row)} title={t('admin.edit')}>
                        <Pencil className="size-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => setDeleteId(row.id)} title={t('admin.delete')} danger>
                        <Trash2 className="size-3.5" />
                      </IconBtn>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListShell>
      )}

      <Dialog open={dlgOpen} onOpenChange={setDlgOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">
              {editing ? t('admin.edit') : 'New Post'}
            </DialogTitle>
            <DialogDescription className="sr-only">Journal post editor</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title *" className="md:col-span-2">
              <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Title (Bangla)" className="md:col-span-2">
              <Input value={form.titleBn} onChange={(e) => setForm((f) => ({ ...f, titleBn: e.target.value }))} />
            </Field>
            <Field label="Excerpt" className="md:col-span-2">
              <Textarea rows={2} value={form.excerpt} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))} />
            </Field>
            <Field label="Excerpt (Bangla)" className="md:col-span-2">
              <Textarea
                rows={2}
                value={form.excerptBn}
                onChange={(e) => setForm((f) => ({ ...f, excerptBn: e.target.value }))}
              />
            </Field>
            <Field label="Content" className="md:col-span-2">
              <Textarea
                rows={10}
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              />
            </Field>
            <Field label="Content (Bangla)" className="md:col-span-2">
              <Textarea
                rows={10}
                value={form.contentBn}
                onChange={(e) => setForm((f) => ({ ...f, contentBn: e.target.value }))}
              />
            </Field>
            <Field label="Cover image" className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form.cover}
                  onChange={(e) => setForm((f) => ({ ...f, cover: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, cover: url }))} />
              </div>
              {form.cover && (
                <div className="mt-2 h-32 w-full max-w-sm overflow-hidden border border-border/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.cover} alt="Cover preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
            <Field label="Author">
              <Input value={form.author} onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))} />
            </Field>
            <Field label="Category">
              <Input value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
            </Field>
            <Field label="Tags" hint="Comma separated">
              <Input value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
            </Field>
            <Field label="Read minutes">
              <Input
                type="number"
                min="1"
                value={form.readMinutes}
                onChange={(e) => setForm((f) => ({ ...f, readMinutes: e.target.value }))}
              />
            </Field>
            <div className="md:col-span-2">
              <label className="flex cursor-pointer items-center gap-3 text-sm text-muted-foreground">
                <Switch checked={form.isPublished} onCheckedChange={(v) => setForm((f) => ({ ...f, isPublished: v }))} />
                Published
              </label>
            </div>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <OutlineBtn onClick={() => setDlgOpen(false)}>{t('admin.cancel')}</OutlineBtn>
            <GoldButton onClick={save} className="px-6 py-3 text-[11px]">
              {t('admin.save')}
            </GoldButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete open={deleteId !== null} onOpenChange={(v) => !v && setDeleteId(null)} onConfirm={remove} />
    </div>
  )
}

// ─────────────────────────────── Media library ───────────────────────────────

function MediaSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-media'],
    queryFn: () => apiFetch<MediaRow[]>('/api/admin/media'),
  })
  const [search, setSearch] = useState('')
  const [newUrl, setNewUrl] = useState('')
  const [deleteUrl, setDeleteUrl] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (data ?? []).filter(
      (m) => !q || (m.title ?? '').toLowerCase().includes(q) || m.url.toLowerCase().includes(q)
    )
  }, [data, search])

  async function addUrl() {
    if (!newUrl.trim()) return
    try {
      await apiFetch('/api/admin/media', { method: 'POST', body: JSON.stringify({ url: newUrl.trim() }) })
      toast.success('Media added')
      setNewUrl('')
      await qc.invalidateQueries({ queryKey: ['admin-media'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${url}`)
      toast.success(t('admin.copied'))
    } catch {
      toast.error(t('common.error'))
    }
  }

  async function remove() {
    if (!deleteUrl) return
    try {
      await apiFetch(`/api/admin/media?url=${encodeURIComponent(deleteUrl)}`, { method: 'DELETE' })
      toast.success('Media removed')
      setDeleteUrl(null)
      await qc.invalidateQueries({ queryKey: ['admin-media'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    }
  }

  return (
    <div className="space-y-6">
      <PageHead title={t('admin.media')} />

      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder={t('admin.searchPlaceholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-48"
        />
        <Input
          placeholder="https://image-url"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          className="w-56"
        />
        <OutlineBtn onClick={addUrl}>
          <Plus className="size-3.5" />
          Add URL
        </OutlineBtn>
        <UploadBtn
          onUploaded={() => {
            void qc.invalidateQueries({ queryKey: ['admin-media'] })
          }}
        />
      </div>

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : filtered.length === 0 ? (
        <div className="border border-border bg-card">
          <EmptyState title={t('admin.noData')} />
        </div>
      ) : (
        <div className="grid max-h-[70vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 lg:grid-cols-5">
          {filtered.map((m) => (
            <div key={m.id} className="border border-border bg-card">
              <div className="aspect-square overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.title || 'Media item'} className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 p-2">
                <p className="truncate text-xs text-muted-foreground">{m.title || m.url.split('/').pop()}</p>
                <div className="flex shrink-0 gap-1">
                  <IconBtn onClick={() => copyUrl(m.url)} title={t('admin.copyLink')}>
                    <Copy className="size-3.5" />
                  </IconBtn>
                  <IconBtn onClick={() => setDeleteUrl(m.url)} title={t('admin.delete')} danger>
                    <Trash2 className="size-3.5" />
                  </IconBtn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDelete open={deleteUrl !== null} onOpenChange={(v) => !v && setDeleteUrl(null)} onConfirm={remove} />
    </div>
  )
}

// ─────────────────────────────── Website settings ───────────────────────────────

function SettingsSection() {
  const t = useT()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => apiFetch<Record<string, string>>('/api/admin/settings'),
  })
  const [form, setForm] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data) setForm({ ...data })
  }, [data])

  async function save() {
    setSaving(true)
    try {
      await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) })
      toast.success('Settings saved')
      await qc.invalidateQueries({ queryKey: ['admin-settings'] })
      await qc.invalidateQueries({ queryKey: ['settings'] })
    } catch (e) {
      toastErr(e, t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) return <PageLoader label={t('common.loading')} />

  return (
    <div className="space-y-6">
      <PageHead
        title={t('admin.settings')}
        action={
          <GoldButton onClick={save} disabled={saving} className="px-5 py-3 text-[11px]">
            {saving ? t('admin.saving') : t('admin.save')}
          </GoldButton>
        }
      />

      <div className="grid gap-4 border border-border bg-card p-5 md:grid-cols-2 md:p-6">
        {SETTINGS_KEYS.map((s) =>
          s.key === 'heroImage' ? (
            <Field key={s.key} label={s.label} className="md:col-span-2">
              <div className="flex flex-wrap gap-2">
                <Input
                  value={form[s.key] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [s.key]: e.target.value }))}
                  placeholder="https://…"
                  className="min-w-48 flex-1"
                />
                <UploadBtn onUploaded={(url) => setForm((f) => ({ ...f, heroImage: url }))} />
              </div>
              {form[s.key] && (
                <div className="mt-2 h-36 w-full max-w-md overflow-hidden border border-border/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form[s.key]} alt="Hero preview" className="h-full w-full object-cover" />
                </div>
              )}
            </Field>
          ) : (
            <Field key={s.key} label={s.label} className={s.textarea ? 'md:col-span-2' : ''}>
              {s.textarea ? (
                <Textarea
                  rows={3}
                  value={form[s.key] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [s.key]: e.target.value }))}
                />
              ) : (
                <Input
                  value={form[s.key] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [s.key]: e.target.value }))}
                />
              )}
            </Field>
          )
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────── AdminView (shell) ───────────────────────────────

export function AdminView() {
  const t = useT()
  const qc = useQueryClient()
  const { data: me, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch<MeResponse>('/api/auth/me'),
  })
  const [section, setSection] = useState<Section>('dashboard')

  const authed = !!me?.authenticated && me.session?.role === 'ADMIN'
  const session = me?.session ?? null

  async function doLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // session clearing must not block UI
    }
    await qc.invalidateQueries({ queryKey: ['me'] })
  }

  return (
    <div>
      <Toaster richColors position="top-right" />

      {isLoading ? (
        <div className="flex min-h-screen items-center justify-center bg-charcoal">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border border-gold/30 border-t-gold" />
            <span className="font-display text-sm tracking-[0.4em] text-ivory/70">ARCHORA</span>
          </div>
        </div>
      ) : !authed ? (
        <AdminLogin />
      ) : (
        <div className="flex min-h-screen bg-background">
          {/* Sidebar (desktop) */}
          <aside className="hidden w-60 shrink-0 flex-col bg-charcoal md:sticky md:top-0 md:flex md:h-screen">
            <div className="border-b border-ivory/10 px-6 py-6">
              <p className="font-display text-xl tracking-[0.35em] text-ivory">ARCHORA</p>
              <p className="mt-1.5 text-[10px] uppercase tracking-[0.3em] text-gold-soft/80">{t('admin.overview')}</p>
            </div>
            <nav className="flex-1 overflow-y-auto py-3" aria-label="Admin sections">
              {NAV.map((s) => {
                const Icon = s.icon
                const isActive = section === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSection(s.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 border-l-2 px-6 py-3 text-left text-[13px] tracking-wide transition-colors',
                      isActive
                        ? 'border-gold bg-charcoal-soft/70 text-gold-soft'
                        : 'border-transparent text-ivory/60 hover:bg-charcoal-soft/40 hover:text-ivory'
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    {t(s.key)}
                  </button>
                )
              })}
            </nav>
            <div className="border-t border-ivory/10 px-6 py-4">
              <p className="truncate text-sm text-ivory">{session?.name}</p>
              <p className="truncate text-xs text-ivory/50">{session?.email}</p>
              <button
                type="button"
                onClick={doLogout}
                className="mt-3 flex cursor-pointer items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory/60 transition-colors hover:text-gold-soft"
              >
                <LogOut className="size-3.5" />
                {t('admin.logout')}
              </button>
            </div>
          </aside>

          {/* Main */}
          <main className="min-w-0 flex-1">
            {/* Mobile nav */}
            <div className="bg-charcoal md:hidden">
              <div className="flex items-center justify-between px-4 pb-2 pt-4">
                <p className="font-display text-lg tracking-[0.3em] text-ivory">ARCHORA</p>
                <button
                  type="button"
                  onClick={doLogout}
                  className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory/60"
                >
                  <LogOut className="size-3.5" />
                  {t('admin.logout')}
                </button>
              </div>
              <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 scroll-hidden">
                {NAV.map((s) => {
                  const Icon = s.icon
                  const isActive = section === s.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSection(s.id)}
                      className={cn(
                        'flex min-h-11 shrink-0 cursor-pointer items-center gap-2 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors',
                        isActive ? 'bg-gold text-charcoal' : 'bg-charcoal-soft text-ivory/60'
                      )}
                    >
                      <Icon className="size-3.5" />
                      {t(s.key)}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mx-auto max-w-6xl p-4 md:p-10">
              {section === 'dashboard' && <DashboardSection />}
              {section === 'projects' && <ProjectsSection />}
              {section === 'consultations' && <ConsultationsSection />}
              {section === 'quotations' && <QuotationsSection />}
              {section === 'clients' && <ClientsSection />}
              {section === 'services' && <ServicesSection />}
              {section === 'team' && <TeamSection />}
              {section === 'testimonials' && <TestimonialsSection />}
              {section === 'journal' && <JournalSection />}
              {section === 'media' && <MediaSection />}
              {section === 'settings' && <SettingsSection />}
            </div>
          </main>
        </div>
      )}
    </div>
  )
}
