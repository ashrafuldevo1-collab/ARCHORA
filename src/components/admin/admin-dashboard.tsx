'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import {
  Briefcase,
  CalendarClock,
  FileText,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Newspaper,
  Settings,
  UserRound,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { apiFetch, ArrowLink, GoldButton } from '@/components/app/primitives'
import { Input } from '@/components/ui/input'
import { DARK_FIELD, Field } from '@/components/admin/admin-ui'
import type { MeResponse, Section } from '@/components/admin/admin-ui'
import { DashboardSection } from '@/components/admin/sections/dashboard'
import { ProjectsSection } from '@/components/admin/sections/projects'
import { ConsultationsSection } from '@/components/admin/sections/consultations'
import { QuotationsSection } from '@/components/admin/sections/quotations'
import { ClientsSection } from '@/components/admin/sections/clients'
import { ServicesSection } from '@/components/admin/sections/services'
import { TeamSection } from '@/components/admin/sections/team'
import { TestimonialsSection } from '@/components/admin/sections/testimonials'
import { JournalSection } from '@/components/admin/sections/journal'
import { MediaSection } from '@/components/admin/sections/media'
import { SettingsSection } from '@/components/admin/sections/settings'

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
