'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import { readConsent } from '@/lib/analytics/consent'

export function AnalyticsScripts({
  gaMeasurementId,
  plausibleDomain,
}: {
  gaMeasurementId?: string
  plausibleDomain?: string
}) {
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    const sync = () => setAllowed(readConsent() === 'granted')
    sync()
    window.addEventListener('umar-consent', sync)
    return () => window.removeEventListener('umar-consent', sync)
  }, [])

  if (!allowed) return null

  return (
    <>
      {gaMeasurementId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaMeasurementId}', { anonymize_ip: true });
          `}</Script>
        </>
      ) : null}
      {plausibleDomain ? (
        <Script
          defer
          data-domain={plausibleDomain}
          src="https://plausible.io/js/script.js"
          strategy="afterInteractive"
        />
      ) : null}
    </>
  )
}
