'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { readConsent, writeConsent } from '@/lib/analytics/consent'

/**
 * Slim analytics-consent bar pinned to the bottom edge. While it shows, <html> carries
 * `data-consent-bar` so the phone CTA bar and floating buttons stay out of its way.
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    // Read after mount (localStorage), on the next tick so it never blocks hydration.
    const id = window.setTimeout(() => setVisible(readConsent() === null), 600)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    // A data attribute (not a class): React owns <html className> and could overwrite it.
    const root = document.documentElement
    if (visible && !leaving) root.dataset.consentBar = ''
    else delete root.dataset.consentBar
    return () => {
      delete root.dataset.consentBar
    }
  }, [visible, leaving])

  if (!visible) return null

  const decide = (value: 'granted' | 'denied') => {
    writeConsent(value)
    setLeaving(true)
    window.setTimeout(() => setVisible(false), 260)
  }

  return (
    <div className={`consent-banner${leaving ? ' is-leaving' : ''}`} role="region" aria-label="Cookie consent">
      <p>
        Privacy-friendly analytics (city, device, page; no ads).{' '}
        <Link href="/privacy">Privacy policy</Link>
      </p>
      <div className="consent-actions">
        <button type="button" onClick={() => decide('denied')}>
          Decline
        </button>
        <button type="button" className="is-primary" onClick={() => decide('granted')}>
          Accept
        </button>
      </div>
    </div>
  )
}
