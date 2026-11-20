'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast, Toaster } from 'sonner'
import {
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Flag,
  FolderKanban,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  MapPin,
  Moon,
  ShieldCheck,
  Sun,
  UserRound,
} from 'lucide-react'

import { useApp, type Lang } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { IMG } from '@/lib/images'
import {
  apiFetch,
  Reveal,
  Eyebrow,
  ArrowLink,
  GoldButton,
  Counter,
  Lightbox,
  StatusPill,
  PageLoader,
  EmptyState,
  type LightboxImage,
} from '@/components/app/primitives'
import type { ClientOverviewDTO, ConsultationDTO } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

// ─────────────────── Local types & helpers ───────────────────

interface MeResponse {
  authenticated: boolean
  session: { id: string; role: string; email: string; name: string } | null
}

type ClientProject = ClientOverviewDTO['clientProjects'][number]
type NotificationItem = ClientOverviewDTO['notifications'][number]

function pickText(lang: Lang, en?: string | null, bn?: string | null): string {
  return lang === 'bn' && bn ? bn : (en ?? '')
}

function fmtDate(value: string | null | undefined, lang: Lang): string {
  if (!value) return '—'
  return new Date(value).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function timeAgo(value: string, lang: Lang): string {
  const mins = Math.floor((Date.now() - new Date(value).getTime()) / 60000)
  if (mins < 1) return lang === 'bn' ? 'এইমাত্র' : 'Just now'
  if (mins < 60) return lang === 'bn' ? `${mins} মিনিট আগে` : `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return lang === 'bn' ? `${hrs} ঘণ্টা আগে` : `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return lang === 'bn' ? `${days} দিন আগে` : `${days}d ago`
  const months = Math.floor(days / 30)
  return lang === 'bn' ? `${months} মাস আগে` : `${months}mo ago`
}

// ─────────────────── Login (session-check skeleton + form) ───────────────────

function LoginSkeleton() {
  return (
    <div className="grid min-h-screen flex-1 md:grid-cols-2">
      <div className="hidden md:block">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
      <div className="flex items-center justify-center bg-background px-5 py-16">
        <div className="grid w-full max-w-md gap-5">
          <Skeleton className="h-3 w-28 rounded-sm" />
          <Skeleton className="h-10 w-72 rounded-sm" />
          <div className="mt-4 grid gap-3">
            <Skeleton className="h-3 w-20 rounded-sm" />
            <Skeleton className="h-12 w-full rounded-sm" />
          </div>
          <div className="grid gap-3">
            <Skeleton className="h-3 w-24 rounded-sm" />
            <Skeleton className="h-12 w-full rounded-sm" />
          </div>
          <Skeleton className="mt-4 h-14 w-full rounded-sm" />
        </div>
      </div>
    </div>
  )
}

function LoginScreen() {
  const t = useT()
  const { navigate } = useApp()
  const queryClient = useQueryClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loginMut = useMutation({
    mutationFn: (vars: { email: string; password: string }) =>
      apiFetch<{ user: { id: string; name: string; email: string } }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: vars.email, password: vars.password, role: 'CLIENT' }),
      }),
    onSuccess: async () => {
      setError(null)
      await queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['client-overview'] })
    },
    onError: (e: Error) => setError(e.message || t('auth.invalid')),
  })

  return (
    <div className="grid min-h-screen flex-1 md:grid-cols-2">
      {/* Editorial image panel */}
      <div className="relative hidden overflow-hidden md:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={IMG.penthouse}
          alt="ARCHORA penthouse interior with panoramic city views"
          loading="lazy"
          className="kenburns absolute inset-0 h-full w-full cursor-pointer object-cover"
        />
        <div className="absolute inset-0 bg-charcoal/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-charcoal/10" />
        <div className="absolute right-10 top-10 h-px w-24 bg-gold/50" aria-hidden />
        <div className="absolute bottom-0 left-0 p-10 lg:p-14">
          <p className="eyebrow text-gold-soft">{t('nav.clientPortal')}</p>
          <p className="mt-4 font-display text-3xl tracking-[0.25em] text-ivory lg:text-4xl">ARCHORA</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ivory/60">{t('brand.tagline')}</p>
        </div>
      </div>

      {/* Sign-in form */}
      <div className="flex items-center justify-center bg-background px-5 py-16">
        <div className="w-full max-w-md">
          <Eyebrow>ARCHORA</Eyebrow>
          <h1 className="mt-4 font-display text-3xl font-light tracking-tight md:text-4xl">
            {t('auth.clientLogin')}
          </h1>
          <div className="mb-8 mt-6 h-px w-16 bg-gold" aria-hidden />
          <form
            className="grid gap-5"
            onSubmit={(e) => {
              e.preventDefault()
              setError(null)
              loginMut.mutate({ email, password })
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="portal-email" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
                {t('auth.email')}
              </Label>
              <Input
                id="portal-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 rounded-sm border-border bg-transparent"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="portal-password" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
                {t('auth.password')}
              </Label>
              <Input
                id="portal-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-sm border-border bg-transparent"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <GoldButton type="submit" disabled={loginMut.isPending} className="mt-2 w-full">
              {loginMut.isPending ? t('auth.signingIn') : t('auth.signIn')}
            </GoldButton>
          </form>
          <p className="mt-4 text-xs text-muted-foreground">{t('auth.clientHint')}</p>
          <div className="mt-10 border-t border-border pt-6">
            <ArrowLink onClick={() => navigate({ name: 'home' })}>{t('auth.backToSite')}</ArrowLink>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─────────────────── Top bar ───────────────────

function PortalTopBar(props: {
  name: string
  notifications: NotificationItem[]
  unread: number
  marking: boolean
  signingOut: boolean
  onMarkAllRead: () => void
  onSignOut: () => void
}) {
  const t = useT()
  const { lang, setLang, theme, setTheme } = useApp()
  const initial = (props.name || 'A').trim().charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="font-display text-lg tracking-[0.3em] text-foreground">ARCHORA</span>
          <span className="eyebrow hidden text-gold-deep dark:text-gold-soft sm:block">
            {t('nav.clientPortal')}
          </span>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {/* Language */}
          <Select value={lang} onValueChange={(v) => setLang(v === 'bn' ? 'bn' : 'en')}>
            <SelectTrigger
              aria-label="Language"
              className="h-10 w-[64px] rounded-sm border-border bg-transparent px-2.5 text-xs uppercase tracking-[0.15em]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-sm border-border">
              <SelectItem value="en" className="rounded-sm text-xs">
                EN
              </SelectItem>
              <SelectItem value="bn" className="rounded-sm text-xs">
                BN
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Theme */}
          <div className="hidden items-center gap-2 sm:flex">
            <Sun size={14} className="text-muted-foreground" aria-hidden />
            <Switch
              checked={theme === 'dark'}
              onCheckedChange={(v) => setTheme(v ? 'dark' : 'light')}
              aria-label="Toggle dark mode"
              className="cursor-pointer"
            />
            <Moon size={14} className="text-muted-foreground" aria-hidden />
          </div>

          {/* Notifications */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                aria-label={t('client.notifications')}
                className="relative flex h-11 w-11 cursor-pointer items-center justify-center border border-border bg-transparent transition-colors hover:border-gold/50 hover:bg-gold/10"
              >
                <Bell size={18} className="text-foreground/80" />
                {props.unread > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal">
                    {props.unread > 9 ? '9+' : props.unread}
                  </span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[320px] rounded-sm border-border p-0 sm:w-96">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="eyebrow text-gold-deep dark:text-gold-soft">{t('client.notifications')}</p>
                <button
                  onClick={props.onMarkAllRead}
                  disabled={props.marking || props.unread === 0}
                  className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-deep transition-opacity hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-gold-soft"
                >
                  {t('client.markAllRead')}
                </button>
              </div>
              {props.notifications.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-muted-foreground">{t('admin.noData')}</p>
              ) : (
                <ScrollArea className="h-80">
                  <div className="divide-y divide-border">
                    {props.notifications.map((n) => (
                      <div key={n.id} className={cn('px-4 py-3', !n.read && 'bg-gold/10')}>
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-semibold leading-snug">{n.title}</p>
                          <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                            {timeAgo(n.createdAt, lang)}
                          </span>
                        </div>
                        {n.body && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </PopoverContent>
          </Popover>

          {/* Identity */}
          <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-gold/15 text-sm font-semibold text-gold-deep dark:text-gold-soft md:flex">
            {initial}
          </span>
          <span className="hidden max-w-[140px] truncate text-sm font-medium md:block">{props.name}</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/15 text-sm font-semibold text-gold-deep dark:text-gold-soft md:hidden">
            {initial}
          </span>

          {/* Sign out */}
          <button
            onClick={props.onSignOut}
            disabled={props.signingOut}
            aria-label={t('admin.logout')}
            className="flex h-11 w-11 cursor-pointer items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}

// ─────────────────── Overview tab ───────────────────

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate text-sm">{value || '—'}</p>
    </div>
  )
}

function OverviewTab(props: {
  data: ClientOverviewDTO
  marking: boolean
  onMarkAllRead: () => void
}) {
  const t = useT()
  const { lang } = useApp()
  const pick = (en?: string | null, bn?: string | null) => pickText(lang, en, bn)
  const [openConsult, setOpenConsult] = useState<ConsultationDTO | null>(null)

  const unread = props.data.notifications.filter((n) => !n.read).length
  const activeProjects = props.data.clientProjects.filter((cp) => cp.project.status !== 'COMPLETED').length
  const openQuotes = props.data.quotations.filter((q) => q.status === 'SENT' || q.status === 'VIEWED').length

  const stats = [
    { icon: FolderKanban, value: activeProjects, label: t('admin.activeProjects') },
    { icon: FileText, value: openQuotes, label: t('client.quotations') },
    { icon: Bell, value: unread, label: t('client.notifications') },
    { icon: CalendarDays, value: props.data.consultations.length, label: t('admin.consultations') },
  ]

  return (
    <div className="grid gap-10">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.06} className="h-full">
            <div className="h-full border border-border bg-card p-5">
              <span className="flex h-10 w-10 items-center justify-center bg-gold/15 text-gold-deep dark:text-gold-soft">
                <s.icon size={18} aria-hidden />
              </span>
              <p className="mt-4 font-display text-3xl font-light md:text-4xl">{s.value}</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {s.label}
              </p>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Notifications preview */}
      <section>
        <div className="flex items-center justify-between border-b border-gold/30 pb-3">
          <Eyebrow>{t('client.notifications')}</Eyebrow>
          <button
            onClick={props.onMarkAllRead}
            disabled={props.marking || unread === 0}
            className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-deep transition-opacity hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-gold-soft"
          >
            {t('client.markAllRead')}
          </button>
        </div>
        {props.data.notifications.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">{t('admin.noData')}</p>
        ) : (
          <div className="max-h-96 divide-y divide-border overflow-y-auto">
            {props.data.notifications.slice(0, 5).map((n) => (
              <div key={n.id} className={cn('px-3 py-3', !n.read && 'bg-gold/10')}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {timeAgo(n.createdAt, lang)}
                  </span>
                </div>
                {n.body && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{n.body}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Consultation history */}
      <section>
        <div className="border-b border-gold/30 pb-3">
          <Eyebrow>{t('client.consultHistory')}</Eyebrow>
        </div>
        {props.data.consultations.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">{t('admin.noData')}</p>
        ) : (
          <div className="max-h-96 divide-y divide-border overflow-y-auto">
            {props.data.consultations.map((c) => (
              <button
                key={c.id}
                onClick={() => setOpenConsult(c)}
                className="grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-gold/5"
              >
                <span className="font-mono text-xs text-gold-deep dark:text-gold-soft">{c.ref}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm">{c.projectType}</span>
                  <span className="block text-[11px] text-muted-foreground">{fmtDate(c.createdAt, lang)}</span>
                </span>
                <StatusPill status={c.status} />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Progress snapshot */}
      <section>
        <div className="border-b border-gold/30 pb-3">
          <Eyebrow>{t('client.updates')}</Eyebrow>
        </div>
        {props.data.clientProjects.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">{t('admin.noData')}</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {props.data.clientProjects.map((cp) => {
              const next = cp.milestones.find((m) => m.status !== 'COMPLETED')
              return (
                <div key={cp.id} className="flex gap-4 border border-border bg-card p-4">
                  <div className="img-zoom-wrap h-20 w-20 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cp.project.coverImage}
                      alt={pick(cp.project.title, cp.project.titleBn)}
                      loading="lazy"
                      className="h-full w-full cursor-pointer object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg">{pick(cp.project.title, cp.project.titleBn)}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <Progress value={cp.progress} className="h-1.5 rounded-full [&>div]:bg-gold" />
                      <span className="font-mono text-xs text-gold-deep dark:text-gold-soft">{cp.progress}%</span>
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Flag size={12} className="text-gold-deep dark:text-gold-soft" aria-hidden />
                      {next ? pick(next.title, next.titleBn) : t('status.COMPLETED')}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Consultation detail dialog */}
      <Dialog open={openConsult !== null} onOpenChange={(o) => { if (!o) setOpenConsult(null) }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-sm border-border">
          {openConsult && (
            <>
              <DialogHeader>
                <DialogDescription className="sr-only">
                  {openConsult.projectType} — {fmtDate(openConsult.createdAt, lang)}
                </DialogDescription>
                <DialogTitle className="font-display text-2xl font-light">{openConsult.projectType}</DialogTitle>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-gold-deep dark:text-gold-soft">{openConsult.ref}</span>
                  <StatusPill status={openConsult.status} />
                </div>
              </DialogHeader>
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  <DetailRow label={t('consult.fullName')} value={openConsult.name} />
                  <DetailRow label={t('consult.phone')} value={openConsult.phone} />
                  <DetailRow label={t('consult.email')} value={openConsult.email} />
                  <DetailRow label={t('consult.propertyType')} value={openConsult.propertyType} />
                  <DetailRow label={t('consult.size')} value={openConsult.size} />
                  <DetailRow label={t('consult.location')} value={openConsult.location} />
                  <DetailRow label={t('consult.budget')} value={openConsult.budget} />
                  <DetailRow label={t('consult.preferredDate')} value={fmtDate(openConsult.preferredDate, lang)} />
                </div>
                {openConsult.message && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      {t('consult.message')}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-foreground/80">{openConsult.message}</p>
                  </div>
                )}
                {openConsult.appointment && (
                  <>
                    <Separator />
                    <div className="flex items-center gap-3 text-sm">
                      <CalendarDays size={15} className="text-gold-deep dark:text-gold-soft" aria-hidden />
                      <span className="font-medium">{fmtDate(openConsult.appointment.scheduledAt, lang)}</span>
                      <span className="text-xs uppercase tracking-wider text-muted-foreground">
                        {openConsult.appointment.mode}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─────────────────── My Projects tab ───────────────────

function ProjectDossier({ cp, onOpenImage }: { cp: ClientProject; onOpenImage: (imageId: string) => void }) {
  const t = useT()
  const { lang } = useApp()
  const pick = (en?: string | null, bn?: string | null) => pickText(lang, en, bn)
  const galleryImages = (cp.project.images ?? []).filter((i) => i.type === 'GALLERY')

  return (
    <article className="border border-border bg-card">
      {/* Banner */}
      <div className="img-zoom-wrap relative aspect-[21/9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cp.project.coverImage}
          alt={pick(cp.project.title, cp.project.titleBn)}
          loading="lazy"
          className="absolute inset-0 h-full w-full cursor-pointer object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent" />
        <div className="absolute bottom-0 left-0 p-5 md:p-8">
          <p className="eyebrow text-gold-soft">
            {pick(cp.project.category?.name, cp.project.category?.nameBn) || t('nav.portfolio')}
          </p>
          <h3 className="mt-2 font-display text-2xl font-light text-ivory md:text-4xl">
            {pick(cp.project.title, cp.project.titleBn)}
          </h3>
          {cp.project.location && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-ivory/70">
              <MapPin size={14} className="text-gold-soft" aria-hidden />
              {cp.project.location}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-10 p-5 md:p-8">
        {/* Progress */}
        <section>
          <div className="flex items-end justify-between border-b border-gold/30 pb-3">
            <Eyebrow>{t('client.progress')}</Eyebrow>
            <span className="font-display text-4xl font-light text-gold-deep dark:text-gold-soft">
              <Counter value={cp.progress} suffix="%" />
            </span>
          </div>
          <Progress value={cp.progress} className="mt-5 h-1.5 rounded-full [&>div]:bg-gold" />
          <div className="mt-5 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={13} className="text-gold-deep dark:text-gold-soft" aria-hidden />
              {fmtDate(cp.startedAt, lang)}
            </span>
            <span className="h-px flex-1 bg-gold/40" aria-hidden />
            <span className="flex items-center gap-1.5">
              <Flag size={13} className="text-gold-deep dark:text-gold-soft" aria-hidden />
              {fmtDate(cp.dueDate, lang)}
            </span>
          </div>
        </section>

        {/* Milestones */}
        <section>
          <div className="border-b border-gold/30 pb-3">
            <Eyebrow>{t('client.milestones')}</Eyebrow>
          </div>
          {cp.milestones.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">{t('admin.noData')}</p>
          ) : (
            <ol className="ml-2 mt-6 space-y-7 border-l border-gold/40">
              {cp.milestones.map((m) => (
                <li key={m.id} className="relative pl-8">
                  {m.status === 'COMPLETED' ? (
                    <span className="absolute -left-[7px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gold text-charcoal">
                      <Check size={10} strokeWidth={3} aria-hidden />
                    </span>
                  ) : m.status === 'IN_PROGRESS' ? (
                    <span className="absolute -left-[7px] top-0.5 flex h-3.5 w-3.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-60" aria-hidden />
                      <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-gold ring-4 ring-gold/20" aria-hidden />
                    </span>
                  ) : (
                    <span className="absolute -left-[7px] top-0.5 h-3.5 w-3.5 rounded-full border border-gold/60 bg-background" aria-hidden />
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{pick(m.title, m.titleBn)}</p>
                    <StatusPill status={m.status} />
                  </div>
                  {m.description && (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{m.description}</p>
                  )}
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <CalendarDays size={11} aria-hidden />
                    {m.completedAt
                      ? `${lang === 'bn' ? 'সম্পন্ন' : 'Completed'} · ${fmtDate(m.completedAt, lang)}`
                      : `${lang === 'bn' ? 'নির্ধারিত' : 'Due'} · ${fmtDate(m.dueDate, lang)}`}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Documents quick list */}
        <section>
          <div className="border-b border-gold/30 pb-3">
            <Eyebrow>{t('client.documents')}</Eyebrow>
          </div>
          {cp.documents.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">{t('admin.noData')}</p>
          ) : (
            <div className="mt-2 max-h-48 divide-y divide-border overflow-y-auto">
              {cp.documents.map((d) => (
                <a
                  key={d.id}
                  href={d.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors hover:bg-gold/5"
                >
                  <FileText size={16} className="shrink-0 text-gold-deep dark:text-gold-soft" aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-sm">{d.name}</span>
                  <Badge variant="outline" className="rounded-sm text-[10px] uppercase tracking-wider text-muted-foreground">
                    {d.type}
                  </Badge>
                  <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-gold-deep dark:text-gold-soft">
                    <Download size={12} aria-hidden />
                    <span className="hidden sm:inline">{t('client.download')}</span>
                  </span>
                </a>
              ))}
            </div>
          )}
        </section>

        {/* Gallery */}
        <section>
          <div className="border-b border-gold/30 pb-3">
            <Eyebrow>{t('client.gallery')}</Eyebrow>
          </div>
          {galleryImages.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">{t('admin.noData')}</p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {galleryImages.slice(0, 6).map((img) => (
                <button
                  key={img.id}
                  onClick={() => onOpenImage(img.id)}
                  aria-label={pick(img.caption, img.captionBn) || pick(cp.project.title, cp.project.titleBn)}
                  className="img-zoom-wrap aspect-[4/3] cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={pick(img.caption, img.captionBn) || pick(cp.project.title, cp.project.titleBn)}
                    loading="lazy"
                    className="h-full w-full cursor-pointer object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </article>
  )
}

function ProjectsTab({ projects }: { projects: ClientProject[] }) {
  const t = useT()
  const { lang, navigate } = useApp()
  const [lightbox, setLightbox] = useState<{ projectId: string; index: number } | null>(null)

  const openImage = (projectId: string, imageId: string) => {
    const cp = projects.find((p) => p.id === projectId)
    if (!cp) return
    const idx = (cp.project.images ?? []).findIndex((i) => i.id === imageId)
    if (idx >= 0) setLightbox({ projectId, index: idx })
  }

  const activeProject = lightbox ? projects.find((p) => p.id === lightbox.projectId) : undefined
  const lbImages: LightboxImage[] = activeProject
    ? (activeProject.project.images ?? []).map((i) => ({
        url: i.url,
        caption: pickText(lang, i.caption, i.captionBn),
      }))
    : []

  if (projects.length === 0) {
    return (
      <div className="border border-border bg-card">
        <EmptyState icon={<FolderKanban size={40} aria-hidden />} title={t('client.noProjects')} />
        <div className="flex justify-center pb-16">
          <GoldButton onClick={() => navigate({ name: 'consultation' })}>{t('client.requestConsultation')}</GoldButton>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-8">
      {projects.map((cp, i) => (
        <Reveal key={cp.id} delay={i * 0.05}>
          <ProjectDossier cp={cp} onOpenImage={(imageId) => openImage(cp.id, imageId)} />
        </Reveal>
      ))}

      <Lightbox
        images={lbImages}
        index={lightbox?.index ?? 0}
        open={lightbox !== null}
        onClose={() => setLightbox(null)}
      />
    </div>
  )
}

// ─────────────────── Quotations tab ───────────────────

function QuotationsTab({ quotations }: { quotations: ClientOverviewDTO['quotations'] }) {
  const t = useT()
  const { lang, navigate } = useApp()
  const queryClient = useQueryClient()

  const respond = useMutation({
    mutationFn: (vars: { token: string; response: 'ACCEPTED' | 'DECLINED' }) =>
      apiFetch<{ status: string; alreadyResponded?: boolean }>(`/api/quotations/${vars.token}`, {
        method: 'POST',
        body: JSON.stringify({ response: vars.response }),
      }),
    onSuccess: (res, vars) => {
      if (res.alreadyResponded) {
        toast.error(lang === 'bn' ? 'আপনি ইতিমধ্যে সাড়া দিয়েছেন।' : 'You have already responded to this proposal.')
      } else {
        toast.success(vars.response === 'ACCEPTED' ? t('quote.accepted') : t('quote.declined'))
      }
      queryClient.invalidateQueries({ queryKey: ['client-overview'] })
    },
    onError: (e: Error) => toast.error(e.message),
  })

  if (quotations.length === 0) {
    return <EmptyState icon={<FileText size={40} aria-hidden />} title={t('admin.noData')} />
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {quotations.map((q, i) => {
        const pending = q.status === 'SENT' || q.status === 'VIEWED'
        return (
          <Reveal key={q.id} delay={i * 0.05} className="h-full">
            <div className="flex h-full flex-col border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs tracking-wider text-muted-foreground">{q.quoteNumber}</span>
                <StatusPill status={q.status} />
              </div>
              <h3 className="mt-3 font-display text-xl font-light">{q.title}</h3>
              {q.project && <p className="mt-0.5 text-xs text-muted-foreground">{q.project.title}</p>}
              <p className="mt-4 font-display text-2xl font-light text-gold-deep dark:text-gold-soft md:text-3xl">
                {q.currency} {q.total.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
              </p>
              <Separator className="my-4" />
              <dl className="grid gap-1.5 text-xs text-muted-foreground">
                <div className="flex justify-between gap-4">
                  <dt>{t('quote.validUntil')}</dt>
                  <dd className="text-foreground/80">{fmtDate(q.validUntil, lang)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>{t('quote.date')}</dt>
                  <dd className="text-foreground/80">{fmtDate(q.sentAt, lang)}</dd>
                </div>
              </dl>
              {q.status === 'ACCEPTED' && (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-gold-deep dark:text-gold-soft">
                  <CheckCircle2 size={13} aria-hidden />
                  {t('quote.accepted')}
                </p>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                <GoldButton
                  className="px-5 py-2.5 text-[11px]"
                  onClick={() => navigate({ name: 'quotation', token: q.accessToken })}
                >
                  {t('client.viewQuotation')}
                </GoldButton>
                {pending && (
                  <>
                    <button
                      onClick={() => respond.mutate({ token: q.accessToken, response: 'ACCEPTED' })}
                      disabled={respond.isPending}
                      className="inline-flex cursor-pointer items-center bg-gold px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {t('client.accept')}
                    </button>
                    <button
                      onClick={() => respond.mutate({ token: q.accessToken, response: 'DECLINED' })}
                      disabled={respond.isPending}
                      className="inline-flex cursor-pointer items-center border border-border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {t('client.decline')}
                    </button>
                  </>
                )}
              </div>
            </div>
          </Reveal>
        )
      })}
    </div>
  )
}

// ─────────────────── Documents tab ───────────────────

function DocumentsTab({ projects }: { projects: ClientProject[] }) {
  const t = useT()
  const { lang } = useApp()
  const pick = (en?: string | null, bn?: string | null) => pickText(lang, en, bn)

  const docs = projects.flatMap((cp) =>
    cp.documents.map((d) => ({ ...d, projectName: pick(cp.project.title, cp.project.titleBn) }))
  )

  if (docs.length === 0) {
    return <EmptyState icon={<FolderOpen size={40} aria-hidden />} title={t('admin.noData')} />
  }

  return (
    <div className="border border-border bg-card">
      <div className="max-h-96 divide-y divide-border overflow-y-auto">
        {docs.map((d) => (
          <div key={d.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:flex-nowrap">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-gold/10 text-gold-deep dark:text-gold-soft">
              <FileText size={17} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{d.name}</span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {d.projectName} · {fmtDate(d.uploadedAt, lang)}
              </span>
            </span>
            <Badge variant="outline" className="rounded-sm text-[10px] uppercase tracking-wider text-muted-foreground">
              {d.type}
            </Badge>
            <a
              href={d.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors hover:border-gold/60 hover:bg-gold/10 hover:text-gold-deep dark:hover:text-gold-soft"
            >
              <Download size={12} aria-hidden />
              <span className="hidden sm:inline">{t('client.download')}</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─────────────────── Profile tab ───────────────────

function ProfileTab({ profile }: { profile: ClientOverviewDTO['profile'] }) {
  const t = useT()
  const { lang } = useApp()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({ name: '', phone: '', company: '', address: '' })
  // Derive state from props during render (guarded, no cascading effect)
  const [syncedProfileId, setSyncedProfileId] = useState<string | null>(null)
  if (profile.id !== syncedProfileId) {
    setSyncedProfileId(profile.id)
    setForm({
      name: profile.name ?? '',
      phone: profile.phone ?? '',
      company: profile.company ?? '',
      address: profile.address ?? '',
    })
  }

  const save = useMutation({
    mutationFn: (vars: { name: string; phone: string; company: string; address: string }) =>
      apiFetch<{ profile: unknown }>('/api/client/profile', {
        method: 'PUT',
        body: JSON.stringify(vars),
      }),
    onSuccess: () => {
      toast.success(t('client.saved'))
      queryClient.invalidateQueries({ queryKey: ['client-overview'] })
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  })

  const initial = (profile.name || 'A').trim().charAt(0).toUpperCase()

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* Identity card */}
      <div className="h-fit border border-border bg-card p-6">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold/15 font-display text-3xl text-gold-deep dark:text-gold-soft">
          {initial}
        </span>
        <p className="mt-4 font-display text-2xl font-light">{profile.name}</p>
        <p className="mt-1 break-all text-sm text-muted-foreground">{profile.email}</p>
        <Separator className="my-4" />
        {profile.company && <p className="text-xs text-muted-foreground">{profile.company}</p>}
        {profile.phone && <p className="mt-1 text-xs text-muted-foreground">{profile.phone}</p>}
      </div>

      {/* Edit form */}
      <form
        className="grid gap-5 border border-border bg-card p-6"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate(form)
        }}
      >
        <div className="border-b border-gold/30 pb-3">
          <Eyebrow>{t('client.profile')}</Eyebrow>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="pf-name" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              {lang === 'bn' ? 'নাম' : 'Name'}
            </Label>
            <Input id="pf-name" required className="h-11 rounded-sm border-border bg-transparent" {...field('name')} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pf-phone" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              {t('consult.phone')}
            </Label>
            <Input id="pf-phone" type="tel" className="h-11 rounded-sm border-border bg-transparent" {...field('phone')} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pf-company" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              {lang === 'bn' ? 'প্রতিষ্ঠান' : 'Company'}
            </Label>
            <Input id="pf-company" className="h-11 rounded-sm border-border bg-transparent" {...field('company')} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pf-email" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              {t('auth.email')}
            </Label>
            <Input
              id="pf-email"
              value={profile.email}
              readOnly
              disabled
              className="h-11 rounded-sm border-border bg-muted/40 text-muted-foreground"
            />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="pf-address" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            {lang === 'bn' ? 'ঠিকানা' : 'Address'}
          </Label>
          <Textarea
            id="pf-address"
            rows={3}
            className="resize-none rounded-sm border-border bg-transparent"
            {...field('address')}
          />
        </div>
        <div className="flex items-center justify-end gap-4 border-t border-border pt-5">
          <GoldButton type="submit" disabled={save.isPending}>
            {save.isPending ? t('admin.saving') : t('client.saveChanges')}
          </GoldButton>
        </div>
      </form>

      {/* Security note */}
      <div className="flex gap-3 border border-gold/30 bg-gold/5 p-4 md:p-5 lg:col-span-2">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-gold-deep dark:text-gold-soft" aria-hidden />
        <div>
          <p className="text-sm font-semibold">{lang === 'bn' ? 'নিরাপত্তা' : 'Security'}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {lang === 'bn'
              ? 'পাসওয়ার্ড পরিবর্তন স্টুডিও কর্তৃক পরিচালিত হয়। পাসওয়ার্ড আপডেট করতে আপনার প্রকল্প আর্কিটেক্টের সাথে যোগাযোগ করুন।'
              : 'Password changes are handled by the studio. To update your password, contact your project architect.'}
          </p>
        </div>
      </div>
    </div>
  )
}

// ─────────────────── Client portal (root) ───────────────────

export function ClientPortalView() {
  const t = useT()
  const { lang, theme } = useApp()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('overview')

  const meQuery = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch<MeResponse>('/api/auth/me'),
  })

  const isClient = meQuery.data?.authenticated === true && meQuery.data?.session?.role === 'CLIENT'

  const overview = useQuery({
    queryKey: ['client-overview'],
    queryFn: () => apiFetch<ClientOverviewDTO>('/api/client/overview'),
    enabled: isClient,
  })

  const markAllRead = useMutation({
    mutationFn: () => apiFetch<{ success: boolean }>('/api/client/notifications', { method: 'POST' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['client-overview'] }),
    onError: (e: Error) => toast.error(e.message),
  })

  const signOut = useMutation({
    mutationFn: () => apiFetch<{ success: boolean }>('/api/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['client-overview'] })
    },
    onError: (e: Error) => toast.error(e.message),
  })

  const notifications = overview.data?.notifications ?? []
  const sessionName = meQuery.data?.session?.name ?? ''

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Toaster position="bottom-right" theme={theme} />

      {meQuery.isLoading ? (
        <LoginSkeleton />
      ) : !isClient ? (
        <LoginScreen />
      ) : (
        <>
          <PortalTopBar
            name={overview.data?.profile.name || sessionName}
            notifications={notifications}
            unread={notifications.filter((n) => !n.read).length}
            marking={markAllRead.isPending}
            signingOut={signOut.isPending}
            onMarkAllRead={() => markAllRead.mutate()}
            onSignOut={() => signOut.mutate()}
          />

          <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 md:py-10">
            {overview.isLoading ? (
              <PageLoader label={t('common.loading')} />
            ) : overview.isError || !overview.data ? (
              <div className="flex flex-col items-center gap-5 py-24 text-center">
                <p className="text-sm text-destructive">{t('common.error')}</p>
                <button
                  onClick={() => overview.refetch()}
                  className="cursor-pointer border border-border px-6 py-3 text-xs uppercase tracking-[0.2em] transition-colors hover:border-gold/60 hover:bg-gold/10"
                >
                  {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}
                </button>
              </div>
            ) : (
              <div className="grid gap-8">
                {/* Greeting */}
                <Reveal>
                  <Eyebrow>{t('client.welcome')}</Eyebrow>
                  <h1 className="mt-3 font-display text-4xl font-light tracking-tight md:text-5xl">
                    {overview.data.profile.name}
                  </h1>
                  <div className="mt-6 h-px w-full bg-gold/30" aria-hidden />
                </Reveal>

                {/* Tabs (controlled for reliable switching) */}
                <Tabs value={tab} onValueChange={(v) => setTab(v)} className="gap-8">
                  <div className="-mx-5 overflow-x-auto px-5 pb-1">
                    <TabsList className="h-12 w-fit rounded-sm bg-muted/70 p-1">
                      <TabsTrigger
                        value="overview"
                        className="gap-2 rounded-sm px-3 text-[11px] font-semibold uppercase tracking-[0.15em] md:px-4"
                      >
                        <LayoutDashboard size={14} aria-hidden />
                        {t('client.overview')}
                      </TabsTrigger>
                      <TabsTrigger
                        value="projects"
                        className="gap-2 rounded-sm px-3 text-[11px] font-semibold uppercase tracking-[0.15em] md:px-4"
                      >
                        <FolderKanban size={14} aria-hidden />
                        {t('client.myProjects')}
                      </TabsTrigger>
                      <TabsTrigger
                        value="quotations"
                        className="gap-2 rounded-sm px-3 text-[11px] font-semibold uppercase tracking-[0.15em] md:px-4"
                      >
                        <FileText size={14} aria-hidden />
                        {t('client.quotations')}
                      </TabsTrigger>
                      <TabsTrigger
                        value="documents"
                        className="gap-2 rounded-sm px-3 text-[11px] font-semibold uppercase tracking-[0.15em] md:px-4"
                      >
                        <FolderOpen size={14} aria-hidden />
                        {t('client.documents')}
                      </TabsTrigger>
                      <TabsTrigger
                        value="profile"
                        className="gap-2 rounded-sm px-3 text-[11px] font-semibold uppercase tracking-[0.15em] md:px-4"
                      >
                        <UserRound size={14} aria-hidden />
                        {t('client.profile')}
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="overview">
                    <OverviewTab
                      data={overview.data}
                      marking={markAllRead.isPending}
                      onMarkAllRead={() => markAllRead.mutate()}
                    />
                  </TabsContent>
                  <TabsContent value="projects">
                    <ProjectsTab projects={overview.data.clientProjects} />
                  </TabsContent>
                  <TabsContent value="quotations">
                    <QuotationsTab quotations={overview.data.quotations} />
                  </TabsContent>
                  <TabsContent value="documents">
                    <DocumentsTab projects={overview.data.clientProjects} />
                  </TabsContent>
                  <TabsContent value="profile">
                    <ProfileTab profile={overview.data.profile} />
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </main>
        </>
      )}
    </div>
  )
}
