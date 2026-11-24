'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Loader2, Plus, Upload, type LucideIcon } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Lang } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { apiFetch, Counter, EmptyState } from '@/components/app/primitives'
import { Label } from '@/components/ui/label'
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
import type { BlogPostDTO, ProjectDTO } from '@/lib/types'

// ─────────────────────────────── Types ───────────────────────────────

export type Section =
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

export interface MeResponse {
  authenticated: boolean
  session: { id: string; role: string; email: string; name: string } | null
}

export type AdminProject = ProjectDTO & { createdAt?: string }

export interface ServiceRow {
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

export interface TeamRow {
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

export interface TestimonialRow {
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

export interface JournalRow extends BlogPostDTO {
  isPublished?: boolean
}

export interface AdminClientRow {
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

export interface ClientProjectRow {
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

export interface MediaRow {
  id: string
  url: string
  title?: string | null
  folder?: string
  source?: string
  createdAt?: string
}

// Forms

export interface SpecRow { label: string; value: string }
export interface ImageRow { url: string; caption: string; type: string }
export interface FeatureRow { title: string; desc: string }
export interface QuoteItemRow { description: string; detail: string; quantity: string; unit: string; unitPrice: string }
export interface CpMilestoneRow { title: string; dueDate: string; status: string }

export interface ProjectForm {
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

export interface QuoteForm {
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

export interface CpForm {
  clientId: string
  projectId: string
  progress: string
  startedAt: string
  dueDate: string
  milestones: CpMilestoneRow[]
}

// ─────────────────────────────── Constants ───────────────────────────────

export const IMAGE_TYPES = ['GALLERY', 'RENDER', 'BEFORE', 'AFTER', 'CONSTRUCTION']
export const MILESTONE_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED']
export const NONE = '__none__'

export const DARK_FIELD = 'h-11 border-ivory/20 bg-charcoal-soft/60 text-ivory placeholder:text-ivory/40'

export const SETTINGS_KEYS: { key: string; label: string; textarea?: boolean }[] = [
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

export const QUOTE_BAR: Record<string, string> = {
  DRAFT: 'bg-charcoal/25 dark:bg-ivory/15',
  SENT: 'bg-gold',
  VIEWED: 'bg-gold-deep dark:bg-gold-soft',
  ACCEPTED: 'bg-emerald-700 dark:bg-emerald-400/80',
  DECLINED: 'bg-destructive/80',
  EXPIRED: 'bg-charcoal/15 dark:bg-ivory/10',
}

// ─────────────────────────────── Helpers ───────────────────────────────

export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function toInputDate(v?: string | null): string {
  if (!v) return ''
  const d = new Date(v)
  if (isNaN(d.getTime())) return v.slice(0, 10)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function toInputDateTime(v?: string | null): string {
  if (!v) return ''
  const d = new Date(v)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function fmtDate(v: string | null | undefined, lang: Lang): string {
  if (!v) return '—'
  const d = new Date(v)
  if (isNaN(d.getTime())) return v
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function timeAgo(iso: string): string {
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

export function prettyAction(a: string): string {
  const s = a.toLowerCase().replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function fmtMoney(n: number): string {
  return `$${Math.round(n).toLocaleString()}`
}

export function toastErr(e: unknown, fallback: string) {
  toast.error(e instanceof Error ? e.message : fallback)
}

// ─────────────────────────────── Shared sub-components ───────────────────────────────

export function Field({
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

export function IconBtn({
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

export function OutlineBtn({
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

export function UploadBtn({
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

export function RowEditor<T>({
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

export function ConfirmDelete({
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

export function InfoItem({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-0.5 break-words text-sm text-foreground">{value || '—'}</p>
    </div>
  )
}

export function StatCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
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

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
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

export function ListShell({ children, empty, emptyTitle }: { children: ReactNode; empty?: boolean; emptyTitle?: string }) {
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
