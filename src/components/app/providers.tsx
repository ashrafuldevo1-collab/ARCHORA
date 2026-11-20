'use client'

import { useEffect, useState, ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useApp } from '@/lib/store'

export function Providers({ children }: { children: ReactNode }) {
  const [qc] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
        },
      })
  )

  const syncFromHash = useApp((s) => s.syncFromHash)
  const lang = useApp((s) => s.lang)
  const theme = useApp((s) => s.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    document.body.classList.toggle('lang-bn', lang === 'bn')
  }, [lang])

  // Hash routing: back/forward + initial deep link
  useEffect(() => {
    syncFromHash()
    const onPop = () => syncFromHash()
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onPop)
    }
  }, [syncFromHash])

  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>
}
