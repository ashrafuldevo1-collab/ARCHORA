'use client'

import { useEffect, useRef, useState, useCallback, ReactNode } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, MoveHorizontal } from 'lucide-react'
import { cn } from '@/lib/utils'

// ─────────────────── Fetch helper ───────────────────

export async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options?.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...options?.headers,
    },
    credentials: 'same-origin',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`)
  return data as T
}

// ─────────────────── Reveal (scroll entrance) ───────────────────

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  once = true,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  once?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ─────────────────── Editorial text bits ───────────────────

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('eyebrow text-gold-deep dark:text-gold-soft', className)}>{children}</p>
}

export function SectionHeading({
  eyebrow,
  title,
  desc,
  align = 'left',
  dark = false,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  desc?: ReactNode
  align?: 'left' | 'center'
  dark?: boolean
  className?: string
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <Reveal>
          <Eyebrow className={align === 'center' ? 'text-center' : ''}>{eyebrow}</Eyebrow>
        </Reveal>
      )}
      <Reveal delay={0.08}>
        <h2
          className={cn(
            'font-display text-4xl md:text-5xl lg:text-6xl font-light leading-[1.08] mt-4 tracking-tight',
            dark ? 'text-ivory' : 'text-foreground'
          )}
        >
          {title}
        </h2>
      </Reveal>
      {desc && (
        <Reveal delay={0.16}>
          <p className={cn('mt-5 text-base md:text-lg leading-relaxed', dark ? 'text-foreground/70' : 'text-muted-foreground')}>
            {desc}
          </p>
        </Reveal>
      )}
    </div>
  )
}

export function ArrowLink({
  children,
  onClick,
  className,
  dark = false,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  dark?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] link-sweep cursor-pointer',
        dark ? 'text-gold-soft' : 'text-gold-deep',
        className
      )}
    >
      {children}
      <span className="transition-transform duration-500 group-hover:translate-x-1.5">→</span>
    </button>
  )
}

export function GoldButton({
  children,
  onClick,
  className,
  type = 'button',
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-3 bg-charcoal dark:bg-gold text-ivory dark:text-charcoal px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.22em] transition-all duration-500 hover:bg-gold dark:hover:bg-gold-soft hover:text-charcoal disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed',
        className
      )}
    >
      {children}
    </button>
  )
}

// ─────────────────── Animated counter ───────────────────

export function Counter({ value, suffix = '', duration = 1800 }: { value: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start: number | null = null
    let raf: number
    const step = (ts: number) => {
      if (start === null) start = ts
      const p = Math.min((ts - start) / duration, 1)
      setDisplay(Math.round(value * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration])

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  )
}

// ─────────────────── Lightbox (fullscreen gallery viewer) ───────────────────

export interface LightboxImage {
  url: string
  caption?: string | null
}

export function Lightbox({
  images,
  index,
  open,
  onClose,
}: {
  images: LightboxImage[]
  index: number
  open: boolean
  onClose: () => void
}) {
  const [current, setCurrent] = useState(index)
  const [zoomed, setZoomed] = useState(false)
  // Derive-state-during-render pattern (no cascading effect)
  const [prevKey, setPrevKey] = useState<number | null>(null)
  const key = open ? index : null
  if (key !== prevKey) {
    setPrevKey(key)
    if (open) setCurrent(index)
    setZoomed(false)
  }

  const go = useCallback(
    (dir: 1 | -1) => {
      setZoomed(false)
      setCurrent((c) => (c + dir + images.length) % images.length)
    },
    [images.length]
  )

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key.toLowerCase() === 'z') setZoomed((z) => !z)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, go, onClose])

  return (
    <AnimatePresence>
      {open && images.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/95 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between px-5 md:px-8 py-4 text-white/80">
            <span className="text-xs tracking-[0.25em] font-medium">
              {current + 1} / {images.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoomed((z) => !z)}
                className="p-2.5 hover:bg-white/10 transition-colors cursor-pointer"
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              >
                {zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
              </button>
              <button onClick={onClose} className="p-2.5 hover:bg-white/10 transition-colors cursor-pointer" aria-label="Close viewer">
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Image */}
          <div
            className="relative flex-1 flex items-center justify-center overflow-hidden px-4 md:px-16"
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose()
            }}
          >
            <button
              onClick={() => go(-1)}
              className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-10 p-3 text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft size={28} />
            </button>
            <motion.img
              key={current}
              src={images[current].url}
              alt={images[current].caption || 'ARCHORA project image'}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              onClick={() => setZoomed((z) => !z)}
              className={cn(
                'max-w-full object-contain select-none cursor-zoom-in',
                zoomed ? 'max-w-none w-auto h-auto cursor-zoom-out scale-150 transition-transform duration-300 overflow-auto' : 'max-h-full transition-transform duration-300'
              )}
            />
            <button
              onClick={() => go(1)}
              className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-10 p-3 text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight size={28} />
            </button>
          </div>

          {/* Caption + thumbnails */}
          <div className="px-5 md:px-8 py-4">
            {images[current].caption && (
              <p className="text-center text-sm text-white/70 mb-3">{images[current].caption}</p>
            )}
            <div className="flex gap-2 justify-center overflow-x-auto scroll-hidden pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setZoomed(false)
                    setCurrent(i)
                  }}
                  className={cn(
                    'shrink-0 w-14 h-14 md:w-16 md:h-16 overflow-hidden cursor-pointer transition-all',
                    i === current ? 'ring-2 ring-gold opacity-100' : 'opacity-40 hover:opacity-80'
                  )}
                  aria-label={`Go to image ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─────────────────── Before/After comparison slider ───────────────────

export function BeforeAfterSlider({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  className,
  heightClass = 'h-[420px] md:h-[560px]',
}: {
  before: string
  after: string
  beforeLabel?: string
  afterLabel?: string
  className?: string
  heightClass?: string
}) {
  const [pos, setPos] = useState(50)
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const update = useCallback((clientX: number) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const p = ((clientX - rect.left) / rect.width) * 100
    setPos(Math.min(96, Math.max(4, p)))
  }, [])

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (dragging.current) update(e.clientX)
    }
    const up = () => (dragging.current = false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [update])

  return (
    <div
      ref={ref}
      className={cn('relative select-none overflow-hidden cursor-ew-resize touch-none', heightClass, className)}
      onPointerDown={(e) => {
        dragging.current = true
        update(e.clientX)
      }}
      role="slider"
      aria-valuenow={Math.round(pos)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Before and after comparison"
    >
      {/* After image (base layer) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={afterLabel} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      {/* Before image clipped via clip-path (no ref access during render) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt={beforeLabel} className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      </div>

      {/* Handle */}
      <div className="absolute top-0 bottom-0 w-px bg-white shadow-[0_0_20px_rgba(0,0,0,0.5)]" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-charcoal shadow-xl">
          <MoveHorizontal size={18} />
        </div>
      </div>

      <span className="absolute bottom-4 left-4 bg-black/55 text-white text-[10px] md:text-xs tracking-[0.25em] uppercase px-3 py-1.5 backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="absolute bottom-4 right-4 bg-gold/90 text-charcoal text-[10px] md:text-xs tracking-[0.25em] uppercase px-3 py-1.5 backdrop-blur-sm">
        {afterLabel}
      </span>
    </div>
  )
}

// ─────────────────── Infinite marquee ───────────────────

export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const doubled = [...items, ...items]
  return (
    <div className={cn('overflow-hidden', className)}>
      <div className="marquee-track flex whitespace-nowrap gap-12 w-max">
        {doubled.map((item, i) => (
          <span key={i} className="font-display text-2xl md:text-4xl font-light text-gold-deep/70 dark:text-gold-soft/60 flex items-center gap-12">
            {item}
            <span className="text-gold text-xl">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

// ─────────────────── Status pill ───────────────────

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const map: Record<string, string> = {
    COMPLETED: 'bg-emerald-900/10 text-emerald-800 dark:text-emerald-300 dark:bg-emerald-400/10',
    ONGOING: 'bg-gold/15 text-gold-deep dark:text-gold-soft',
    UPCOMING: 'bg-muted text-muted-foreground',
    PENDING: 'bg-muted text-muted-foreground',
    APPROVED: 'bg-emerald-900/10 text-emerald-800 dark:text-emerald-300 dark:bg-emerald-400/10',
    SCHEDULED: 'bg-gold/15 text-gold-deep dark:text-gold-soft',
    REJECTED: 'bg-destructive/10 text-destructive',
    DRAFT: 'bg-muted text-muted-foreground',
    SENT: 'bg-gold/15 text-gold-deep dark:text-gold-soft',
    VIEWED: 'bg-charcoal/5 dark:bg-white/10 text-foreground',
    ACCEPTED: 'bg-emerald-900/10 text-emerald-800 dark:text-emerald-300 dark:bg-emerald-400/10',
    DECLINED: 'bg-destructive/10 text-destructive',
    EXPIRED: 'bg-muted text-muted-foreground',
    IN_PROGRESS: 'bg-gold/15 text-gold-deep dark:text-gold-soft',
  }
  const labels: Record<string, string> = {
    IN_PROGRESS: 'In Progress',
  }
  return (
    <span className={cn('inline-block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]', map[status] || 'bg-muted text-muted-foreground', className)}>
      {labels[status] || status.replace(/_/g, ' ')}
    </span>
  )
}

// ─────────────────── Page loader ───────────────────

export function PageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-32">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border border-gold/30 border-t-gold rounded-full animate-spin" />
        <span className="eyebrow text-muted-foreground">{label}</span>
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, desc }: { icon?: ReactNode; title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {icon && <div className="text-gold mb-4">{icon}</div>}
      <p className="font-display text-2xl text-foreground/70">{title}</p>
      {desc && <p className="mt-2 text-sm text-muted-foreground max-w-sm">{desc}</p>}
    </div>
  )
}
