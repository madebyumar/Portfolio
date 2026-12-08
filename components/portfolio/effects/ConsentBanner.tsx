'use client'

import React, { useEffect, useState } from 'react'
import { readConsent, writeConsent } from '@/lib/analytics/consent'

export function ConsentBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(readConsent() === null)
  }, [])

  if (!visible) return null

  return (
    <div
      className="consent-banner"
      role="region"
      aria-label="Cookie consent"
      style={{
        position: 'fixed',
        left: 16,
        right: 16,
        zIndex: 80,
        maxWidth: 560,
        margin: '0 auto',
        background: 'rgba(14,14,12,0.96)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 12,
        padding: '16px 18px',
        boxShadow: '0 18px 50px rgba(0,0,0,0.45)',
        color: '#f5f5f0',
        fontFamily: 'Archivo, system-ui, sans-serif',
      }}
    >
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: 6 }}>
        Cookies & analytics
      </div>
      <p style={{ margin: '0 0 14px', fontSize: 13.5, lineHeight: 1.5, color: 'rgba(245,245,240,0.72)' }}>
        I use privacy-friendly analytics (city/device/page, no ads) to improve this portfolio.
        You can accept or decline. See the{' '}
        <a href="/privacy" style={{ color: '#d4ff3f' }}>
          Privacy Policy
        </a>
        .
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => {
            writeConsent('denied')
            setVisible(false)
          }}
          style={{
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.18)',
            color: '#fff',
            borderRadius: 6,
            padding: '8px 12px',
            cursor: 'pointer',
            fontFamily: 'IBM Plex Mono, monospace',
            fontSize: 12,
          }}
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => {
            writeConsent('granted')
            setVisible(false)
          }}
          style={{
            background: '#d4ff3f',
            border: 'none',
            color: '#0e0e0c',
            borderRadius: 6,
            padding: '8px 12px',
            cursor: 'pointer',
            fontFamily: 'IBM Plex Mono, monospace',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          Accept
        </button>
      </div>
    </div>
  )
}
