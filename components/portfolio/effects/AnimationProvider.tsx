'use client'

import React, { Suspense, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'
import { setupInteractions } from './interactions'
import { ScrollTopRing } from './ScrollTopRing'
import { RouteProgress } from './RouteProgress'

const PublicPalette = dynamic(() => import('./PublicPalette').then((m) => m.PublicPalette), { ssr: false })
const ExitIntent = dynamic(() => import('./ExitIntent').then((m) => m.ExitIntent), { ssr: false })

export function AnimationProvider({ children, bookingUrl }: { children: React.ReactNode; bookingUrl?: string }) {
  const pathname = usePathname()
  const firstPath = useRef(pathname)
  const isAdmin = Boolean(pathname?.startsWith('/admin'))

  useEffect(() => {
    if (isAdmin) return
    // Wait for an idle moment so these listeners never add to hydration / first-input work.
    let cleanup: (() => void) | undefined
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    const start = () => {
      cleanup = setupInteractions()
    }
    const id = win.requestIdleCallback ? win.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 800)
    return () => {
      if (win.cancelIdleCallback) win.cancelIdleCallback(id)
      else window.clearTimeout(id)
      cleanup?.()
    }
  }, [isAdmin])

  // Soft fade between public pages; skipped on the first load so LCP is never delayed.
  useEffect(() => {
    if (pathname === firstPath.current || pathname?.startsWith('/admin')) return
    firstPath.current = ''
    const main = document.getElementById('main-content')
    if (!main) return
    main.classList.remove('page-enter')
    void main.offsetWidth
    main.classList.add('page-enter')
    const done = () => main.classList.remove('page-enter')
    main.addEventListener('animationend', done, { once: true })
    return () => main.removeEventListener('animationend', done)
  }, [pathname])

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (pathname?.startsWith('/admin')) return

    // 1. SCROLL REVEAL OBSERVER
    // Track scroll speed: when someone flings down the page, content appears at once instead
    // of fading in behind them (which reads as blank sections).
    let lastY = window.scrollY
    let lastT = performance.now()
    let speed = 0
    const onScrollSpeed = () => {
      const now = performance.now()
      const dt = now - lastT
      if (dt > 0) speed = Math.abs(window.scrollY - lastY) / dt
      lastY = window.scrollY
      lastT = now
    }
    window.addEventListener('scroll', onScrollSpeed, { passive: true })

    const seen = new WeakSet<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        const fast = speed > 2.2 && performance.now() - lastT < 120
        for (const e of entries) {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement
            if (fast) {
              el.classList.add('rv-instant')
            } else {
              // Staggers are kept short so a section never waits on its last item.
              const delay = Math.min(Number(el.dataset.revealDelay || 0) * 0.6, 280)
              el.style.transitionDelay = `${delay}ms`
            }
            el.classList.add('rv-in')
            io.unobserve(el)
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -2% 0px' }
    )

    const observeReveals = () => {
      const els = document.querySelectorAll('[data-reveal]:not(.rv-in)')
      els.forEach((el) => {
        if (!seen.has(el)) {
          seen.add(el)
          io.observe(el)
        }
      })
    }

    // Reveal elements immediately in initial viewport
    const checkViewport = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight
      const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.rv-in)')
      els.forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top < vh + 50) {
          el.classList.add('rv-in')
        }
      })
    }

    observeReveals()
    checkViewport()

    // Items crossing the middle of the screen get .is-current (timeline years light up).
    const activeIo = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('is-current', e.isIntersecting)),
      { rootMargin: '-45% 0px -45% 0px' }
    )
    document.querySelectorAll('[data-scroll-active]').forEach((el) => activeIo.observe(el))

    // Batch DOM-change checks to one per frame; each check measures every pending reveal.
    let mutFrame = 0
    const mutObs = new MutationObserver(() => {
      if (mutFrame) return
      mutFrame = requestAnimationFrame(() => {
        mutFrame = 0
        observeReveals()
        checkViewport()
      })
    })
    mutObs.observe(document.body, { childList: true, subtree: true })

    // Also reveal immediately any element on initial load ticks
    setTimeout(() => { observeReveals(); checkViewport(); }, 50)
    setTimeout(() => { observeReveals(); checkViewport(); }, 250)
    setTimeout(() => { observeReveals(); checkViewport(); }, 600)

    // 2. MAGNETIC CURSOR EFFECT (HIGH-PERFORMANCE)
    const R = 100
    const S = 0.38
    let magRaf: number | null = null

    const handlePointerMove = (e: PointerEvent) => {
      if (magRaf) return
      magRaf = requestAnimationFrame(() => {
        magRaf = null
        const magEls = document.querySelectorAll<HTMLElement>('[data-magnetic]')
        magEls.forEach((el) => {
          const r = el.getBoundingClientRect()
          if (!r.width || !r.height) return
          const dx = e.clientX - (r.left + r.width / 2)
          const dy = e.clientY - (r.top + r.height / 2)
          const d = Math.hypot(dx, dy)
          if (d < R) {
            const tx = dx * S
            const ty = dy * S
            el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
            el.style.translate = `${tx}px ${ty}px`
            el.style.transition = 'transform 0.12s ease-out, translate 0.12s ease-out'
          } else {
            el.style.transform = 'translate3d(0, 0, 0)'
            el.style.translate = '0px 0px'
            el.style.transition = 'transform 0.28s ease-out, translate 0.28s ease-out'
          }
        })
      })
    }
    window.addEventListener('pointermove', handlePointerMove)

    // 3. LET'S TALK HEADLINE HOVER EFFECT
    const talk = document.getElementById('lets-talk')
    const handleTalkEnter = () => {
      if (talk) {
        talk.style.color = 'var(--accent)'
        talk.style.webkitTextStrokeColor = 'var(--accent)'
      }
    }
    const handleTalkLeave = () => {
      if (talk) {
        talk.style.color = 'transparent'
        talk.style.webkitTextStrokeColor = 'var(--ink)'
      }
    }
    if (talk) {
      talk.addEventListener('mouseenter', handleTalkEnter)
      talk.addEventListener('mouseleave', handleTalkLeave)
    }

    // 4. BACK TO TOP BUTTON
    const btt = document.getElementById('back-to-top')
    const handleBtt = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    if (btt) {
      btt.addEventListener('click', handleBtt)
    }

    return () => {
      io.disconnect()
      activeIo.disconnect()
      window.removeEventListener('scroll', onScrollSpeed)
      mutObs.disconnect()
      if (mutFrame) cancelAnimationFrame(mutFrame)
      window.removeEventListener('pointermove', handlePointerMove)
      if (magRaf) cancelAnimationFrame(magRaf)
      if (talk) {
        talk.removeEventListener('mouseenter', handleTalkEnter)
        talk.removeEventListener('mouseleave', handleTalkLeave)
      }
      if (btt) {
        btt.removeEventListener('click', handleBtt)
      }
    }
  }, [pathname])

  if (isAdmin) return <>{children}</>
  return (
    <>
      <Suspense fallback={null}>
        <RouteProgress />
      </Suspense>
      {children}
      <ScrollTopRing />
      <PublicPalette />
      <ExitIntent bookingUrl={bookingUrl} />
    </>
  )
}
