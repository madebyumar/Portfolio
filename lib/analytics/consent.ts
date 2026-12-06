export const CONSENT_KEY = 'umar-analytics-consent'

export type ConsentValue = 'granted' | 'denied' | null

export function readConsent(): ConsentValue {
  if (typeof window === 'undefined') return null
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    if (value === 'granted' || value === 'denied') return value
    return null
  } catch {
    return null
  }
}

export function writeConsent(value: 'granted' | 'denied') {
  try {
    localStorage.setItem(CONSENT_KEY, value)
    window.dispatchEvent(new CustomEvent('umar-consent', { detail: value }))
  } catch {
    // ignore
  }
}

export function trackEvent(eventName: string, meta?: Record<string, unknown>) {
  if (typeof window === 'undefined') return
  if (readConsent() !== 'granted') return

  let sessionId = ''
  try {
    sessionId = sessionStorage.getItem('umar-visit-sid') || ''
  } catch {
    sessionId = ''
  }

  void fetch('/api/analytics/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventName,
      path: window.location.pathname,
      sessionId,
      meta: meta || {},
    }),
    keepalive: true,
  }).catch(() => {})
}
