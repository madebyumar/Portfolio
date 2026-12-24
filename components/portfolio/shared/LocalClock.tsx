'use client'

import { useEffect, useState } from 'react'

/** Live HH:MM in the given IANA time zone, updated every 10 seconds. */
export function LocalClock({ ianaTimezone = 'Asia/Karachi', suffix }: { ianaTimezone?: string; suffix?: string }) {
  const [clock, setClock] = useState('--:--')

  useEffect(() => {
    const update = () => {
      try {
        setClock(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: ianaTimezone }))
      } catch {
        const d = new Date()
        setClock(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)
      }
    }
    update()
    const t = setInterval(update, 10000)
    return () => clearInterval(t)
  }, [ianaTimezone])

  return (
    <>
      {clock}
      {suffix ? ` ${suffix}` : null}
    </>
  )
}
