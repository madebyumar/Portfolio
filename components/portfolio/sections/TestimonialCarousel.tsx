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
  const touchX = useRef<number | null>(null)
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
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
      }}
    >
      <figure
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
