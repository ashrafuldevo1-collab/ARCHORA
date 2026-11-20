'use client'

import { useEffect, useState } from 'react'
import { useApp, type View } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { motion, AnimatePresence } from 'framer-motion'
import { Moon, Sun, Globe, X, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  labelBn: string
  view: View
  group: string
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', labelBn: 'হোম', view: { name: 'home' }, group: 'primary' },
  { label: 'About Us', labelBn: 'আমাদের সম্পর্কে', view: { name: 'about' }, group: 'primary' },
  { label: 'Our Studio', labelBn: 'আমাদের স্টুডিও', view: { name: 'studio' }, group: 'primary' },
  { label: 'Our Team', labelBn: 'আমাদের টিম', view: { name: 'team' }, group: 'primary' },
  { label: 'Portfolio', labelBn: 'পোর্টফোলিও', view: { name: 'portfolio' }, group: 'primary' },
  { label: 'Architecture Services', labelBn: 'স্থাপত্য সেবা', view: { name: 'service', slug: 'architecture' }, group: 'services' },
  { label: 'Interior Design', labelBn: 'ইন্টেরিয়র ডিজাইন', view: { name: 'service', slug: 'interior' }, group: 'services' },
  { label: 'Residential Design', labelBn: 'আবাসিক ডিজাইন', view: { name: 'service', slug: 'residential' }, group: 'services' },
  { label: 'Commercial Design', labelBn: 'বাণিজ্যিক ডিজাইন', view: { name: 'service', slug: 'commercial' }, group: 'services' },
  { label: 'Landscape Design', labelBn: 'ল্যান্ডস্কেপ ডিজাইন', view: { name: 'service', slug: 'landscape' }, group: 'services' },
  { label: '3D Visualization', labelBn: 'থ্রিডি ভিজ্যুয়ালাইজেশন', view: { name: 'service', slug: 'visualization' }, group: 'services' },
  { label: 'Before & After', labelBn: 'আগে ও পরে', view: { name: 'before-after' }, group: 'discover' },
  { label: 'Design Process', labelBn: 'ডিজাইন প্রক্রিয়া', view: { name: 'process' }, group: 'discover' },
  { label: 'Materials & Finishes', labelBn: 'উপকরণ ও ফিনিশ', view: { name: 'materials' }, group: 'discover' },
  { label: 'Testimonials', labelBn: 'প্রশংসাপত্র', view: { name: 'testimonials' }, group: 'discover' },
  { label: 'Journal', labelBn: 'জার্নাল', view: { name: 'journal' }, group: 'discover' },
  { label: 'Careers', labelBn: 'ক্যারিয়ার', view: { name: 'careers' }, group: 'discover' },
  { label: 'FAQ', labelBn: 'সাধারণ প্রশ্ন', view: { name: 'faq' }, group: 'discover' },
  { label: 'Contact', labelBn: 'যোগাযোগ', view: { name: 'contact' }, group: 'discover' },
]

export function Header() {
  const t = useT()
  const { view, navigate, menuOpen, setMenuOpen, theme, setTheme, lang, setLang } = useApp()
  const [scrolled, setScrolled] = useScrolled()

  const dark = view.name === 'home' && !scrolled

  const isActive = (v: View) => {
    if (v.name === 'service') return view.name === 'service' && view.slug === v.slug
    return view.name === v.name
  }

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
          scrolled ? 'bg-background/90 backdrop-blur-md border-b border-border' : 'bg-transparent',
          menuOpen && 'bg-transparent'
        )}
      >
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between">
          <button
            onClick={() => navigate({ name: 'home' })}
            className={cn('flex items-baseline gap-2 cursor-pointer group', dark ? 'text-ivory' : 'text-foreground', menuOpen && 'text-ivory')}
            aria-label="ARCHORA home"
          >
            <span className="font-display text-xl md:text-2xl tracking-[0.18em] font-medium">ARCHORA</span>
            <span className="hidden md:block w-1.5 h-1.5 rounded-full bg-gold group-hover:scale-150 transition-transform" />
          </button>

          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
            {(['home', 'studio', 'portfolio', 'services'] as const).map((key) => {
              const map: Record<string, View> = {
                home: { name: 'home' },
                studio: { name: 'studio' },
                portfolio: { name: 'portfolio' },
                services: { name: 'services' },
              }
              return (
                <button
                  key={key}
                  onClick={() => navigate(map[key])}
                  className={cn(
                    'link-sweep text-[13px] font-medium tracking-wide cursor-pointer',
                    isActive(map[key]) && 'active',
                    dark ? 'text-ivory/90 hover:text-ivory' : 'text-foreground/80 hover:text-foreground',
                    menuOpen && 'text-ivory'
                  )}
                >
                  {t(key === 'services' ? 'nav.services' : `nav.${key === 'studio' ? 'studio' : key}`)}
                </button>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5 md:gap-3">
            <button
              onClick={() => navigate({ name: 'consultation' })}
              className={cn(
                'hidden md:inline-flex items-center px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] border transition-all duration-300 cursor-pointer',
                dark
                  ? 'border-ivory/40 text-ivory hover:bg-ivory hover:text-charcoal'
                  : 'border-charcoal/60 text-charcoal hover:bg-charcoal hover:text-ivory dark:border-gold dark:text-gold-soft dark:hover:bg-gold dark:hover:text-charcoal',
                menuOpen && 'hidden'
              )}
            >
              {t('nav.consultation')}
            </button>

            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className={cn('p-2.5 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold tracking-wider', dark ? 'text-ivory/80 hover:text-ivory' : 'text-foreground/70 hover:text-foreground')}
              aria-label="Switch language"
              title="EN / বাংলা"
            >
              <Globe size={16} />
              <span className="hidden sm:inline">{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>

            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className={cn('p-2.5 transition-colors cursor-pointer', dark ? 'text-ivory/80 hover:text-ivory' : 'text-foreground/70 hover:text-foreground')}
              aria-label="Toggle dark mode"
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.25em] cursor-pointer transition-colors',
                dark ? 'text-ivory' : 'text-foreground',
                menuOpen && 'text-ivory'
              )}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <span className="flex flex-col gap-[5px]"><span className="w-6 h-px bg-current" /><span className="w-6 h-px bg-current" /><span className="w-4 h-px bg-current" /></span>}
              <span className="hidden sm:inline">{menuOpen ? t('nav.close') : t('nav.menu')}</span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>{menuOpen && <FullscreenMenu onNavigate={navigate} />}</AnimatePresence>
    </>
  )
}

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return [scrolled, setScrolled] as const
}

function FullscreenMenu({ onNavigate }: { onNavigate: (v: View) => void }) {
  const t = useT()
  const { setMenuOpen, lang, navigate } = useApp()

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const groups: { key: string; title: string; titleBn: string }[] = [
    { key: 'primary', title: 'Studio', titleBn: 'স্টুডিও' },
    { key: 'services', title: 'Services', titleBn: 'সেবা' },
    { key: 'discover', title: 'Discover', titleBn: 'আরও' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-40 bg-charcoal text-ivory overflow-y-auto grain"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 pt-28 md:pt-36 pb-16">
        <div className="grid md:grid-cols-3 gap-10 md:gap-16">
          {groups.map((group, gi) => (
            <motion.div
              key={group.key}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + gi * 0.08, duration: 0.6 }}
            >
              <p className="eyebrow text-gold mb-6">{lang === 'bn' ? group.titleBn : group.title}</p>
              <ul className="space-y-1">
                {NAV_ITEMS.filter((n) => n.group === group.key).map((item) => (
                  <li key={`${item.group}-${item.label}`}>
                    <button
                      onClick={() => {
                        onNavigate(item.view)
                        setMenuOpen(false)
                      }}
                      className="group flex items-center justify-between w-full py-2.5 text-left cursor-pointer"
                    >
                      <span className="font-display text-xl md:text-2xl font-light text-ivory/85 group-hover:text-gold-soft group-hover:translate-x-1 transition-all duration-300">
                        {lang === 'bn' ? item.labelBn : item.label}
                      </span>
                      <ChevronRight size={16} className="text-gold opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="mt-14 md:mt-20 pt-8 border-t border-ivory/15 flex flex-col md:flex-row md:items-center gap-6 justify-between"
        >
          <div className="flex flex-wrap gap-3">
            <MenuAction label={t('nav.consultation')} onClick={() => { navigate({ name: 'consultation' }); setMenuOpen(false) }} />
            <MenuAction label={t('nav.clientPortal')} onClick={() => { navigate({ name: 'client' }); setMenuOpen(false) }} />
            <MenuAction label={t('nav.admin')} onClick={() => { navigate({ name: 'admin' }); setMenuOpen(false) }} />
          </div>
          <p className="text-ivory/50 text-sm tracking-wide">{t('brand.tagline')}</p>
        </motion.div>
      </div>
    </motion.div>
  )
}

function MenuAction({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-6 py-3 border border-gold/50 text-gold-soft text-xs font-semibold uppercase tracking-[0.22em] hover:bg-gold hover:text-charcoal transition-all cursor-pointer"
    >
      {label}
    </button>
  )
}
