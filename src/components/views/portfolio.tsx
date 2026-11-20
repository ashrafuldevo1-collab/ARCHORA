'use client'

import { useMemo, useState, type ReactNode } from 'react'
import { Search, ArrowUpRight, Maximize2, Play, Share2 } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { IMG } from '@/lib/images'
import {
  Reveal, Eyebrow, ArrowLink, GoldButton, Lightbox, BeforeAfterSlider, StatusPill,
  PageLoader, EmptyState,
  type LightboxImage,
} from '@/components/app/primitives'
import { useProjects, useProject, useTestimonials, useBlog, useArticle } from '@/lib/hooks'
import type { ProjectDTO } from '@/lib/types'

// ─────────────────── Internal helpers ───────────────────

function useLocale() {
  const lang = useApp((s) => s.lang)
  const pick = (en?: string | null, bn?: string | null) =>
    lang === 'bn' && bn ? bn : (en ?? '')
  return { lang, pick }
}

const pad2 = (n: number) => String(n).padStart(2, '0')

function formatDate(iso: string, lang: 'en' | 'bn') {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Shared inner-page hero: kenburns image, gradient scrim, bottom-left title block.
function PageHero({
  image,
  eyebrow,
  title,
  desc,
}: {
  image: string
  eyebrow: string
  title: string
  desc?: string
}) {
  return (
    <section className="relative h-[52vh] min-h-[380px] flex items-end overflow-hidden bg-charcoal">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={title}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover kenburns"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/30" />
      <div className="relative w-full max-w-[1440px] mx-auto px-5 md:px-10 pt-28 pb-14 md:pb-20">
        <Reveal>
          <p className="eyebrow text-gold-soft">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl md:text-6xl font-light leading-[1.05] tracking-tight text-ivory">
            {title}
          </h1>
          {desc && (
            <p className="mt-4 max-w-2xl text-sm md:text-base leading-relaxed text-ivory/75">
              {desc}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 cursor-pointer',
        active
          ? 'bg-charcoal text-ivory dark:bg-gold dark:text-charcoal'
          : 'border border-border text-muted-foreground hover:border-gold'
      )}
    >
      {children}
    </button>
  )
}

// Shared consultation CTA band (dark, editorial).
function ConsultCta() {
  const t = useT()
  const navigate = useApp((s) => s.navigate)
  return (
    <section className="bg-charcoal text-ivory">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32 text-center">
        <Reveal>
          <p className="eyebrow text-gold-soft">{t('nav.consultation')}</p>
          <h2 className="mt-5 font-display text-4xl md:text-6xl font-light leading-[1.08] tracking-tight">
            {t('home.cta.title')}
          </h2>
          <p className="mt-5 max-w-xl mx-auto text-sm md:text-base leading-relaxed text-ivory/70">
            {t('home.cta.desc')}
          </p>
          <GoldButton className="mt-10" onClick={() => navigate({ name: 'consultation' })}>
            {t('home.cta.button')}
          </GoldButton>
        </Reveal>
      </div>
    </section>
  )
}

// ─────────────────── 1. PortfolioView ───────────────────

export function PortfolioView() {
  const t = useT()
  const { pick } = useLocale()
  const navigate = useApp((s) => s.navigate)
  const { data, isLoading } = useProjects({ limit: 100 })

  const projects = useMemo(() => data ?? [], [data])
  const [cat, setCat] = useState<string | null>(null)
  const [q, setQ] = useState('')

  const categories = useMemo(() => {
    const seen: Record<string, { slug: string; name: string; nameBn?: string | null }> = {}
    for (const p of projects) if (p.category) seen[p.category.slug] = p.category
    return Object.values(seen)
  }, [projects])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    return projects.filter((p) => {
      if (cat && p.category?.slug !== cat) return false
      if (!query) return true
      return [p.title, p.titleBn, p.location].some((v) =>
        v?.toLowerCase().includes(query)
      )
    })
  }, [projects, cat, q])

  return (
    <>
      <PageHero
        image={IMG.archDetail}
        eyebrow={t('home.featured.eyebrow')}
        title={t('portfolio.title')}
        desc={t('portfolio.desc')}
      />

      {/* Sticky filter + search controls */}
      <div className="sticky top-16 md:top-20 z-30 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Chip active={cat === null} onClick={() => setCat(null)}>
              {t('portfolio.all')}
            </Chip>
            {categories.map((c) => (
              <Chip key={c.slug} active={cat === c.slug} onClick={() => setCat(c.slug)}>
                {pick(c.name, c.nameBn)}
              </Chip>
            ))}
          </div>
          <div className="relative w-full md:w-80 shrink-0">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('portfolio.search')}
              aria-label={t('portfolio.search')}
              className="w-full border border-border bg-transparent pl-10 pr-4 py-2.5 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:border-gold transition-colors"
            />
          </div>
        </div>
      </div>

      <section className="max-w-[1440px] mx-auto px-5 md:px-10 pt-10 pb-24 md:pb-32">
        <p className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
          {filtered.length} {t('portfolio.results')}
        </p>

        {isLoading ? (
          <PageLoader label={t('common.loading')} />
        ) : filtered.length === 0 ? (
          <EmptyState title={t('portfolio.empty')} />
        ) : (
          <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6 grid-flow-row-dense">
            {filtered.map((p, i) => (
              <Reveal
                key={p.id}
                delay={(i % 3) * 0.05}
                className={cn(i % 5 === 4 && 'md:col-span-2')}
              >
                <article className="group">
                  <button
                    onClick={() => navigate({ name: 'project', slug: p.slug })}
                    className="block w-full text-left cursor-pointer"
                  >
                    <div
                      className={cn(
                        'relative img-zoom-wrap aspect-[4/3]',
                        i % 5 === 4 && 'md:aspect-[16/10]'
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.coverImage}
                        alt={pick(p.title, p.titleBn)}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <StatusPill status={p.status} className="absolute top-4 right-4 z-10" />
                      <span className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-5 pb-5 pt-16 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                        <span className="text-ivory text-[11px] font-semibold uppercase tracking-[0.3em]">
                          {t('portfolio.viewProject')}
                        </span>
                        <ArrowUpRight size={18} className="text-gold-soft" />
                      </span>
                    </div>
                    <div className="mt-5 flex items-start gap-5">
                      <span className="font-display text-lg text-gold/50 leading-none pt-1.5">
                        {pad2(i + 1)}
                      </span>
                      <div>
                        <h3 className="font-display text-2xl font-light leading-snug transition-colors duration-300 group-hover:text-gold-deep">
                          {pick(p.title, p.titleBn)}
                        </h3>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          {[p.location, p.completionDate].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>
                  </button>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

// ─────────────────── 2. ProjectDetailView ───────────────────

export function ProjectDetailView() {
  const t = useT()
  const { pick } = useLocale()
  const navigate = useApp((s) => s.navigate)
  const view = useApp((s) => s.view)
  const slug = view.name === 'project' ? view.slug : undefined
  const { data, isLoading } = useProject(slug)
  const [lb, setLb] = useState<number | null>(null)

  if (isLoading) return <PageLoader label={t('common.loading')} />

  if (!data) {
    return (
      <div className="pt-40 pb-24">
        <EmptyState title={t('portfolio.empty')} />
        <div className="flex justify-center mt-2">
          <ArrowLink onClick={() => navigate({ name: 'portfolio' })}>
            {t('project.backToPortfolio')}
          </ArrowLink>
        </div>
      </div>
    )
  }

  const gallery = (data.images ?? []).filter(
    (i) => i.type === 'GALLERY' || i.type === 'CONSTRUCTION'
  )
  const renders = (data.images ?? []).filter((i) => i.type === 'RENDER')
  const before = (data.images ?? []).find((i) => i.type === 'BEFORE')
  const after = (data.images ?? []).find((i) => i.type === 'AFTER')
  const lbImages: LightboxImage[] = [...gallery, ...renders].map((i) => ({
    url: i.url,
    caption: pick(i.caption, i.captionBn),
  }))
  const overviewParas = pick(data.description, data.descriptionBn)
    .split('\n\n')
    .filter((s) => s.trim().length > 0)
  const next = data.next

  return (
    <>
      {/* Back link */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 pt-28 pb-8">
        <ArrowLink onClick={() => navigate({ name: 'portfolio' })}>
          {t('project.backToPortfolio')}
        </ArrowLink>
      </div>

      {/* Hero */}
      <section className="relative h-[72vh] min-h-[420px] flex items-end overflow-hidden bg-charcoal">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={data.coverImage}
          alt={pick(data.title, data.titleBn)}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />
        <div className="relative w-full max-w-[1440px] mx-auto px-5 md:px-10 pb-12 md:pb-16">
          <Reveal>
            <p className="eyebrow text-gold-soft">
              {pick(data.category?.name, data.category?.nameBn)}
            </p>
            <h1 className="mt-4 font-display text-5xl md:text-7xl font-light leading-[1.02] tracking-tight text-ivory">
              {pick(data.title, data.titleBn)}
            </h1>
            <p className="mt-4 text-sm md:text-base tracking-wide text-ivory/75">
              {data.location}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Meta band */}
      <section className="border-y border-border">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-8">
          <div>
            <p className="eyebrow text-muted-foreground">{t('portfolio.client')}</p>
            <p className="mt-3 text-sm">
              {data.clientPrivate ? t('project.clientPrivate') : data.clientName}
            </p>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">{t('portfolio.location')}</p>
            <p className="mt-3 text-sm">{data.location}</p>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">{t('portfolio.size')}</p>
            <p className="mt-3 text-sm">{data.size}</p>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">{t('portfolio.year')}</p>
            <p className="mt-3 text-sm">{data.completionDate}</p>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">{t('portfolio.status')}</p>
            <div className="mt-3 flex items-center gap-2.5 flex-wrap">
              <StatusPill status={data.status} />
              <span className="text-sm text-muted-foreground">{t(`status.${data.status}`)}</span>
            </div>
          </div>
          <div>
            <p className="eyebrow text-muted-foreground">{t('portfolio.category')}</p>
            <p className="mt-3 text-sm">{pick(data.category?.name, data.category?.nameBn)}</p>
          </div>
        </div>
      </section>

      {/* Overview + Specifications */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 grid md:grid-cols-12 gap-12">
        <div className="md:col-span-8">
          <Reveal>
            <Eyebrow>{t('project.overview')}</Eyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="mt-6 max-w-2xl space-y-6 text-lg leading-loose text-foreground/85">
              {overviewParas.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="md:col-span-4">
          <div className="md:sticky md:top-28 border border-border bg-card p-7 md:p-8">
            <Eyebrow>{t('project.specifications')}</Eyebrow>
            <dl className="mt-6">
              {(data.specs ?? []).map((s, i) => (
                <div
                  key={i}
                  className="flex items-baseline justify-between gap-6 py-3 border-b border-border/60"
                >
                  <dt className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    {s.label}
                  </dt>
                  <dd className="text-sm text-right">{s.value}</dd>
                </div>
              ))}
            </dl>
            {data.videoUrl && (
              <a
                href={data.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-flex items-center gap-3 border border-charcoal/60 dark:border-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-gold hover:text-charcoal cursor-pointer"
              >
                <Play size={13} />
                Watch Film
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Design concept */}
      {(data.concept || data.conceptBn) && (
        <section className="bg-charcoal text-ivory">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32">
            <Reveal>
              <p className="eyebrow text-gold-soft">{t('project.concept')}</p>
              <p className="mt-8 font-display text-3xl md:text-4xl font-light leading-[1.35] max-w-4xl text-ivory/90">
                {pick(data.concept, data.conceptBn)}
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
          <Reveal>
            <p className="eyebrow text-gold-deep dark:text-gold-soft">{pad2(gallery.length)}</p>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-light tracking-tight">
              {t('project.gallery')}
            </h2>
          </Reveal>
          <div className="mt-10 grid md:grid-cols-3 gap-4 md:gap-5 grid-flow-row-dense">
            {gallery.map((g, i) => (
              <Reveal key={g.id} delay={(i % 3) * 0.05} className={cn(i % 4 === 3 && 'md:col-span-2')}>
                <button
                  onClick={() => setLb(i)}
                  className="block w-full text-left img-zoom-wrap relative group cursor-pointer"
                  aria-label={pick(g.caption, g.captionBn) || `${t('project.gallery')} ${i + 1}`}
                >
                  <div className={cn('relative aspect-[4/3]', i % 4 === 3 && 'md:aspect-[16/10]')}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={g.url}
                      alt={pick(g.caption, g.captionBn) || `${t('project.gallery')} ${i + 1}`}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {i === 0 && (
                      <span className="absolute top-4 right-4 z-10 bg-black/45 text-ivory p-2.5 backdrop-blur-sm">
                        <Maximize2 size={14} />
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-12 bg-gradient-to-t from-black/60 to-transparent text-left text-[10px] uppercase tracking-[0.25em] text-ivory opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                      {pick(g.caption, g.captionBn) || t('project.viewFullscreen')}
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Renders */}
      {renders.length > 0 && (
        <section className="bg-charcoal-soft">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
            <Reveal>
              <p className="eyebrow text-gold-soft">{pad2(renders.length)}</p>
              <h2 className="mt-3 font-display text-3xl md:text-5xl font-light tracking-tight text-ivory">
                {t('project.renders')}
              </h2>
            </Reveal>
            <div className="mt-10 grid md:grid-cols-2 gap-5">
              {renders.map((r, j) => (
                <Reveal key={r.id} delay={(j % 2) * 0.08}>
                  <button
                    onClick={() => setLb(gallery.length + j)}
                    className="block w-full text-left img-zoom-wrap relative group cursor-pointer"
                    aria-label={pick(r.caption, r.captionBn) || `${t('project.renders')} ${j + 1}`}
                  >
                    <div className="relative aspect-[16/10]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.url}
                        alt={pick(r.caption, r.captionBn) || `${t('project.renders')} ${j + 1}`}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-3 text-[10px] uppercase tracking-[0.25em] text-ivory/50">
                      {pick(r.caption, r.captionBn)}
                    </p>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Before / After */}
      {before && after && (
        <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
          <Reveal>
            <h2 className="font-display text-3xl md:text-5xl font-light tracking-tight">
              {t('project.beforeAfter')}
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="mt-10">
              <BeforeAfterSlider
                before={before.url}
                after={after.url}
                beforeLabel="Before"
                afterLabel="After"
                heightClass="h-[420px] md:h-[620px]"
              />
            </div>
          </Reveal>
        </section>
      )}

      {/* Related projects */}
      {data.related.length > 0 && (
        <section className="border-t border-border">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
            <Reveal>
              <h2 className="font-display text-3xl md:text-5xl font-light tracking-tight">
                {t('project.similar')}
              </h2>
            </Reveal>
            <div className="mt-10 grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {data.related.map((r, i) => (
                <Reveal key={r.id} delay={(i % 3) * 0.06}>
                  <button
                    onClick={() => navigate({ name: 'project', slug: r.slug })}
                    className="block w-full text-left group cursor-pointer"
                  >
                    <div className="relative img-zoom-wrap aspect-[4/3]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.coverImage}
                        alt={pick(r.title, r.titleBn)}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-light leading-snug transition-colors duration-300 group-hover:text-gold-deep">
                      {pick(r.title, r.titleBn)}
                    </h3>
                    <p className="mt-1.5 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                      {r.location}
                    </p>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Next project band */}
      {next && (
        <button
          onClick={() => navigate({ name: 'project', slug: next.slug })}
          className="relative block w-full h-[48vh] min-h-[360px] overflow-hidden group cursor-pointer text-left"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={next.coverImage}
            alt={next.title}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover kenburns"
          />
          <div className="absolute inset-0 bg-black/55 transition-colors duration-700 group-hover:bg-black/40" />
          <div className="relative max-w-[1440px] mx-auto px-5 md:px-10 h-full flex flex-col justify-center">
            <p className="eyebrow text-gold-soft">{t('project.nextProject')}</p>
            <p className="mt-4 max-w-4xl font-display text-4xl md:text-6xl font-light leading-[1.05] tracking-tight text-ivory transition-transform duration-700 group-hover:translate-x-2">
              {next.title}
            </p>
            <ArrowUpRight size={26} className="mt-6 text-gold-soft" />
          </div>
        </button>
      )}

      <Lightbox
        images={lbImages}
        index={lb ?? 0}
        open={lb !== null}
        onClose={() => setLb(null)}
      />
    </>
  )
}

// ─────────────────── 3. BeforeAfterView ───────────────────

interface BAPair {
  project: ProjectDTO
  before: string
  after: string
}

export function BeforeAfterView() {
  const t = useT()
  const { pick } = useLocale()
  const { data, isLoading } = useProjects({ limit: 100 })

  const projects = useMemo(() => data ?? [], [data])
  const pairs = useMemo<BAPair[]>(() => {
    const out: BAPair[] = []
    for (const p of projects) {
      const b = p.images?.find((i) => i.type === 'BEFORE')
      const a = p.images?.find((i) => i.type === 'AFTER')
      if (b && a) out.push({ project: p, before: b.url, after: a.url })
    }
    return out
  }, [projects])

  return (
    <>
      <PageHero
        image={IMG.site2}
        eyebrow={t('home.beforeafter.eyebrow')}
        title={t('beforeafter.title')}
        desc={t('beforeafter.desc')}
      />

      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
        {isLoading ? (
          <PageLoader label={t('common.loading')} />
        ) : pairs.length === 0 ? (
          <EmptyState title={t('beforeafter.title')} />
        ) : (
          <div className="space-y-24 md:space-y-32">
            {pairs.map(({ project, before, after }) => (
              <Reveal key={project.id}>
                <div className="mb-8">
                  <p className="eyebrow text-muted-foreground">{project.location}</p>
                  <h2 className="mt-2 font-display text-3xl md:text-4xl font-light tracking-tight">
                    {pick(project.title, project.titleBn)}
                  </h2>
                </div>
                <BeforeAfterSlider
                  before={before}
                  after={after}
                  beforeLabel="Before"
                  afterLabel="After"
                  heightClass="h-[420px] md:h-[560px]"
                />
                <p className="mt-5 max-w-3xl text-muted-foreground leading-relaxed clamp-2">
                  {pick(project.description, project.descriptionBn)}
                </p>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <ConsultCta />
    </>
  )
}

// ─────────────────── 4. TestimonialsView ───────────────────

export function TestimonialsView() {
  const t = useT()
  const { pick } = useLocale()
  const { data, isLoading } = useTestimonials()
  const list = useMemo(() => data ?? [], [data])

  return (
    <>
      <PageHero
        image={IMG.hotelSuite}
        eyebrow={t('home.testimonials.eyebrow')}
        title={t('testimonials.title')}
        desc={t('testimonials.desc')}
      />

      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
        {isLoading ? (
          <PageLoader label={t('common.loading')} />
        ) : (
          <div className="md:columns-2 gap-6">
            {list.map((tm, i) => (
              <Reveal key={tm.id} delay={(i % 2) * 0.08} className="mb-6 break-inside-avoid">
                <article className="border border-border bg-card p-8 md:p-10">
                  <span
                    aria-hidden
                    className="block font-display text-7xl leading-[0.6] text-gold/40 select-none"
                  >
                    “
                  </span>
                  <blockquote className="mt-6 font-display text-xl md:text-2xl font-light leading-relaxed">
                    {pick(tm.quote, tm.quoteBn)}
                  </blockquote>
                  <p
                    className="mt-6 text-sm tracking-[0.3em] text-gold"
                    aria-label={`${tm.rating} out of 5`}
                  >
                    {'★'.repeat(Math.max(1, Math.min(5, tm.rating)))}
                  </p>
                  <div className="mt-8 pt-6 border-t border-border/70 flex items-center gap-4">
                    {tm.photo && (
                      <div className="w-12 h-12 shrink-0 overflow-hidden rounded-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={tm.photo}
                          alt={tm.clientName}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div>
                      <p className="font-display text-lg">{tm.clientName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {[tm.clientRole, tm.clientCompany].filter(Boolean).join(' · ')}
                      </p>
                      {tm.projectRef && (
                        <p className="eyebrow text-gold-deep dark:text-gold-soft mt-2">
                          {tm.projectRef}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <ConsultCta />
    </>
  )
}

// ─────────────────── 5. JournalView ───────────────────

export function JournalView() {
  const t = useT()
  const { lang, pick } = useLocale()
  const navigate = useApp((s) => s.navigate)
  const { data, isLoading } = useBlog()

  const posts = useMemo(() => data ?? [], [data])
  const [cat, setCat] = useState<string | null>(null)
  const cats = useMemo(() => [...new Set(posts.map((p) => p.category))], [posts])
  const filtered = cat ? posts.filter((p) => p.category === cat) : posts
  const hero = filtered[0]
  const rest = filtered.slice(1)

  return (
    <>
      <PageHero
        image={IMG.reading}
        eyebrow={t('home.journal.eyebrow')}
        title={t('journal.title')}
        desc={t('journal.desc')}
      />

      {isLoading ? (
        <PageLoader label={t('common.loading')} />
      ) : posts.length === 0 ? (
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16">
          <EmptyState title={t('common.error')} />
        </div>
      ) : (
        <>
          {/* Category chips */}
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 pt-12">
            <div className="flex flex-wrap gap-2">
              <Chip active={cat === null} onClick={() => setCat(null)}>
                {t('journal.all')}
              </Chip>
              {cats.map((c) => (
                <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
                  {c}
                </Chip>
              ))}
            </div>
          </div>

          {/* Latest post hero */}
          {hero && (
            <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-12 md:py-16">
              <Reveal>
                <button
                  onClick={() => navigate({ name: 'article', slug: hero.slug })}
                  className="block w-full text-left group cursor-pointer"
                >
                  <div className="relative img-zoom-wrap aspect-[21/9]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={hero.cover ?? IMG.minimal}
                      alt={pick(hero.title, hero.titleBn)}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-8 grid md:grid-cols-12 gap-6 items-end">
                    <div className="md:col-span-8">
                      <p className="eyebrow text-gold-deep dark:text-gold-soft">{hero.category}</p>
                      <h2 className="mt-3 font-display text-4xl md:text-6xl font-light leading-[1.05] tracking-tight transition-colors duration-300 group-hover:text-gold-deep">
                        {pick(hero.title, hero.titleBn)}
                      </h2>
                      <p className="mt-4 max-w-2xl text-muted-foreground leading-relaxed clamp-2">
                        {pick(hero.excerpt, hero.excerptBn)}
                      </p>
                    </div>
                    <div className="md:col-span-4 md:text-right">
                      <p className="text-sm text-muted-foreground">
                        {formatDate(hero.publishedAt, lang)}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {hero.readMinutes} {t('journal.minRead')}
                      </p>
                      <span className="mt-4 inline-block border-b border-gold/40 pb-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-deep dark:text-gold-soft">
                        {t('journal.readMore')}
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            </section>
          )}

          {/* Remaining posts */}
          {rest.length > 0 && (
            <section className="max-w-[1440px] mx-auto px-5 md:px-10 pb-24 md:pb-32">
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                {rest.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 3) * 0.06}>
                    <button
                      onClick={() => navigate({ name: 'article', slug: p.slug })}
                      className="block w-full text-left group cursor-pointer"
                    >
                      <div className="relative img-zoom-wrap aspect-[16/11]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.cover ?? IMG.minimal}
                          alt={pick(p.title, p.titleBn)}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                      <p className="mt-5 eyebrow text-gold-deep dark:text-gold-soft">{p.category}</p>
                      <h3 className="mt-2 font-display text-xl font-light leading-snug transition-colors duration-300 group-hover:text-gold-deep">
                        {pick(p.title, p.titleBn)}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed clamp-2">
                        {pick(p.excerpt, p.excerptBn)}
                      </p>
                      <p className="mt-3 text-xs text-muted-foreground">
                        {formatDate(p.publishedAt, lang)} · {p.readMinutes} {t('journal.minRead')}
                      </p>
                    </button>
                  </Reveal>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </>
  )
}

// ─────────────────── 6. ArticleView ───────────────────

export function ArticleView() {
  const t = useT()
  const { lang, pick } = useLocale()
  const navigate = useApp((s) => s.navigate)
  const view = useApp((s) => s.view)
  const slug = view.name === 'article' ? view.slug : undefined
  const { data, isLoading } = useArticle(slug)
  const [copied, setCopied] = useState(false)

  if (isLoading) return <PageLoader label={t('common.loading')} />

  const post = data?.post
  if (!post) {
    return (
      <div className="pt-40 pb-24">
        <EmptyState title={t('common.error')} />
        <div className="flex justify-center mt-2">
          <ArrowLink onClick={() => navigate({ name: 'journal' })}>{t('journal.back')}</ArrowLink>
        </div>
      </div>
    )
  }

  const paragraphs = pick(post.content, post.contentBn)
    .split('\n\n')
    .filter((s) => s.trim().length > 0)
  const first = paragraphs[0] ?? ''
  const firstChar = first.charAt(0)
  const firstRest = first.slice(1)

  const share = () => {
    if (typeof window === 'undefined') return
    const req = navigator.clipboard?.writeText(window.location.href)
    if (req && typeof req.then === 'function') {
      req
        .then(() => {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 2200)
        })
        .catch(() => {})
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[380px] flex items-end overflow-hidden bg-charcoal">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.cover ?? IMG.reading}
          alt={pick(post.title, post.titleBn)}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
        <div className="relative w-full max-w-[1440px] mx-auto px-5 md:px-10 pt-28 pb-12 md:pb-16">
          <Reveal>
            <p className="eyebrow text-gold-soft">{post.category}</p>
            <h1 className="mt-4 max-w-4xl font-display text-5xl md:text-7xl font-light leading-[1.02] tracking-tight text-ivory">
              {pick(post.title, post.titleBn)}
            </h1>
          </Reveal>
        </div>
      </section>

      {/* Body */}
      <section className="max-w-3xl mx-auto px-5 md:px-10 py-16 md:py-24">
        <ArrowLink onClick={() => navigate({ name: 'journal' })}>{t('journal.back')}</ArrowLink>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
            {[
              post.author,
              formatDate(post.publishedAt, lang),
              `${post.readMinutes} ${t('journal.minRead')}`,
              post.category,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <button
            onClick={share}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep dark:text-gold-soft transition-opacity hover:opacity-70 cursor-pointer"
          >
            <Share2 size={14} />
            {copied ? 'Copied' : t('journal.share')}
          </button>
        </div>

        <div className="mt-10 space-y-8 text-lg leading-loose text-foreground/85">
          {first && (
            <p>
              <span className="float-left font-display text-7xl leading-[0.8] mr-3 mt-1 text-gold-deep">
                {firstChar}
              </span>
              {firstRest}
            </p>
          )}
          {paragraphs.slice(1).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </section>

      {/* Related articles */}
      {data && data.related.length > 0 && (
        <section className="border-t border-border bg-muted/40">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
            <Reveal>
              <h2 className="font-display text-3xl md:text-5xl font-light tracking-tight">
                {t('journal.related')}
              </h2>
            </Reveal>
            <div className="mt-10 grid sm:grid-cols-2 md:grid-cols-3 gap-6">
              {data.related.map((r, i) => (
                <Reveal key={r.id} delay={(i % 3) * 0.06}>
                  <button
                    onClick={() => navigate({ name: 'article', slug: r.slug })}
                    className="block w-full text-left group cursor-pointer"
                  >
                    <div className="relative img-zoom-wrap aspect-[16/11]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.cover ?? IMG.minimal}
                        alt={pick(r.title, r.titleBn)}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-4 eyebrow text-gold-deep dark:text-gold-soft">{r.category}</p>
                    <h3 className="mt-2 font-display text-xl font-light leading-snug transition-colors duration-300 group-hover:text-gold-deep">
                      {pick(r.title, r.titleBn)}
                    </h3>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

// ─────────────────── 7. CareersView ───────────────────

const CULTURE_PARAS: { en: string; bn: string }[] = [
  {
    en: 'ARCHORA runs as small, partner-led teams. A principal directs every commission from the first sketch to the final handover — no handoffs, no layers, no diluted intent. Juniors sit beside seniors, and every voice is heard at the daily pin-up.',
    bn: 'আর্কোরা পরিচালিত হয় ছোট, পার্টনার-নেতৃত্বাধীন টিমে। প্রতিটি প্রকল্প প্রথম স্কেচ থেকে চূড়ান্ত হস্তান্তর পর্যন্ত একজন প্রিন্সিপালের তত্ত্বাবধানে চলে — জুনিয়ররা সিনিয়রদের পাশে বসে, আর প্রতিদিনের রিভিউতে সবার কথা শোনা হয়।',
  },
  {
    en: 'Fridays are workshop days. The studio pauses client work for model-making, material experiments and open critique — because we believe craft is a weekly practice, not a claim on a website.',
    bn: 'শুক্রবার হলো ওয়ার্কশপ দিবস। স্টুডিও ক্লায়েন্টের কাজ থামিয়ে মডেল-মেকিং, মেটেরিয়াল পরীক্ষা ও ওপেন ক্রিটিকে ব্যস্ত থাকে — কারণ আমরা বিশ্বাস করি, কারুকাজ একটি সাপ্তাহিক অভ্যাস, ওয়েবসাইটের দাবি নয়।',
  },
]

const POSITIONS: { role: string; roleBn: string; dept: string; loc: string }[] = [
  { role: 'Senior Architect', roleBn: 'সিনিয়র স্থপতি', dept: 'Residential', loc: 'Dhaka' },
  { role: 'Interior Designer — Mid-level', roleBn: 'ইন্টেরিয়র ডিজাইনার — মিড-লেভেল', dept: 'Interior', loc: 'Dubai' },
  { role: 'Visualization Artist', roleBn: 'ভিজ্যুয়ালাইজেশন আর্টিস্ট', dept: 'Visualization', loc: 'Remote' },
  { role: 'Studio Administrator', roleBn: 'স্টুডিও অ্যাডমিনিস্ট্রেটর', dept: 'Operations', loc: 'London' },
]

const PERKS: { title: string; titleBn: string; desc: string; descBn: string }[] = [
  {
    title: 'Continuous Education Stipend',
    titleBn: 'শিক্ষা বৃত্তি',
    desc: 'An annual budget for courses, conferences and study trips.',
    descBn: 'কোর্স, কনফারেন্স ও স্টাডি ট্রিপের জন্য বার্ষিক বাজেট।',
  },
  {
    title: 'Workshop Access',
    titleBn: 'ওয়ার্কশপ অ্যাক্সেস',
    desc: 'Full use of the timber model workshop and the material library.',
    descBn: 'কাঠের মডেল ওয়ার্কশপ ও মেটেরিয়াল লাইব্রেরির পূর্ণ ব্যবহার।',
  },
  {
    title: 'International Rotation',
    titleBn: 'আন্তর্জাতিক রোটেশন',
    desc: 'Option to rotate between the Dhaka, Dubai and London studios.',
    descBn: 'ঢাকা, দুবাই ও লন্ডন স্টুডিওর মধ্যে রোটেশনের সুযোগ।',
  },
  {
    title: 'Wellness Program',
    titleBn: 'ওয়েলনেস প্রোগ্রাম',
    desc: 'Health coverage, annual retreats and a four-day design festival.',
    descBn: 'হেলথ কভারেজ, বার্ষিক রিট্রিট ও চার দিনের ডিজাইন উৎসব।',
  },
]

export function CareersView() {
  const t = useT()
  const { lang } = useLocale()
  const L = (en: string, bn: string) => (lang === 'bn' ? bn : en)

  return (
    <>
      <PageHero
        image={IMG.study}
        eyebrow={t('nav.careers')}
        title={t('careers.title')}
        desc={t('careers.desc')}
      />

      {/* Culture */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28 grid md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-6">
          <Reveal>
            <Eyebrow>{t('careers.cultureTitle')}</Eyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="mt-6 space-y-6 text-lg leading-loose text-foreground/85">
              {CULTURE_PARAS.map((p, i) => (
                <p key={i}>{L(p.en, p.bn)}</p>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="md:col-span-6">
          <Reveal delay={0.12}>
            <div className="relative img-zoom-wrap aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMG.officeWarm}
                alt={L('Inside the ARCHORA studio', 'আর্কোরা স্টুডিওর ভেতরে')}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Open positions */}
      <section className="border-t border-border">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
          <Reveal>
            <h2 className="font-display text-3xl md:text-5xl font-light tracking-tight">
              {t('careers.openPositions')}
            </h2>
          </Reveal>
          <div className="mt-12 border-b border-border">
            {POSITIONS.map((pos, i) => (
              <Reveal key={pos.role} delay={i * 0.05}>
                <div className="border-t border-border py-8 grid md:grid-cols-12 gap-4 md:gap-6 items-center">
                  <h3 className="md:col-span-6 font-display text-2xl font-light leading-snug">
                    {L(pos.role, pos.roleBn)}
                  </h3>
                  <p className="md:col-span-3 text-sm text-muted-foreground">
                    {[pos.dept, pos.loc].join(' · ')}
                  </p>
                  <p className="md:col-span-2 eyebrow text-gold-deep dark:text-gold-soft">
                    {t('careers.fullTime')}
                  </p>
                  <div className="md:col-span-1 md:justify-self-end">
                    <ArrowLink
                      onClick={() => {
                        window.location.href = `mailto:careers@archora.design?subject=${encodeURIComponent(
                          `Application — ${pos.role}`
                        )}`
                      }}
                      className="max-md:mt-2"
                    >
                      {t('careers.apply')}
                    </ArrowLink>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Apply note band */}
      <section className="border-b border-border bg-sand/40">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 text-center">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
              {t('careers.sendTo')}
            </p>
            <a
              href="mailto:careers@archora.design"
              className="mt-3 inline-block font-display text-xl md:text-2xl text-gold-deep dark:text-gold-soft link-sweep cursor-pointer"
            >
              careers@archora.design
            </a>
            <p className="mt-4 max-w-xl mx-auto text-sm leading-relaxed text-muted-foreground">
              {L(
                'Attach a short PDF portfolio — five projects, five pages. We read every application and reply within two weeks.',
                'পাঁচ প্রকল্পের একটি সংক্ষিপ্ত পিডিএফ পোর্টফোলিও সংযুক্ত করুন। আমরা প্রতিটি আবেদন পড়ি এবং দুই সপ্তাহের মধ্যে উত্তর দিই।'
              )}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Perks */}
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 md:py-28">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PERKS.map((perk, i) => (
            <Reveal key={perk.title} delay={i * 0.06}>
              <div className="h-full border border-border p-8">
                <p className="eyebrow text-gold-deep dark:text-gold-soft">{pad2(i + 1)}</p>
                <h3 className="mt-4 font-display text-xl font-light leading-snug">
                  {L(perk.title, perk.titleBn)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {L(perk.desc, perk.descBn)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
