'use client'

import { useEffect } from 'react'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { Header } from '@/components/app/header'
import { Footer } from '@/components/app/footer'
import { HomeView } from '@/components/views/home'
import {
  AboutView, StudioView, TeamView, ServicesView, ServiceDetailView, ProcessView, MaterialsView,
} from '@/components/views/studio'
import {
  PortfolioView, ProjectDetailView, BeforeAfterView, TestimonialsView, JournalView, ArticleView, CareersView,
} from '@/components/views/portfolio'
import {
  ConsultationView, ContactView, FaqView, PrivacyView, TermsView, QuotationTokenView,
} from '@/components/views/comms'
import { AdminView } from '@/components/admin/admin-dashboard'
import { ClientPortalView } from '@/components/client/client-portal'

function ViewRouter() {
  const view = useApp((s) => s.view)
  switch (view.name) {
    case 'about': return <AboutView />
    case 'studio': return <StudioView />
    case 'team': return <TeamView />
    case 'services': return <ServicesView />
    case 'service': return <ServiceDetailView />
    case 'portfolio': return <PortfolioView />
    case 'project': return <ProjectDetailView />
    case 'before-after': return <BeforeAfterView />
    case 'process': return <ProcessView />
    case 'materials': return <MaterialsView />
    case 'testimonials': return <TestimonialsView />
    case 'journal': return <JournalView />
    case 'article': return <ArticleView />
    case 'careers': return <CareersView />
    case 'consultation': return <ConsultationView />
    case 'contact': return <ContactView />
    case 'faq': return <FaqView />
    case 'privacy': return <PrivacyView />
    case 'terms': return <TermsView />
    case 'admin': return <AdminView />
    case 'client': return <ClientPortalView />
    case 'quotation': return <QuotationTokenView />
    default: return <HomeView />
  }
}

export default function Page() {
  const view = useApp((s) => s.view)
  const t = useT()
  const isAppView = view.name === 'admin' || view.name === 'client' || view.name === 'quotation'

  // Dynamic document title per view
  useEffect(() => {
    const titles: Record<string, string> = {
      home: 'ARCHORA — Spaces Designed to Inspire.',
      portfolio: `Portfolio — ARCHORA`,
      journal: `Journal — ARCHORA`,
      admin: `Admin — ARCHORA`,
      client: `Client Portal — ARCHORA`,
    }
    document.title = titles[view.name] || `ARCHORA — ${t('brand.tagline')}`
  }, [view.name, t])

  if (isAppView) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <main className="flex-1">
          <ViewRouter />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1" role="main">
        <ViewRouter />
      </main>
      <Footer />
    </div>
  )
}
