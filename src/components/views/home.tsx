'use client'

import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { IMG } from '@/lib/images'
import {
  ArrowLink,
  BeforeAfterSlider,
  Counter,
  Eyebrow,
  GoldButton,
  Marquee,
  PageLoader,
  Reveal,
  SectionHeading,
  StatusPill,
} from '@/components/app/primitives'
import { useBlog, useProjects, useServices, useSettings, useTeam, useTestimonials } from '@/lib/hooks'

const DISCIPLINES = ['Architecture', 'Interiors', 'Landscape', 'Visualization', 'Hospitality', 'Urbanism']

export function HomeView() {
  const t = useT()
  const { navigate, lang } = useApp()

  const settings = useSettings()
  const servicesQ = useServices()
  const featuredQ = useProjects({ featured: 'true', limit: 6 })
  const teamQ = useTeam()
  const testimonialsQ = useTestimonials()
  const blogQ = useBlog(3)

  const [quoteIndex, setQuoteIndex] = useState(0)

  // Localized DB-content picker (implemented inline per contract)
  const pick = (en?: string | null, bn?: string | null) => (lang === 'bn' && bn ? bn : (en ?? ''))

  const serviceBySlug = (slug: string) => servicesQ.data?.find((s) => s.slug === slug)

  // ── Hero headline (settings-driven; last word rendered in gold italic) ──
  const heroTitle = lang === 'bn'
    ? `${t('home.hero.title1')} ${t('home.hero.title2')}`
    : settings.data?.heroTitle || t('brand.tagline')
  const heroWords = heroTitle.trim().split(/\s+/)
  const heroHead = heroWords.slice(0, -1).join(' ')
  const heroTail = heroWords[heroWords.length - 1] ?? ''

  const heroStats = [
    { value: 25, suffix: '+', label: t('stat.years') },
    { value: 240, suffix: '', label: t('stat.projects') },
    { value: 18, suffix: '', label: t('stat.awards') },
    { value: 12, suffix: '', label: t('stat.countries') },
  ]

  // ── Studio parallax ──
  const studioRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: studioRef, offset: ['start end', 'end start'] })
  const yLarge = useTransform(scrollYProgress, [0, 1], [40, -40])
  const ySmall = useTransform(scrollYProgress, [0, 1], [64, -64])

  // ── Data shaping ──
  const featured = (featuredQ.data ?? []).slice(0, 6)
  const teamFeatured = (teamQ.data ?? []).filter((m) => m.isFeatured)
  const teamShown = (teamFeatured.length ? teamFeatured : (teamQ.data ?? [])).slice(0, 4)
  const quotesAll = testimonialsQ.data ?? []
  const quotesFeatured = quotesAll.filter((q) => q.isFeatured)
  const quoteList = quotesFeatured.length ? quotesFeatured : quotesAll
  const activeQuote = quoteList.length ? quoteList[quoteIndex % quoteList.length] : null
  const posts = blogQ.data ?? []

  const commercialCards = [
    {
      img: IMG.officeGlass,
      tag: 'Headquarters',
      caption: lang === 'bn' ? 'কর্পোরেট হেডকোয়ার্টার' : 'Corporate Headquarters',
    },
    {
      img: IMG.officeOpen,
      tag: 'Workplace',
      caption: lang === 'bn' ? 'ওপেন ক্রিয়েটিভ ওয়ার্কপ্লেস' : 'The Open Creative Workplace',
    },
    {
      img: IMG.retail,
      tag: 'Retail',
      caption: lang === 'bn' ? 'ফ্ল্যাগশিপ রিটেইল অভিজ্ঞতা' : 'Flagship Retail Experience',
    },
  ]

  const processSteps = [
    {
      n: '01',
      title: lang === 'bn' ? 'শোনা' : 'Listen',
      desc: lang === 'bn'
        ? 'প্রতিটি প্রকল্প শোনা দিয়ে শুরু — আপনাকে, জায়গা ও আলোকে।'
        : 'Every project begins by listening — to you, to the site and to the light.',
    },
    {
      n: '02',
      title: lang === 'bn' ? 'রচনা' : 'Compose',
      desc: lang === 'bn'
        ? 'স্কেচ, কাঠের মডেল ও থ্রিডিতে ধারণা রচিত হয়।'
        : 'Concepts are composed in sketch, timber model and 3D.',
    },
    {
      n: '03',
      title: lang === 'bn' ? 'নির্মাণ' : 'Craft',
      desc: lang === 'bn'
        ? 'দক্ষ কারিগরদের সাথে ১:২০ স্কেলে প্রতিটি ডিটেইল নিখুঁত।'
        : 'Detail is resolved at 1:20 with our master makers.',
    },
    {
      n: '04',
      title: lang === 'bn' ? 'হস্তান্তর' : 'Deliver',
      desc: lang === 'bn'
        ? 'যত্ন সহকারে নির্মাণ, সাজসজ্জা ও হস্তান্তর।'
        : 'Built, styled and handed over — with care.',
    },
  ]

  const months = lang === 'bn'
    ? ['জানু', 'ফেব', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্ট', 'অক্টো', 'নভে', 'ডিসে']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const fmtDate = (iso: string) => {
    const [y, m, d] = iso.slice(0, 10).split('-')
    return `${months[Number(m) - 1] ?? ''} ${Number(d)}, ${y}`
  }

  const svcResidential = serviceBySlug('residential')
  const svcInterior = serviceBySlug('interior')
  const svcViz = serviceBySlug('visualization')

  return (
    <>
      {/* ────────────────────────────── 1 · HERO ────────────────────────────── */}
      <section
        aria-label={`ARCHORA — ${t('brand.tagline')}`}
        className="relative min-h-[100svh] flex flex-col justify-end overflow-hidden bg-charcoal text-ivory"
      >
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.data?.heroImage || IMG.heroVilla}
            alt="Luxury villa exterior — ARCHORA signature residence"
            loading="eager"
            className="kenburns w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/45 to-charcoal/25" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/70 via-charcoal/20 to-transparent" aria-hidden="true" />
        </div>

        {/* Vertical stats column (desktop) */}
        <div className="hidden lg:flex flex-col items-end gap-7 absolute right-10 bottom-32 text-right border-r border-ivory/25 pr-6 z-10">
          {heroStats.map((s) => (
            <div key={s.label}>
              <p className="font-display text-3xl font-light text-ivory">
                <Counter value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.28em] text-ivory/60">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-10">
          <span className="text-[10px] uppercase tracking-[0.3em] text-ivory/60">{t('home.scroll')}</span>
          <motion.span
            animate={{ scaleY: [0.15, 1, 0.15], opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-px h-12 bg-gold-soft origin-top"
            aria-hidden="true"
          />
        </div>

        {/* Hero copy */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 md:px-10 pb-32 md:pb-36">
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <p className="eyebrow text-gold-soft">{t('home.hero.eyebrow')}</p>
            <h1 className="font-display font-light text-5xl md:text-6xl lg:text-8xl leading-[0.95] mt-6 tracking-tight">
              <span className="block">{heroHead}</span>
              <span className="block italic text-gold-soft">{heroTail}</span>
            </h1>
            <p className="mt-7 max-w-xl text-base md:text-lg leading-relaxed text-ivory/80">
              {t('home.hero.intro')}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <GoldButton onClick={() => navigate({ name: 'portfolio' })}>{t('home.hero.cta')}</GoldButton>
              <button
                onClick={() => navigate({ name: 'consultation' })}
                aria-label={t('home.hero.cta2')}
                className="inline-flex items-center justify-center border border-ivory/40 px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.22em] text-ivory transition-all duration-500 hover:border-gold-soft hover:text-gold-soft cursor-pointer"
              >
                {t('home.hero.cta2')}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─────────────────── 2 · STUDIO INTRO STATEMENT ─────────────────── */}
      <section aria-label={t('home.philosophy.eyebrow')} className="py-24 md:py-32">
        <div ref={studioRef} className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="grid md:grid-cols-12 gap-12 md:gap-16 items-center">
            <div className="md:col-span-7">
              <Reveal>
                <Eyebrow>{t('home.philosophy.eyebrow')}</Eyebrow>
                <h2 className="font-display text-4xl md:text-6xl font-light leading-[1.05] mt-5 tracking-tight max-w-2xl">
                  {t('home.philosophy.title')}
                </h2>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="mt-8 text-base md:text-lg leading-relaxed text-muted-foreground max-w-xl">
                  {t('home.philosophy.p1')}
                </p>
                <p className="mt-5 text-base md:text-lg leading-relaxed text-muted-foreground max-w-xl">
                  {t('home.philosophy.p2')}
                </p>
                <div className="mt-10">
                  <ArrowLink onClick={() => navigate({ name: 'studio' })}>{t('nav.studio')}</ArrowLink>
                </div>
              </Reveal>
            </div>
            <div className="md:col-span-5 relative mt-6 md:mt-0">
              <motion.div style={{ y: yLarge }} className="w-[86%] ml-auto">
                <div className="img-zoom-wrap aspect-[4/5]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={IMG.archDetail}
                    alt="Architectural facade detail study"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>
              <motion.div
                style={{ y: ySmall }}
                className="absolute -bottom-10 left-0 w-[52%] border-[10px] border-background shadow-2xl"
              >
                <div className="img-zoom-wrap aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={IMG.model}
                    alt="Studio timber study model"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────── 3 · FEATURED PROJECTS ────────────────────── */}
      <section
        id="featured"
        aria-label={t('home.featured.title')}
        className="relative bg-charcoal text-ivory grain py-24 md:py-32 overflow-x-hidden"
      >
        <div className="dark">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
              <SectionHeading
                dark
                eyebrow={t('home.featured.eyebrow')}
                title={t('home.featured.title')}
                desc={t('home.featured.desc')}
              />
              <Reveal delay={0.2} className="shrink-0">
                <ArrowLink dark onClick={() => navigate({ name: 'portfolio' })}>
                  {t('common.viewAll')}
                </ArrowLink>
              </Reveal>
            </div>

            {featuredQ.isLoading ? (
              <PageLoader label={t('common.loading')} />
            ) : (
              <div className="mt-16 md:mt-24">
                {featured.map((p, i) => (
                  <Reveal key={p.id} delay={0.04 * (i % 3)}>
                    <article
                      role="link"
                      tabIndex={0}
                      aria-label={pick(p.title, p.titleBn)}
                      onClick={() => navigate({ name: 'project', slug: p.slug })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          navigate({ name: 'project', slug: p.slug })
                        }
                      }}
                      className="group grid md:grid-cols-12 gap-6 md:gap-10 items-center border-t border-ivory/10 py-10 md:py-14 cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-gold"
                    >
                      <span className="font-display text-6xl md:text-7xl xl:text-8xl font-light leading-none text-gold/30 md:col-span-1">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className={cn('md:col-span-6', i % 2 === 1 && 'md:order-3')}>
                        <div className="img-zoom-wrap aspect-[16/10]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.coverImage}
                            alt={pick(p.title, p.titleBn)}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-[1.06]"
                          />
                        </div>
                      </div>
                      <div className={cn('md:col-span-5', i % 2 === 1 && 'md:order-2')}>
                        <h3 className="font-display text-3xl md:text-5xl font-light leading-tight transition-colors duration-500 group-hover:text-gold-soft">
                          {pick(p.title, p.titleBn)}
                        </h3>
                        <p className="mt-4 text-sm tracking-wide text-ivory/60">
                          {pick(p.category?.name, p.category?.nameBn)} · {p.location} · {p.completionDate}
                        </p>
                        <div className="mt-5">
                          <StatusPill status={p.status} />
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
                <div className="border-t border-ivory/10" aria-hidden="true" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ───────────────────── 4 · RESIDENTIAL SHOWCASE ───────────────────── */}
      <section aria-label={t('home.residential.title')} className="py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid md:grid-cols-12 gap-10 md:gap-16 items-center">
          <Reveal className="md:col-span-7">
            <div className="img-zoom-wrap aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMG.poolVilla}
                alt={t('home.residential.title')}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>
          <div className="md:col-span-5">
            <Reveal>
              <Eyebrow>{t('home.residential.eyebrow')}</Eyebrow>
              <h2 className="font-display text-3xl md:text-5xl font-light leading-[1.1] mt-5 tracking-tight">
                {t('home.residential.title')}
              </h2>
              <p className="mt-6 leading-relaxed text-muted-foreground">{t('home.residential.desc')}</p>
              {svcResidential?.priceFrom && (
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-deep dark:text-gold-soft">
                  {t('services.priceFrom')} — {svcResidential.priceFrom}
                </p>
              )}
              <div className="mt-8">
                <ArrowLink onClick={() => navigate({ name: 'service', slug: 'residential' })}>
                  {t('home.residential.cta')}
                </ArrowLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────────────── 5 · INTERIOR SHOWCASE ───────────────────── */}
      <section aria-label={t('home.interior.title')} className="py-24 md:py-32 overflow-x-hidden">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid md:grid-cols-12 gap-10 md:gap-16 items-center">
          <div className="md:col-span-5 order-2 md:order-1">
            <Reveal>
              <Eyebrow>{t('home.interior.eyebrow')}</Eyebrow>
              <h2 className="font-display text-3xl md:text-5xl font-light leading-[1.1] mt-5 tracking-tight">
                {t('home.interior.title')}
              </h2>
              <p className="mt-6 leading-relaxed text-muted-foreground">{t('home.interior.desc')}</p>
              {svcInterior?.priceFrom && (
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-deep dark:text-gold-soft">
                  {t('services.priceFrom')} — {svcInterior.priceFrom}
                </p>
              )}
              <div className="mt-8">
                <ArrowLink onClick={() => navigate({ name: 'service', slug: 'interior' })}>
                  {t('home.interior.cta')}
                </ArrowLink>
              </div>
            </Reveal>
          </div>
          <div className="md:col-span-7 order-1 md:order-2 relative pb-10 md:pb-0">
            <div className="img-zoom-wrap aspect-[3/4] md:aspect-[4/5] w-full md:w-[78%] ml-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMG.livingGold}
                alt={t('home.interior.title')}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute bottom-0 left-0 w-[52%] md:w-[44%] border-[10px] border-background shadow-2xl">
              <div className="img-zoom-wrap aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMG.dining}
                  alt="Dining room under sculptural light"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────── 6 · COMMERCIAL STRIP ───────────────────── */}
      <section
        aria-label={t('home.commercial.title')}
        className="relative bg-charcoal-soft text-ivory py-24 md:py-32 overflow-hidden"
      >
        <div className="dark">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
              <SectionHeading
                dark
                eyebrow={t('home.commercial.eyebrow')}
                title={t('home.commercial.title')}
                desc={t('home.commercial.desc')}
              />
              <Reveal delay={0.2} className="shrink-0">
                <ArrowLink dark onClick={() => navigate({ name: 'service', slug: 'commercial' })}>
                  {t('home.commercial.cta')}
                </ArrowLink>
              </Reveal>
            </div>
          </div>
          <div className="mt-14 md:mt-20 overflow-x-auto scroll-hidden">
            <div className="flex gap-6 px-5 md:px-10 w-max">
              {commercialCards.map((c) => (
                <figure key={c.tag} className="relative shrink-0 w-[82vw] md:w-[46rem] img-zoom-wrap">
                  <div className="aspect-[16/10]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.img} alt={c.caption} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <figcaption className="absolute bottom-0 left-0 right-0 p-6 md:p-8 bg-gradient-to-t from-charcoal/90 via-charcoal/40 to-transparent">
                    <p className="eyebrow text-gold-soft">{c.tag}</p>
                    <p className="font-display text-2xl md:text-3xl font-light mt-2">{c.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────── 7 · 3D VISUALIZATION SHOWCASE ─────────────────── */}
      <section aria-label={t('home.viz.title')} className="py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid md:grid-cols-12 gap-10 md:gap-16 items-center">
          <div className="md:col-span-5">
            <Reveal>
              <Eyebrow>{t('home.viz.eyebrow')}</Eyebrow>
              <h2 className="font-display text-3xl md:text-5xl font-light leading-[1.1] mt-5 tracking-tight">
                {t('home.viz.title')}
              </h2>
              <p className="mt-6 leading-relaxed text-muted-foreground">{t('home.viz.desc')}</p>
              {svcViz?.priceFrom && (
                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold-deep dark:text-gold-soft">
                  {t('services.priceFrom')} — {svcViz.priceFrom}
                </p>
              )}
              <div className="mt-8">
                <ArrowLink onClick={() => navigate({ name: 'service', slug: 'visualization' })}>
                  {t('home.viz.cta')}
                </ArrowLink>
              </div>
            </Reveal>
          </div>
          <Reveal className="md:col-span-7">
            <div className="relative">
              <span aria-hidden="true" className="absolute -top-3 -left-3 w-10 h-10 border-t-2 border-l-2 border-gold" />
              <span aria-hidden="true" className="absolute -top-3 -right-3 w-10 h-10 border-t-2 border-r-2 border-gold" />
              <span aria-hidden="true" className="absolute -bottom-3 -left-3 w-10 h-10 border-b-2 border-l-2 border-gold" />
              <span aria-hidden="true" className="absolute -bottom-3 -right-3 w-10 h-10 border-b-2 border-r-2 border-gold" />
              <div className="img-zoom-wrap aspect-[16/10]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMG.render3d}
                  alt={t('home.viz.title')}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-5 right-8 bg-charcoal text-ivory border border-gold/50 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.3em]">
                PHOTOREAL ENGINE v4
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────────────────── 8 · MARQUEE BAND ─────────────────────────── */}
      <section aria-label="Studio disciplines" className="bg-sand/40 dark:bg-secondary py-8 overflow-hidden">
        <div className="-rotate-1 scale-105">
          <Marquee items={DISCIPLINES} />
        </div>
      </section>

      {/* ─────────────────────── 9 · DESIGN PROCESS TEASER ─────────────────────── */}
      <section aria-label={t('process.title')} className="py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14 md:mb-20">
            <Reveal>
              <Eyebrow>{lang === 'bn' ? 'আমাদের পদ্ধতি' : 'Our Method'}</Eyebrow>
              <h2 className="font-display text-4xl md:text-6xl font-light leading-[1.05] mt-5 tracking-tight">
                {t('process.title')}
              </h2>
            </Reveal>
            <Reveal delay={0.15} className="shrink-0">
              <ArrowLink onClick={() => navigate({ name: 'process' })}>{t('nav.explore')}</ArrowLink>
            </Reveal>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
            {processSteps.map((s) => (
              <Reveal key={s.n} delay={Number(s.n) * 0.06} className="h-full">
                <div className="border-t border-gold/40 pt-6 h-full">
                  <span className="font-display text-5xl font-light text-gold/50">{s.n}</span>
                  <h3 className="font-display text-2xl font-light mt-4">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────── 10 · BEFORE & AFTER TEASER ─────────────────────── */}
      <section aria-label={t('home.beforeafter.title')} className="py-24 md:py-32 bg-ivory-deep/50 dark:bg-secondary/40">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 grid md:grid-cols-12 gap-10 md:gap-16 items-center">
          <div className="md:col-span-5">
            <Reveal>
              <Eyebrow>{t('home.beforeafter.eyebrow')}</Eyebrow>
              <h2 className="font-display text-3xl md:text-5xl font-light leading-[1.1] mt-5 tracking-tight">
                {t('home.beforeafter.title')}
              </h2>
              <p className="mt-6 leading-relaxed text-muted-foreground">{t('home.beforeafter.desc')}</p>
              <div className="mt-8">
                <ArrowLink onClick={() => navigate({ name: 'before-after' })}>{t('common.viewAll')}</ArrowLink>
              </div>
            </Reveal>
          </div>
          <Reveal className="md:col-span-7">
            <BeforeAfterSlider
              before={IMG.site1}
              after={IMG.modernHouse}
              beforeLabel={lang === 'bn' ? 'আগে' : 'Before'}
              afterLabel={lang === 'bn' ? 'পরে' : 'After'}
              heightClass="h-[420px]"
            />
          </Reveal>
        </div>
      </section>

      {/* ─────────────────────── 11 · MEET THE ARCHITECTS ─────────────────────── */}
      <section aria-label={t('home.team.title')} className="py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14 md:mb-16">
            <SectionHeading
              eyebrow={t('home.team.eyebrow')}
              title={t('home.team.title')}
              desc={t('home.team.desc')}
            />
            <Reveal delay={0.2} className="shrink-0">
              <ArrowLink onClick={() => navigate({ name: 'team' })}>{t('home.team.cta')}</ArrowLink>
            </Reveal>
          </div>
          {teamQ.isLoading ? (
            <PageLoader label={t('common.loading')} />
          ) : (
            <div className="flex gap-6 overflow-x-auto scroll-hidden pb-2">
              {teamShown.map((m) => (
                <figure key={m.id} className="shrink-0 w-[70%] sm:w-[46%] lg:w-[calc(25%-18px)] group">
                  <div className="img-zoom-wrap aspect-[3/4] grayscale group-hover:grayscale-0 transition-all duration-700">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.photo}
                      alt={pick(m.name, m.nameBn)}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-5">
                    <p className="font-display text-xl font-light">{pick(m.name, m.nameBn)}</p>
                    <p className="mt-1.5 text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                      {pick(m.role, m.roleBn)}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─────────────────────── 12 · TESTIMONIALS CAROUSEL ─────────────────────── */}
      <section
        aria-label={t('home.testimonials.title')}
        className="relative bg-charcoal text-ivory grain py-24 md:py-32 overflow-hidden"
      >
        <div className="dark">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14 md:mb-16">
              <SectionHeading dark eyebrow={t('home.testimonials.eyebrow')} title={t('home.testimonials.title')} />
              <Reveal delay={0.2} className="shrink-0">
                <ArrowLink dark onClick={() => navigate({ name: 'testimonials' })}>
                  {t('home.testimonials.cta')}
                </ArrowLink>
              </Reveal>
            </div>

            {activeQuote && (
              <div className="relative max-w-4xl">
                <span
                  aria-hidden="true"
                  className="absolute -top-12 -left-1 md:-left-8 font-display text-[110px] md:text-[160px] leading-none text-gold/25 select-none pointer-events-none"
                >
                  &ldquo;
                </span>
                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={activeQuote.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="relative"
                  >
                    <p className="font-display text-2xl md:text-4xl font-light italic leading-snug text-ivory">
                      {pick(activeQuote.quote, activeQuote.quoteBn)}
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      {activeQuote.photo && (
                        <div className="w-11 h-11 rounded-full overflow-hidden shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={activeQuote.photo}
                            alt={activeQuote.clientName}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <p className="font-display text-lg">{activeQuote.clientName}</p>
                        <p className="text-sm text-ivory/60">
                          {[activeQuote.clientRole, activeQuote.clientCompany].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <span
                        className="ml-auto text-gold-soft tracking-[0.2em] text-base"
                        aria-label={`${activeQuote.rating} / 5`}
                      >
                        {'★'.repeat(Math.max(0, Math.min(5, activeQuote.rating)))}
                      </span>
                    </div>
                  </motion.blockquote>
                </AnimatePresence>

                {quoteList.length > 1 && (
                  <div className="mt-10 flex items-center gap-6">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQuoteIndex((i) => (i - 1 + quoteList.length) % quoteList.length)}
                        aria-label={lang === 'bn' ? 'পূর্ববর্তী প্রশংসাপত্র' : 'Previous testimonial'}
                        className="p-3 border border-ivory/25 hover:border-gold-soft hover:text-gold-soft transition-colors duration-300 cursor-pointer"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        onClick={() => setQuoteIndex((i) => (i + 1) % quoteList.length)}
                        aria-label={lang === 'bn' ? 'পরবর্তী প্রশংসাপত্র' : 'Next testimonial'}
                        className="p-3 border border-ivory/25 hover:border-gold-soft hover:text-gold-soft transition-colors duration-300 cursor-pointer"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {quoteList.map((q, i) => (
                        <button
                          key={q.id}
                          onClick={() => setQuoteIndex(i)}
                          aria-label={`Testimonial ${i + 1}`}
                          className={cn(
                            'w-2 h-2 rotate-45 transition-all duration-300 cursor-pointer',
                            i === quoteIndex % quoteList.length ? 'bg-gold-soft' : 'bg-ivory/30 hover:bg-ivory/60'
                          )}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─────────────────────────── 13 · JOURNAL PREVIEW ─────────────────────────── */}
      <section aria-label={t('home.journal.title')} className="py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14 md:mb-16">
            <SectionHeading
              eyebrow={t('home.journal.eyebrow')}
              title={t('home.journal.title')}
              desc={t('home.journal.desc')}
            />
            <Reveal delay={0.2} className="shrink-0">
              <ArrowLink onClick={() => navigate({ name: 'journal' })}>{t('home.journal.cta')}</ArrowLink>
            </Reveal>
          </div>
          {blogQ.isLoading ? (
            <PageLoader label={t('common.loading')} />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {posts.map((post) => (
                <article
                  key={post.id}
                  role="link"
                  tabIndex={0}
                  aria-label={pick(post.title, post.titleBn)}
                  onClick={() => navigate({ name: 'article', slug: post.slug })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      navigate({ name: 'article', slug: post.slug })
                    }
                  }}
                  className="group cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-gold"
                >
                  <div className="img-zoom-wrap aspect-[16/11]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.cover || IMG.archDetail}
                      alt={pick(post.title, post.titleBn)}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="eyebrow text-gold-deep dark:text-gold-soft mt-6">{post.category}</p>
                  <h3 className="font-display text-xl md:text-2xl font-light leading-snug mt-3 transition-colors duration-300 group-hover:text-gold-deep dark:group-hover:text-gold-soft clamp-2">
                    {pick(post.title, post.titleBn)}
                  </h3>
                  <p className="mt-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {fmtDate(post.publishedAt)} · {post.readMinutes} {t('journal.minRead')}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ───────────────────────── 14 · CONSULTATION CTA BAND ───────────────────────── */}
      <section
        aria-label={t('home.cta.title')}
        className="relative bg-gold text-charcoal py-24 md:py-32 overflow-hidden"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
        >
          <span className="font-display text-[22vw] leading-none tracking-[0.08em] text-outline opacity-10 whitespace-nowrap">
            ARCHORA
          </span>
        </span>
        <div className="relative max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal>
            <h2 className="font-display text-5xl md:text-7xl font-light leading-[1.02] tracking-tight max-w-4xl">
              {t('home.cta.title')}
            </h2>
            <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-charcoal/80">
              {t('home.cta.desc')}
            </p>
            <button
              onClick={() => navigate({ name: 'consultation' })}
              aria-label={t('home.cta.button')}
              className="mt-10 inline-flex items-center bg-charcoal text-ivory px-10 py-5 text-xs font-semibold uppercase tracking-[0.25em] hover:bg-charcoal-soft transition-colors duration-500 cursor-pointer"
            >
              {t('home.cta.button')}
            </button>
          </Reveal>
        </div>
      </section>
    </>
  )
}
