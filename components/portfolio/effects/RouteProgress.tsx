'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

/**
 * Thin accent bar at the top while the next page loads. The App Router has no route events,
 * so it starts on a click of an internal link (or the `route:start` event) and finishes when
 * the URL changes. It only shows after 120ms, so instant navigations never flash it.
 */
export function RouteProgress() {
  const pathname = usePathname()
  const search = useSearchParams()
  const barRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const clear = () => {
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = []
    }
    const start = () => {
      clear()
      bar.className = 'route-progress'
      timers.current.push(window.setTimeout(() => (bar.className = 'route-progress is-loading'), 120))
      // Safety net: never leave the bar hanging if navigation is cancelled.
      timers.current.push(window.setTimeout(() => (bar.className = 'route-progress'), 10000))
    }
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      // Same page (hash jump or identical URL): nothing to load.
      if (url.pathname === location.pathname && url.search === location.search) return
      if (url.pathname.startsWith('/admin')) return
      start()
    }
    document.addEventListener('click', onClick)
    window.addEventListener('route:start', start)
    return () => {
      clear()
      document.removeEventListener('click', onClick)
      window.removeEventListener('route:start', start)
    }
  }, [])

  // URL changed: finish the bar.
  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    if (!bar.classList.contains('is-loading')) {
      bar.className = 'route-progress'
      return
    }
    bar.className = 'route-progress is-done'
    timers.current.push(window.setTimeout(() => (bar.className = 'route-progress'), 450))
  }, [pathname, search])

  return <div ref={barRef} className="route-progress" aria-hidden="true" />
}
