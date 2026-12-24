'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useFocusTrap } from '../shared/useFocusTrap'

const SHOWN_KEY = 'exit-offer-shown'
export const CONTACT_SENT_KEY = 'contact-sent'
const ARM_AFTER_MS = 15000
/** Pages where interrupting would get in the way of someone already converting. */
const SKIP = [/^\/admin/, /^\/hire/, /^\/privacy/, /^\/terms/]

/**
 * A one-time "before you go" card on desktop: only after 15s on the site, only when the
 * pointer leaves through the top of the window, at most once per browser session, and never
 * after the contact form has been sent.
 */
export function ExitIntent({ bookingUrl }: { bookingUrl?: string }) {
  const pathname = usePathname() || '/'
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  useFocusTrap(boxRef, open, true)

  useEffect(() => {
    if (SKIP.some((re) => re.test(pathname))) return
    if (!window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches) return
    try {
      if (sessionStorage.getItem(SHOWN_KEY) || sessionStorage.getItem(CONTACT_SENT_KEY)) return
    } catch {
      return
    }
    let armed = false
    const arm = window.setTimeout(() => (armed = true), ARM_AFTER_MS)
    const onOut = (e: MouseEvent) => {
      if (!armed || e.relatedTarget || e.clientY > 8) return
      // Don't stack on top of another open dialog (search, lightbox, chat).
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return
      try {
        if (sessionStorage.getItem(SHOWN_KEY) || sessionStorage.getItem(CONTACT_SENT_KEY)) return
        sessionStorage.setItem(SHOWN_KEY, '1')
      } catch {
        return
      }
      setOpen(true)
      void import('@/lib/analytics/consent').then(({ trackEvent }) => trackEvent('exit_offer_shown'))
    }
    document.addEventListener('mouseout', onOut)
    return () => {
      window.clearTimeout(arm)
      document.removeEventListener('mouseout', onOut)
    }
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null
  const close = () => setOpen(false)

  return (
    <div className="exit-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={boxRef} className="exit-card" role="dialog" aria-modal="true" aria-labelledby="exit-title">
        <button type="button" className="exit-close" aria-label="Close" onClick={close}>
          ×
        </button>
        <p className="exit-eyebrow">BEFORE YOU GO</p>
        <h2 id="exit-title">Got a project in mind?</h2>
        <p>Send a two-line brief and I&apos;ll reply with questions and next steps. No commitment.</p>
        <div className="exit-actions">
          <Link href="/#contact" className="case-link is-primary" onClick={close} data-track="hire_cta" data-track-source="exit-offer">
            SEND A BRIEF →
          </Link>
          {bookingUrl ? (
            <a href={bookingUrl} className="case-link" target="_blank" rel="noopener noreferrer" onClick={close}>
              BOOK A CALL ↗
            </a>
          ) : (
            <Link href="/hire" className="case-link" onClick={close}>
              SEE PACKAGES
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
