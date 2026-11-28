'use client'

import { useState } from 'react'
import { useApp, type View } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { ArrowRight, Instagram, Linkedin, Globe } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

const SERVICE_LINKS: { label: string; labelBn: string; view: View }[] = [
  { label: 'Architecture Services', labelBn: 'স্থাপত্য সেবা', view: { name: 'service', slug: 'architecture' } },
  { label: 'Interior Design', labelBn: 'ইন্টেরিয়র ডিজাইন', view: { name: 'service', slug: 'interior' } },
  { label: 'Residential Design', labelBn: 'আবাসিক ডিজাইন', view: { name: 'service', slug: 'residential' } },
  { label: 'Commercial Design', labelBn: 'বাণিজ্যিক ডিজাইন', view: { name: 'service', slug: 'commercial' } },
  { label: 'Landscape Design', labelBn: 'ল্যান্ডস্কেপ ডিজাইন', view: { name: 'service', slug: 'landscape' } },
  { label: '3D Visualization', labelBn: 'থ্রিডি ভিজ্যুয়ালাইজেশন', view: { name: 'service', slug: 'visualization' } },
]

export function Footer() {
  const t = useT()
  const { navigate, lang } = useApp()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)

  const companyLinks: { label: string; labelBn: string; view: View }[] = [
    { label: t('nav.about'), labelBn: t('nav.about'), view: { name: 'about' } },
    { label: t('nav.team'), labelBn: t('nav.team'), view: { name: 'team' } },
    { label: t('nav.journal'), labelBn: t('nav.journal'), view: { name: 'journal' } },
    { label: t('nav.careers'), labelBn: t('nav.careers'), view: { name: 'careers' } },
    { label: t('nav.clientPortal'), labelBn: t('nav.clientPortal'), view: { name: 'client' } },
    { label: t('nav.admin'), labelBn: t('nav.admin'), view: { name: 'admin' } },
  ]

  const legalLinks: { label: string; labelBn: string; view: View }[] = [
    { label: t('footer.privacy'), labelBn: t('footer.privacy'), view: { name: 'privacy' } },
    { label: t('footer.terms'), labelBn: t('footer.terms'), view: { name: 'terms' } },
    { label: t('footer.faq'), labelBn: t('footer.faq'), view: { name: 'faq' } },
  ]

  const subscribe = async () => {
    if (subscribing) return
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast({ title: 'Please enter a valid email', variant: 'destructive' })
      return
    }
    setSubscribing(true)
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        toast({ title: data.error || 'Subscription failed', variant: 'destructive' })
        return
      }
      setEmail('')
      toast({ title: t('footer.subscribed'), description: data.message })
    } catch {
      toast({ title: 'Network error — please try again', variant: 'destructive' })
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <footer className="mt-auto bg-charcoal text-ivory grain relative" role="contentinfo">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 pt-16 md:pt-24 pb-8">
        {/* Top: giant wordmark + CTA */}
        <div className="flex flex-col lg:flex-row justify-between gap-10 pb-12 md:pb-16 border-b border-ivory/10">
          <div>
            <button onClick={() => navigate({ name: 'home' })} className="font-display text-5xl md:text-7xl tracking-[0.12em] font-light cursor-pointer hover:text-gold-soft transition-colors" aria-label="ARCHORA home">
              ARCHORA
            </button>
            <p className="mt-3 text-ivory/60 tracking-wide text-sm md:text-base">{t('brand.tagline')}</p>
          </div>
          <div className="max-w-sm w-full">
            <p className="eyebrow text-gold mb-3">{t('footer.newsletter')}</p>
            <p className="text-sm text-ivory/60 mb-4">{t('footer.newsletterDesc')}</p>
            <div className="flex border border-ivory/25 focus-within:border-gold transition-colors">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('footer.emailPlaceholder')}
                className="flex-1 bg-transparent px-4 py-3 text-sm text-ivory placeholder:text-ivory/40 outline-none"
                aria-label={t('footer.emailPlaceholder')}
              />
              <button onClick={subscribe} disabled={subscribing} className="px-5 text-gold hover:text-gold-soft disabled:opacity-50 cursor-pointer transition-colors" aria-label={t('footer.subscribe')}>
                <ArrowRight size={18} className={subscribing ? 'animate-pulse' : ''} />
              </button>
            </div>
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-10 md:py-14">
          <div>
            <p className="eyebrow text-gold mb-5">{t('footer.studios')}</p>
            <address className="not-italic space-y-4 text-sm text-ivory/65 leading-relaxed">
              <div>
                <strong className="text-ivory/85 font-medium block">Dhaka</strong>
                House 27, Road 11, Banani,<br />Dhaka 1213, Bangladesh
              </div>
              <div>
                <strong className="text-ivory/85 font-medium block">Dubai</strong>
                Level 14, Boulevard Plaza,<br />Downtown Dubai, UAE
              </div>
              <div>
                <strong className="text-ivory/85 font-medium block">London</strong>
                48 Perren Street, Camden,<br />London NW5, UK
              </div>
            </address>
          </div>
          <div>
            <p className="eyebrow text-gold mb-5">{t('footer.services')}</p>
            <ul className="space-y-2.5">
              {SERVICE_LINKS.map((l) => (
                <li key={l.view.name === 'service' ? l.view.slug : l.label}>
                  <button onClick={() => navigate(l.view)} className="text-sm text-ivory/65 hover:text-gold-soft transition-colors cursor-pointer link-sweep">
                    {lang === 'bn' ? l.labelBn : l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-gold mb-5">{t('footer.company')}</p>
            <ul className="space-y-2.5">
              {companyLinks.map((l) => (
                <li key={l.label}>
                  <button onClick={() => navigate(l.view)} className="text-sm text-ivory/65 hover:text-gold-soft transition-colors cursor-pointer link-sweep">
                    {lang === 'bn' ? l.labelBn : l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-gold mb-5">{t('footer.legal')}</p>
            <ul className="space-y-2.5">
              {legalLinks.map((l) => (
                <li key={l.label}>
                  <button onClick={() => navigate(l.view)} className="text-sm text-ivory/65 hover:text-gold-soft transition-colors cursor-pointer link-sweep">
                    {lang === 'bn' ? l.labelBn : l.label}
                  </button>
                </li>
              ))}
            </ul>
            <p className="eyebrow text-gold mt-8 mb-4">{t('contact.follow')}</p>
            <div className="flex gap-3">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2.5 border border-ivory/20 hover:border-gold hover:text-gold-soft transition-all" aria-label="Instagram">
                <Instagram size={16} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="p-2.5 border border-ivory/20 hover:border-gold hover:text-gold-soft transition-all" aria-label="LinkedIn">
                <Linkedin size={16} />
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="p-2.5 border border-ivory/20 hover:border-gold hover:text-gold-soft transition-all" aria-label="Pinterest">
                <Globe size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Contact strip */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-10 justify-between py-6 border-t border-ivory/10 text-sm">
          <a href="mailto:studio@archora.design" className="text-ivory/70 hover:text-gold-soft transition-colors">studio@archora.design</a>
          <a href="tel:+8801711000000" className="text-ivory/70 hover:text-gold-soft transition-colors">+880 1711 000 000</a>
          <span className="text-ivory/50">{t('contact.hoursValue')}</span>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row gap-2 justify-between items-start md:items-center pt-6 text-xs text-ivory/45">
          <p>{t('footer.rights')}</p>
          <p className="tracking-wider">PROJ-09 · ARCHORA — {t('footer.developed')}</p>
        </div>
      </div>
    </footer>
  )
}
