'use client'

import React, { useEffect, useRef, useState } from 'react'
import { MediaImage } from '../shared/MediaImage'
import { useFocusTrap } from '../shared/useFocusTrap'

/** Full-screen image viewer with arrow-key / swipe navigation. */
export function Lightbox({
  images,
  index,
  title,
  onChange,
  onClose,
}: {
  images: string[]
  index: number
  title: string
  onChange: (next: number) => void
  onClose: () => void
}) {
  const touchX = useRef<number | null>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  useFocusTrap(boxRef, true, true)
  const count = images.length
  const step = (d: number) => onChange((index + d + count) % count)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && count > 1) onChange((index + 1) % count)
      if (e.key === 'ArrowLeft' && count > 1) onChange((index - 1 + count) % count)
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [index, count, onChange, onClose])

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — image ${index + 1} of ${count}`}
      className="case-lightbox"
      onClick={onClose}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null || count < 2) return
        const dx = e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1)
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={index} src={images[index]} alt={`${title} — screenshot ${index + 1}`} onClick={(e) => e.stopPropagation()} />
      <button type="button" className="case-lightbox-close" aria-label="Close" onClick={onClose}>
        ✕
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            className="case-lightbox-nav is-prev"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation()
              step(-1)
            }}
          >
            ←
          </button>
          <button
            type="button"
            className="case-lightbox-nav is-next"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation()
              step(1)
            }}
          >
            →
          </button>
          <span className="case-lightbox-count">
            {index + 1} / {count}
          </span>
        </>
      )}
    </div>
  )
}

/** Drag (or use the arrow keys on) the handle to compare the before and after screenshots. */
export function BeforeAfter({ before, after, title }: { before: string; after: string; title: string }) {
  const [pos, setPos] = useState(50)
  const boxRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const fromPointer = (clientX: number) => {
    const r = boxRef.current?.getBoundingClientRect()
    if (!r) return
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }

  return (
    <div
      ref={boxRef}
      className="before-after"
      style={{ '--pos': `${pos}%` } as React.CSSProperties}
      onPointerDown={(e) => {
        dragging.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        fromPointer(e.clientX)
      }}
      onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
      onPointerUp={() => {
        dragging.current = false
      }}
    >
      <MediaImage src={after} alt={`${title} — after`} fill sizes="(max-width: 1300px) 100vw, 1300px" style={{ objectFit: 'cover' }} />
      <div className="before-after-before">
        <MediaImage src={before} alt={`${title} — before`} fill sizes="(max-width: 1300px) 100vw, 1300px" style={{ objectFit: 'cover' }} />
      </div>
      <span className="before-after-label is-before">BEFORE</span>
      <span className="before-after-label is-after">AFTER</span>
      <div
        className="before-after-handle"
        role="slider"
        tabIndex={0}
        aria-label="Compare before and after"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5))
          if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5))
        }}
      >
        <span aria-hidden="true">⇆</span>
      </div>
    </div>
  )
}

/** Turns a YouTube / Vimeo / file URL into something embeddable. */
function embedFor(url: string): { kind: 'iframe' | 'video'; src: string } | null {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}` }
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') || u.pathname.split('/').pop()
      return id ? { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` } : null
    }
    if (host === 'vimeo.com') return { kind: 'iframe', src: `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean)[0]}` }
    if (/\.(mp4|webm|mov)$/i.test(u.pathname)) return { kind: 'video', src: url }
    return null
  } catch {
    return null
  }
}

/** Click-to-load demo video, so the player's scripts only load when the visitor wants them. */
export function DemoVideo({ url, title, poster }: { url: string; title: string; poster?: string }) {
  const [playing, setPlaying] = useState(false)
  const embed = embedFor(url)
  if (!embed) return null

  if (!playing) {
    return (
      <button type="button" className="demo-video is-poster" onClick={() => setPlaying(true)} aria-label={`Play the ${title} demo video`}>
        {poster ? <MediaImage src={poster} alt="" fill sizes="(max-width: 1100px) 100vw, 1100px" style={{ objectFit: 'cover' }} /> : null}
        <span className="demo-video-play" aria-hidden="true">
          ▶
        </span>
        <span className="demo-video-label">WATCH THE DEMO</span>
      </button>
    )
  }
  return (
    <div className="demo-video">
      {embed.kind === 'iframe' ? (
        <iframe
          src={`${embed.src}?autoplay=1`}
          title={`${title} demo video`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <video src={embed.src} controls autoPlay playsInline />
      )}
    </div>
  )
}
