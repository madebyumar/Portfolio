'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { MediaImage } from '../shared/MediaImage'
import type { TestimonialItem } from './TestimonialsSection'

const AUTOPLAY_MS = 7000

function initialsOf(t: TestimonialItem) {
  if (t.initials) return t.initials
  return t.author
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-z]/g, '')[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function Stars({ rating }: { rating: number }) {
  const r = Math.max(0, Math.min(5, Math.round(rating)))
  return (
    <div className="tq-stars" role="img" aria-label={`Rated ${r} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= r ? 'is-on' : ''} aria-hidden="true">
          ★
        </span>
      ))}
    </div>
  )
}

/** Swipeable, auto-advancing testimonial carousel that pauses on hover, focus and hidden tabs. */
export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [dir, setDir] = useState<1 | -1>(1)
  // Drag state lives in a ref: the slide follows the finger without re-rendering each move.
  const drag = useRef<{ x: number; y: number; t: number; dx: number; v: number; axis: '' | 'x' | 'y' } | null>(null)
  const slideRef = useRef<HTMLElement>(null)
  const count = items.length

  const go = useCallback(
    (next: number, direction: 1 | -1) => {
      setDir(direction)
      setIndex(((next % count) + count) % count)
    },
    [count]
  )

  useEffect(() => {
    if (paused || count < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setTimeout(() => {
      if (!document.hidden) go(index + 1, 1)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(t)
  }, [index, paused, count, go])

  if (count === 0) return null
  const t = items[index]

  return (
    <div
      className="tq"
      data-reveal
      role="region"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1, 1)
        if (e.key === 'ArrowLeft') go(index - 1, -1)
      }}
      onTouchStart={(e) => {
        drag.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now(), dx: 0, v: 0, axis: '' }
        setPaused(true)
      }}
      onTouchMove={(e) => {
        const d = drag.current
        const el = slideRef.current
        if (!d || !el || count < 2) return
        const dx = e.touches[0].clientX - d.x
        const dy = e.touches[0].clientY - d.y
        // Decide once whether this is a horizontal swipe or a page scroll.
        if (!d.axis && Math.hypot(dx, dy) > 8) d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (d.axis !== 'x') return
        const now = performance.now()
        d.v = (dx - d.dx) / Math.max(1, now - d.t)
        d.t = now
        d.dx = dx
        el.style.transition = 'none'
        el.style.transform = `translateX(${dx * 0.9}px) rotate(${dx * 0.01}deg)`
        el.style.opacity = String(1 - Math.min(Math.abs(dx) / 600, 0.4))
      }}
      onTouchEnd={() => {
        const d = drag.current
        const el = slideRef.current
        drag.current = null
        setPaused(false)
        if (!d || !el || d.axis !== 'x') return
        el.style.transition = 'transform var(--dur) var(--ease-out), opacity var(--dur) var(--ease-out)'
        el.style.transform = ''
        el.style.opacity = ''
        // A quick flick counts even when the distance is short (momentum).
        if (Math.abs(d.dx) > 60 || Math.abs(d.v) > 0.45) go(index + (d.dx < 0 ? 1 : -1), d.dx < 0 ? 1 : -1)
      }}
    >
      <figure
        ref={slideRef}
        key={index}
        className={`tq-slide ${dir === 1 ? 'from-right' : 'from-left'}`}
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${count}`}
      >
        <div className="tq-top">
          <span className="tq-mark" aria-hidden="true">
            &ldquo;
          </span>
          {t.rating ? <Stars rating={t.rating} /> : null}
        </div>
        <blockquote>{t.quote}</blockquote>
        <figcaption>
          <span className="tq-avatar">
            {t.photo_url ? (
              <MediaImage src={t.photo_url} alt="" fill sizes="56px" style={{ objectFit: 'cover' }} />
            ) : (
              initialsOf(t)
            )}
          </span>
          <span>
            <strong>{t.author}</strong>
            <small>{[t.role_title, t.company].filter(Boolean).join(' · ')}</small>
          </span>
        </figcaption>
      </figure>

      {count > 1 && (
        <div className="tq-controls">
          <button type="button" aria-label="Previous testimonial" onClick={() => go(index - 1, -1)}>
            ←
          </button>
          <div className="tq-dots">
            {items.map((item, i) => (
              <button
                key={item.id || i}
                type="button"
                aria-label={`Show testimonial ${i + 1}`}
                aria-current={i === index}
                className={i === index ? 'is-on' : ''}
                onClick={() => go(i, i > index ? 1 : -1)}
              >
                {i === index && !paused ? <span style={{ animationDuration: `${AUTOPLAY_MS}ms` }} /> : null}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Next testimonial" onClick={() => go(index + 1, 1)}>
            →
          </button>
        </div>
      )}
    </div>
  )
}
