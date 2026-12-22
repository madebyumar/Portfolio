'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Eye, Inbox, MousePointerClick, Radio, Sparkles } from 'lucide-react'
import { AdminStat } from './ui'

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

/** Current time, only after mount (avoids server/client timezone mismatches). */
function useClientNow() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), 0)
    return () => clearTimeout(timer)
  }, [])
  return now
}

/** Buckets ISO timestamps into the last `days` local calendar days (oldest first). */
function useDailyBuckets(timestamps: string[], days: number) {
  const now = useClientNow()

  return useMemo(() => {
    if (!now) return Array.from({ length: days }, () => ({ label: '', count: 0, date: null as Date | null }))
    const buckets = new Map<string, number>()
    for (const ts of timestamps) {
      const k = dayKey(new Date(ts))
      buckets.set(k, (buckets.get(k) || 0) + 1)
    }
    return Array.from({ length: days }, (_, i) => {
      const d = new Date(now)
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - (days - 1 - i))
      return {
        date: d,
        label: d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }),
        count: buckets.get(dayKey(d)) || 0,
      }
    })
  }, [timestamps, days, now])
}

export function AdminGreeting({
  name,
  visitsToday,
  unread,
  activeNow,
}: {
  name: string
  visitsToday: number
  unread: number
  activeNow: number
}) {
  const now = useClientNow()

  const hour = now?.getHours() ?? 12
  const greeting = hour < 5 ? 'Working late' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const dateLine = now
    ? now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : ' '

  return (
    <div className="admin-hero">
      <div>
        <div className="admin-hero-eyebrow" suppressHydrationWarning>
          <Sparkles size={13} />
          <span suppressHydrationWarning>{dateLine}</span>
        </div>
        <h1 suppressHydrationWarning>
          {greeting}, {name} <span className="admin-wave">👋</span>
        </h1>
        <p>
          <strong>{visitsToday}</strong> {visitsToday === 1 ? 'visit' : 'visits'} in the last 24h
          {' · '}
          <strong>{activeNow}</strong> on the site right now
          {' · '}
          {unread > 0 ? (
            <>
              <strong>{unread}</strong> unread {unread === 1 ? 'inquiry' : 'inquiries'}
            </>
          ) : (
            'inbox zero'
          )}
        </p>
      </div>
    </div>
  )
}

export function OverviewLiveStats({
  visitsToday,
  activeNow,
  conversionsToday,
  visitTimestamps,
  eventTimestamps,
  latestLine,
}: {
  visitsToday: number
  activeNow: number
  conversionsToday: number
  visitTimestamps: string[]
  eventTimestamps: string[]
  latestLine: string
}) {
  const visitTrend = useDailyBuckets(visitTimestamps, 7).map((b) => b.count)
  const eventTrend = useDailyBuckets(eventTimestamps, 7).map((b) => b.count)

  return (
    <div className="admin-stat-grid">
      <AdminStat icon={<Eye size={16} color="rgba(255,255,255,0.4)" />} label="Visits 24h" value={visitsToday} trend={visitTrend} />
      <AdminStat icon={<Radio size={16} color="rgba(255,255,255,0.4)" />} label="Active now" value={activeNow} live meta="Last 5 minutes" />
      <AdminStat
        icon={<MousePointerClick size={16} color="rgba(255,255,255,0.4)" />}
        label="Conversions 24h"
        value={conversionsToday}
        trend={eventTrend}
      />
      <AdminStat icon={<Inbox size={16} color="rgba(255,255,255,0.4)" />} label="Latest visitor" value="">
        <div className="admin-stat-latest" suppressHydrationWarning>
          {latestLine}
        </div>
        <Link href="/admin/analytics" className="admin-stat-link">
          <span>Open analytics</span>
          <ArrowRight size={12} />
        </Link>
      </AdminStat>
    </div>
  )
}

export function VisitsChart({ timestamps }: { timestamps: string[] }) {
  const days = useDailyBuckets(timestamps, 14)
  const [hover, setHover] = useState<number | null>(null)

  const max = Math.max(...days.map((d) => d.count), 1)
  const thisWeek = days.slice(7).reduce((s, d) => s + d.count, 0)
  const lastWeek = days.slice(0, 7).reduce((s, d) => s + d.count, 0)
  const delta = lastWeek === 0 ? (thisWeek > 0 ? 100 : 0) : Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
  const best = days.reduce((a, b) => (b.count > a.count ? b : a), days[0])

  const W = 700
  const H = 200
  const gap = 10
  const barW = (W - gap * (days.length - 1)) / days.length

  return (
    <>
      <div className="admin-chart-summary">
        <div>
          <strong>{thisWeek}</strong>
          visits this week
        </div>
        <div>
          <strong className={delta >= 0 ? 'admin-delta-up' : 'admin-delta-down'}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}%
          </strong>
          vs previous 7 days
        </div>
        <div suppressHydrationWarning>
          <strong>{best?.count ?? 0}</strong>
          best day{best?.label ? ` · ${best.label}` : ''}
        </div>
      </div>
      <div className="admin-chart" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Visits per day, last 14 days">
          <g className="admin-chart-grid">
            {[0.25, 0.5, 0.75].map((f) => (
              <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} />
            ))}
          </g>
          {days.map((d, i) => {
            const h = Math.max(3, (d.count / max) * (H - 8))
            const x = i * (barW + gap)
            return (
              <g key={i} className="admin-chart-col" onMouseEnter={() => setHover(i)}>
                <rect
                  className={['admin-chart-bar', i === days.length - 1 ? 'is-today' : ''].join(' ')}
                  x={x}
                  y={H - h}
                  width={barW}
                  height={h}
                  rx="4"
                  style={{ animationDelay: `${i * 35}ms` }}
                />
                <rect className="admin-chart-hit" x={x - gap / 2} y={0} width={barW + gap} height={H} />
              </g>
            )
          })}
        </svg>
        {hover !== null && days[hover]?.label ? (
          <div
            className="admin-chart-tip"
            style={{ left: `${((hover * (barW + gap) + barW / 2) / W) * 100}%` }}
          >
            {days[hover].label} · <strong>{days[hover].count}</strong> {days[hover].count === 1 ? 'visit' : 'visits'}
          </div>
        ) : null}
      </div>
      <div className="admin-chart-axis" suppressHydrationWarning>
        <span>{days[0]?.label}</span>
        <span>{days[7]?.label}</span>
        <span>Today</span>
      </div>
    </>
  )
}

export function RelativeTime({ iso }: { iso: string }) {
  const [text, setText] = useState('')
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, Date.now() - new Date(iso).getTime())
      const m = Math.floor(diff / 60000)
      if (m < 1) setText('just now')
      else if (m < 60) setText(`${m}m ago`)
      else if (m < 1440) setText(`${Math.floor(m / 60)}h ago`)
      else setText(`${Math.floor(m / 1440)}d ago`)
    }
    update()
    const t = window.setInterval(update, 60000)
    return () => window.clearInterval(t)
  }, [iso])
  return <span suppressHydrationWarning>{text}</span>
}
