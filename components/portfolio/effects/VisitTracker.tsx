'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { CONSENT_KEY, readConsent } from '@/lib/analytics/consent'

const SESSION_KEY = 'umar-visit-sid'

function getSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY)
    if (existing) return existing
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `s-${Date.now()}-${Math.random().toString(36).slice(2)}`
    sessionStorage.setItem(SESSION_KEY, id)
    return id
  } catch {
    return `s-${Date.now()}`
  }
}

function readUtm() {
  try {
    const params = new URLSearchParams(window.location.search)
    return {
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
    }
  } catch {
    return { utmSource: '', utmMedium: '', utmCampaign: '' }
  }
}

function sendVisit(pathname: string) {
  if (readConsent() !== 'granted') return () => {}

  const controller = new AbortController()
  const utm = readUtm()
  const timer = window.setTimeout(() => {
    void fetch('/api/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || '',
        sessionId: getSessionId(),
        userAgent: navigator.userAgent,
        language: navigator.language || '',
        screenWidth: window.innerWidth,
        ...utm,
      }),
      signal: controller.signal,
      keepalive: true,
    }).catch(() => {})
  }, 400)

  return () => {
    window.clearTimeout(timer)
    controller.abort()
  }
}

export function VisitTracker() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return

    let cleanup = sendVisit(pathname)

    const onConsent = () => {
      cleanup()
      cleanup = sendVisit(pathname)
    }

    window.addEventListener('umar-consent', onConsent)
    const onStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_KEY) onConsent()
    }
    window.addEventListener('storage', onStorage)

    return () => {
      cleanup()
      window.removeEventListener('umar-consent', onConsent)
      window.removeEventListener('storage', onStorage)
    }
  }, [pathname])

  return null
}
