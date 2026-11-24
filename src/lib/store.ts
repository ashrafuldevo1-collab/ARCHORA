'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type View =
  | { name: 'home' }
  | { name: 'about' }
  | { name: 'studio' }
  | { name: 'team' }
  | { name: 'services' }
  | { name: 'service'; slug: string }
  | { name: 'portfolio' }
  | { name: 'project'; slug: string }
  | { name: 'before-after' }
  | { name: 'process' }
  | { name: 'materials' }
  | { name: 'testimonials' }
  | { name: 'journal' }
  | { name: 'article'; slug: string }
  | { name: 'careers' }
  | { name: 'consultation' }
  | { name: 'contact' }
  | { name: 'faq' }
  | { name: 'privacy' }
  | { name: 'terms' }
  | { name: 'admin' }
  | { name: 'client' }
  | { name: 'quotation'; token: string }

export type Lang = 'en' | 'bn'
export type ThemeMode = 'light' | 'dark'

function viewToHash(view: View): string {
  switch (view.name) {
    case 'home': return '#/'
    case 'service': return `#/service/${view.slug}`
    case 'project': return `#/project/${view.slug}`
    case 'article': return `#/journal/${view.slug}`
    case 'quotation': return `#/quotation/${view.token}`
    default: return `#/${view.name}`
  }
}

function hashToView(hash: string): View {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [a, b] = parts
  switch (a) {
    case undefined: return { name: 'home' }
    case 'service': return b ? { name: 'service', slug: b } : { name: 'services' }
    case 'project': return b ? { name: 'project', slug: b } : { name: 'portfolio' }
    case 'journal': return b ? { name: 'article', slug: b } : { name: 'journal' }
    case 'quotation': return b ? { name: 'quotation', token: b } : { name: 'home' }
    case 'about': case 'studio': case 'team': case 'services': case 'portfolio':
    case 'before-after': case 'process': case 'materials': case 'testimonials':
    case 'careers': case 'consultation': case 'contact': case 'faq':
    case 'privacy': case 'terms': case 'admin': case 'client':
      return { name: a } as View
    default: return { name: 'home' }
  }
}

interface AppState {
  view: View
  lang: Lang
  theme: ThemeMode
  menuOpen: boolean
  navigate: (view: View) => void
  setLang: (l: Lang) => void
  setTheme: (t: ThemeMode) => void
  setMenuOpen: (open: boolean) => void
  syncFromHash: () => void
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      view: { name: 'home' },
      lang: 'en',
      theme: 'light',
      menuOpen: false,
      navigate: (view) => {
        const h = viewToHash(view)
        if (typeof window !== 'undefined' && window.location.hash !== h) {
          window.history.pushState(null, '', h)
        }
        set({ view, menuOpen: false })
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      },
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => {
        set({ theme })
        if (typeof window !== 'undefined') {
          document.documentElement.classList.toggle('dark', theme === 'dark')
        }
      },
      setMenuOpen: (menuOpen) => set({ menuOpen }),
      syncFromHash: () => {
        if (typeof window === 'undefined') return
        const v = hashToView(window.location.hash)
        const prev = useApp.getState().view
        set({ view: v, menuOpen: false })
        // Scroll to top whenever the view actually changes (hash link, back/forward)
        if (JSON.stringify(prev) !== JSON.stringify(v)) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
        }
      },
    }),
    {
      name: 'archora-prefs',
      partialize: (s) => ({ lang: s.lang, theme: s.theme }) as AppState,
    }
  )
)
