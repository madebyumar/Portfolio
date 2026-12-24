'use client'

import { useEffect, useRef, useState } from 'react'

const R = 20
const C = 2 * Math.PI * R

/** Floating back-to-top button whose ring fills with scroll progress. */
export function ScrollTopRing() {
  const [shown, setShown] = useState(false)
  const ringRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      const p = max > 0 ? h.scrollTop / max : 0
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(C * (1 - p))
      setShown(h.scrollTop > window.innerHeight * 1.2)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <button
      type="button"
      className={`scroll-top-ring${shown ? ' is-shown' : ''}`}
      aria-label="Back to top"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={R} className="track" />
        <circle
          ref={ringRef}
          cx="24"
          cy="24"
          r={R}
          className="bar"
          style={{ strokeDasharray: C, strokeDashoffset: C }}
        />
      </svg>
      <span aria-hidden="true">↑</span>
    </button>
  )
}
