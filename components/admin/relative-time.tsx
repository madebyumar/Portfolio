'use client'

import { useEffect, useState } from 'react'

export function formatRelative(iso: string, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime())
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  if (m < 1440) return `${Math.floor(m / 60)}h ago`
  if (m < 43200) return `${Math.floor(m / 1440)}d ago`
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "5m ago" style time that refreshes every minute. Rendered client-side only. */
export function RelativeTime({ iso }: { iso: string }) {
  const [text, setText] = useState('')
  useEffect(() => {
    const update = () => setText(formatRelative(iso))
    const first = setTimeout(update, 0)
    const t = window.setInterval(update, 60000)
    return () => {
      clearTimeout(first)
      window.clearInterval(t)
    }
  }, [iso])
  return (
    <time dateTime={iso} title={new Date(iso).toLocaleString()} suppressHydrationWarning>
      {text}
    </time>
  )
}
