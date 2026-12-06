'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { readConsent } from '@/lib/analytics/consent'

function sessionId() {
  try {
    return sessionStorage.getItem('umar-visit-sid') || ''
  } catch {
    return ''
  }
}

function post(payload: Record<string, unknown>) {
  void fetch('/api/analytics/heatmap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {})
}

export function HeatmapTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return
    if (readConsent() !== 'granted') return

    let lastScrollSent = 0
    let lastClickAt = 0

    const onClick = (e: MouseEvent) => {
      const now = Date.now()
      if (now - lastClickAt < 400) return
      lastClickAt = now
      const doc = document.documentElement
      const w = Math.max(doc.scrollWidth, window.innerWidth)
      const h = Math.max(doc.scrollHeight, window.innerHeight)
      if (!w || !h) return
      const xPct = ((e.pageX || 0) / w) * 100
      const yPct = ((e.pageY || 0) / h) * 100
      post({
        eventType: 'click',
        path: pathname,
        sessionId: sessionId(),
        xPct,
        yPct,
        viewportW: window.innerWidth,
        viewportH: window.innerHeight,
      })
    }

    const onScroll = () => {
      const now = Date.now()
      if (now - lastScrollSent < 1500) return
      lastScrollSent = now
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - window.innerHeight
      const scrollPct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 100
      post({
        eventType: 'scroll',
        path: pathname,
        sessionId: sessionId(),
        scrollPct,
        viewportW: window.innerWidth,
        viewportH: window.innerHeight,
      })
    }

    window.addEventListener('click', onClick, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onScroll)
    }
  }, [pathname])

  return null
}
