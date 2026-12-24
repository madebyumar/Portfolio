'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminConfirm, adminToast } from '@/components/admin/feedback'
import {
  CalendarRange,
  Clock3,
  Download,
  Eye,
  Globe2,
  Link2,
  MapPin,
  MousePointerClick,
  RefreshCw,
  Smartphone,
  Timer,
  Trash2,
  Users,
  ThumbsUp,
} from 'lucide-react'
import { AdminBadge, AdminBarRow, AdminButton, AdminCard, AdminEmpty, AdminPageHeader, AdminSkeleton, CountUp } from '@/components/admin/ui'
import { AdminTabs, AdminToolbar, matchesQuery } from '@/components/admin/kit'

interface VisitRow {
  id: string
  path: string
  referrer: string | null
  referrer_host: string | null
  country_code: string | null
  country_name: string | null
  city: string | null
  region: string | null
  device: string | null
  browser: string | null
  os: string | null
  session_id: string | null
  utm_source: string | null
  utm_campaign: string | null
  created_at: string
}

interface PrevVisit {
  session_id: string | null
  created_at: string
}

interface EventRow {
  id: string
  event_name: string
  path: string | null
  session_id: string | null
  created_at: string
  meta?: Record<string, unknown> | null
}

interface HeatRow {
  id: string
  path: string
  event_type: string
  created_at: string
}

type RangeKey = '24h' | '7d' | '30d' | '90d' | 'custom'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const RANGE_MS: Record<Exclude<RangeKey, 'custom'>, number> = { '24h': DAY, '7d': 7 * DAY, '30d': 30 * DAY, '90d': 90 * DAY }
const RANGE_LABEL: Record<RangeKey, string> = { '24h': '24 hours', '7d': '7 days', '30d': '30 days', '90d': '90 days', custom: 'Custom' }
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const COUNTRY_XY: Record<string, { x: number; y: number }> = {
  US: { x: 22, y: 42 }, CA: { x: 22, y: 28 }, GB: { x: 48, y: 32 }, DE: { x: 52, y: 34 }, FR: { x: 50, y: 38 },
  NL: { x: 51, y: 32 }, PK: { x: 68, y: 48 }, IN: { x: 70, y: 52 }, AE: { x: 64, y: 50 }, SA: { x: 62, y: 52 },
  AU: { x: 84, y: 78 }, SG: { x: 78, y: 62 }, MY: { x: 78, y: 60 }, BD: { x: 72, y: 50 }, BR: { x: 32, y: 68 },
  JP: { x: 86, y: 42 }, CN: { x: 78, y: 42 }, TR: { x: 58, y: 42 },
}

function aggregate<T>(rows: T[], keyFn: (row: T) => string) {
  const map = new Map<string, number>()
  for (const row of rows) {
    const key = keyFn(row) || 'Unknown'
    map.set(key, (map.get(key) || 0) + 1)
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
}

const toDateInput = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function sessionCount(rows: Array<{ session_id: string | null }>) {
  return new Set(rows.map((r) => r.session_id).filter(Boolean)).size
}

function bounceRate(rows: Array<{ session_id: string | null }>) {
  const per = new Map<string, number>()
  for (const r of rows) if (r.session_id) per.set(r.session_id, (per.get(r.session_id) || 0) + 1)
  if (!per.size) return 0
  let single = 0
  per.forEach((n) => {
    if (n === 1) single++
  })
  return Math.round((single / per.size) * 100)
}

function Delta({ now, prev, invert = false }: { now: number; prev: number | null; invert?: boolean }) {
  if (prev === null) return null
  if (prev === 0) return now > 0 ? <span className="admin-delta is-up">new</span> : <span className="admin-delta">—</span>
  const pct = Math.round(((now - prev) / prev) * 100)
  const good = invert ? pct < 0 : pct > 0
  return (
    <span className={['admin-delta', pct === 0 ? '' : good ? 'is-up' : 'is-down'].join(' ')} title={`Previous period: ${prev}`}>
      {pct > 0 ? '↑' : pct < 0 ? '↓' : '→'} {Math.abs(pct)}%
    </span>
  )
}

function KpiCard({
  icon,
  label,
  value,
  suffix,
  prev,
  invert,
  index,
}: {
  icon: React.ReactNode
  label: string
  value: number
  suffix?: string
  prev: number | null
  invert?: boolean
  index: number
}) {
  return (
    <div className="admin-stat admin-kpi" style={{ animationDelay: `${index * 60}ms` }}>
      <div className="admin-kpi-top">
        <span className="admin-stat-label">{label}</span>
        <span className="admin-kpi-icon">{icon}</span>
      </div>
      <div className="admin-stat-value">
        <CountUp value={value} />
        {suffix}
      </div>
      <div className="admin-kpi-foot">
        <Delta now={value} prev={prev} invert={invert} />
        <span>vs previous period</span>
      </div>
    </div>
  )
}

/** Area chart of the current period with the previous period as a dashed line. */
function TrendChart({ buckets, hourly }: { buckets: Array<{ start: number; value: number; prev: number }>; hourly: boolean }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 720
  const H = 220
  const PAD = { l: 34, r: 12, t: 14, b: 26 }
  const max = Math.max(1, ...buckets.map((b) => Math.max(b.value, b.prev)))
  const n = buckets.length
  const x = (i: number) => PAD.l + (n <= 1 ? 0 : (i / (n - 1)) * (W - PAD.l - PAD.r))
  const y = (v: number) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b)
  const line = (key: 'value' | 'prev') => buckets.map((b, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(b[key]).toFixed(1)}`).join(' ')
  const area = `${line('value')} L${x(n - 1).toFixed(1)},${H - PAD.b} L${x(0).toFixed(1)},${H - PAD.b} Z`
  const fmt = (ms: number) =>
    hourly
      ? new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : new Date(ms).toLocaleDateString([], { month: 'short', day: 'numeric' })
  const ticks = [0, 0.5, 1].map((f) => Math.round(max * f))
  const labelEvery = Math.max(1, Math.ceil(n / 8))
  const h = hover !== null ? buckets[hover] : null

  return (
    <div className="admin-trend">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Visits over time"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const px = ((e.clientX - rect.left) / rect.width) * W
          const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (n - 1))
          setHover(Math.max(0, Math.min(n - 1, i)))
        }}
      >
        <defs>
          <linearGradient id="admin-trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--admin-accent)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--admin-accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="admin-trend-grid" />
            <text x={PAD.l - 6} y={y(t) + 3} textAnchor="end" className="admin-trend-axis">
              {t}
            </text>
          </g>
        ))}
        {buckets.map((b, i) =>
          i % labelEvery === 0 ? (
            <text key={b.start} x={x(i)} y={H - 8} textAnchor="middle" className="admin-trend-axis">
              {fmt(b.start)}
            </text>
          ) : null
        )}
        <path d={area} className="admin-trend-area" fill="url(#admin-trend-fill)" />
        <path d={line('prev')} className="admin-trend-prev" pathLength={1} />
        <path d={line('value')} className="admin-trend-line" pathLength={1} />
        {h && hover !== null ? (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} className="admin-trend-cursor" />
            <circle cx={x(hover)} cy={y(h.value)} r={4.5} className="admin-trend-dot" />
          </g>
        ) : null}
      </svg>
      {h && hover !== null ? (
        <div className="admin-chart-tip" style={{ left: `${(x(hover) / W) * 100}%` }}>
          <strong>{h.value} visits</strong>
          <span>{fmt(h.start)}</span>
          <span>Previous: {h.prev}</span>
        </div>
      ) : null}
      <div className="admin-trend-legend">
        <span>
          <i className="is-now" /> This period
        </span>
        <span>
          <i className="is-prev" /> Previous period
        </span>
      </div>
    </div>
  )
}

function WeekHeatmap({ rows }: { rows: VisitRow[] }) {
  const grid = useMemo(() => {
    const g = Array.from({ length: 7 }, () => new Array<number>(24).fill(0))
    for (const r of rows) {
      const d = new Date(r.created_at)
      g[d.getDay()][d.getHours()]++
    }
    return g
  }, [rows])
  const max = Math.max(1, ...grid.flat())
  return (
    <div className="admin-heat">
      <div className="admin-heat-grid">
        {grid.map((row, day) => (
          <React.Fragment key={day}>
            <span className="admin-heat-day">{WEEKDAYS[day]}</span>
            {row.map((v, hour) => (
              <span
                key={hour}
                className="admin-heat-cell"
                title={`${WEEKDAYS[day]} ${String(hour).padStart(2, '0')}:00: ${v} visits`}
                style={{ '--heat': v / max, animationDelay: `${(day * 24 + hour) * 3}ms` } as React.CSSProperties}
              />
            ))}
          </React.Fragment>
        ))}
      </div>
      <div className="admin-heat-hours">
        <span />
        {[0, 6, 12, 18, 23].map((hr) => (
          <span key={hr} style={{ gridColumn: hr + 2 }}>
            {String(hr).padStart(2, '0')}
          </span>
        ))}
      </div>
    </div>
  )
}

type Breakdown = 'pages' | 'sources' | 'countries' | 'devices'

export default function AdminAnalyticsPage() {
  const supabase = useMemo(() => createClient(), [])
  const [range, setRange] = useState<RangeKey>('7d')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [window_, setWindow] = useState<{ start: number; end: number } | null>(null)
  const [visits, setVisits] = useState<VisitRow[]>([])
  const [totalVisits, setTotalVisits] = useState(0)
  const [prevVisits, setPrevVisits] = useState<PrevVisit[]>([])
  const [prevTotal, setPrevTotal] = useState<number | null>(null)
  const [events, setEvents] = useState<EventRow[]>([])
  const [prevEvents, setPrevEvents] = useState<number | null>(null)
  const [heats, setHeats] = useState<HeatRow[]>([])
  const [liveNow, setLiveNow] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState(false)
  const [query, setQuery] = useState('')
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'mobile' | 'desktop'>('all')
  const [breakdown, setBreakdown] = useState<Breakdown>('pages')

  const fetchData = useCallback(async () => {
    const now = Date.now()
    let start: number
    let end = now
    if (range === 'custom') {
      if (!customFrom || !customTo) return
      start = new Date(`${customFrom}T00:00:00`).getTime()
      end = Math.min(now, new Date(`${customTo}T23:59:59`).getTime())
      if (!(end > start)) {
        adminToast('The end date must be after the start date', 'err')
        return
      }
    } else {
      start = now - RANGE_MS[range]
    }
    setLoading(true)
    const span = end - start
    const prevStart = start - span
    const s = new Date(start).toISOString()
    const e = new Date(end).toISOString()
    const ps = new Date(prevStart).toISOString()

    const [cur, prev, ev, evPrev, heat] = await Promise.all([
      supabase
        .from('page_visits')
        .select(
          'id, path, referrer, referrer_host, country_code, country_name, city, region, device, browser, os, session_id, utm_source, utm_campaign, created_at',
          { count: 'exact' }
        )
        .gte('created_at', s)
        .lte('created_at', e)
        .order('created_at', { ascending: false })
        .limit(5000),
      supabase
        .from('page_visits')
        .select('session_id, created_at', { count: 'exact' })
        .gte('created_at', ps)
        .lt('created_at', s)
        .limit(5000),
      supabase
        .from('analytics_events')
        .select('id, event_name, path, session_id, created_at, meta')
        .gte('created_at', s)
        .lte('created_at', e)
        .order('created_at', { ascending: false })
        .limit(2000),
      supabase.from('analytics_events').select('id', { count: 'exact', head: true }).gte('created_at', ps).lt('created_at', s),
      supabase
        .from('heatmap_events')
        .select('id, path, event_type, created_at')
        .gte('created_at', s)
        .lte('created_at', e)
        .order('created_at', { ascending: false })
        .limit(2000),
    ])
    if (cur.error) adminToast(cur.error.message, 'err')
    const rows = (cur.data as VisitRow[]) || []
    setVisits(rows)
    setTotalVisits(cur.count ?? rows.length)
    setPrevVisits((prev.data as PrevVisit[]) || [])
    setPrevTotal(prev.count ?? null)
    setEvents((ev.data as EventRow[]) || [])
    setPrevEvents(evPrev.count ?? null)
    setHeats((heat.data as HeatRow[]) || [])
    setWindow({ start, end })
    setLoading(false)
  }, [supabase, range, customFrom, customTo])

  useEffect(() => {
    const t = setTimeout(() => void fetchData(), 0)
    return () => clearTimeout(t)
  }, [fetchData])

  // Live "visitors right now": distinct sessions in the last 5 minutes.
  useEffect(() => {
    let cancelled = false
    const poll = async () => {
      const since = new Date(Date.now() - 5 * 60 * 1000).toISOString()
      const { data } = await supabase.from('page_visits').select('session_id, id').gte('created_at', since).limit(500)
      if (cancelled || !data) return
      setLiveNow(new Set(data.map((d) => d.session_id || d.id)).size)
    }
    const first = setTimeout(() => void poll(), 0)
    const timer = setInterval(() => void poll(), 30000)
    return () => {
      cancelled = true
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [supabase])

  const filtered = useMemo(
    () =>
      visits.filter((v) => {
        if (deviceFilter !== 'all' && (v.device || '') !== deviceFilter) return false
        return matchesQuery(query, v.city, v.country_name, v.country_code, v.path, v.referrer_host, v.utm_source, v.browser)
      }),
    [visits, query, deviceFilter]
  )

  const hourly = window_ ? window_.end - window_.start <= 2 * DAY : false

  const buckets = useMemo(() => {
    if (!window_) return []
    const step = hourly ? HOUR : DAY
    const first = new Date(window_.start)
    if (hourly) first.setMinutes(0, 0, 0)
    else first.setHours(0, 0, 0, 0)
    const out: Array<{ start: number; value: number; prev: number }> = []
    for (let t = first.getTime(); t <= window_.end; t += step) out.push({ start: t, value: 0, prev: 0 })
    if (!out.length) return out
    const span = window_.end - window_.start
    const idx = (ms: number) => Math.floor((ms - out[0].start) / step)
    for (const v of filtered) {
      const i = idx(new Date(v.created_at).getTime())
      if (out[i]) out[i].value++
    }
    for (const v of prevVisits) {
      const i = idx(new Date(v.created_at).getTime() + span)
      if (out[i]) out[i].prev++
    }
    return out
  }, [window_, hourly, filtered, prevVisits])

  const sessions = sessionCount(filtered)
  const prevSessions = prevTotal === null ? null : sessionCount(prevVisits)
  const bounce = bounceRate(filtered)
  const prevBounce = prevTotal === null ? null : bounceRate(prevVisits)
  const pagesPerSession = sessions ? Math.round((filtered.length / sessions) * 10) / 10 : 0

  const lists = useMemo(
    () => ({
      pages: aggregate(filtered, (v) => v.path || '/'),
      sources: aggregate(filtered, (v) => v.utm_source || v.referrer_host || 'Direct / none'),
      countries: aggregate(filtered, (v) => v.country_name || v.country_code || 'Unknown'),
      devices: [
        ...aggregate(filtered, (v) => v.device || 'unknown').map((d) => ({ ...d, label: `Device · ${d.label}` })),
        ...aggregate(filtered, (v) => v.browser || 'Other').map((d) => ({ ...d, label: `Browser · ${d.label}` })),
      ],
    }),
    [filtered]
  )
  const byCity = useMemo(
    () => aggregate(filtered, (v) => (v.city ? `${v.city}${v.country_code ? `, ${v.country_code}` : ''}` : 'Unknown city')),
    [filtered]
  )
  const byCountryCode = useMemo(() => aggregate(filtered, (v) => v.country_code || ''), [filtered])
  const conversions = useMemo(
    () => aggregate(events.filter((e) => e.event_name !== 'post_feedback'), (e) => e.event_name),
    [events]
  )
  // "Was this helpful?" votes per article.
  const feedback = useMemo(() => {
    const map = new Map<string, { slug: string; up: number; down: number }>()
    for (const e of events) {
      if (e.event_name !== 'post_feedback') continue
      const slug = typeof e.meta?.slug === 'string' ? e.meta.slug : e.path || 'unknown'
      const row = map.get(slug) || { slug, up: 0, down: 0 }
      if (e.meta?.vote === 'down') row.down += 1
      else row.up += 1
      map.set(slug, row)
    }
    return Array.from(map.values()).sort((a, b) => b.up + b.down - (a.up + a.down))
  }, [events])
  const heatByPath = useMemo(() => aggregate(heats, (h) => h.path), [heats])

  const activeList = lists[breakdown]
  const listMax = activeList[0]?.count || 1

  const clearAll = async () => {
    if (!(await adminConfirm('Delete ALL visitor analytics data? This cannot be undone.', { danger: true, confirmLabel: 'Delete everything' }))) return
    setClearing(true)
    await Promise.all([
      supabase.from('page_visits').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('analytics_events').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
    ])
    await fetchData()
    setClearing(false)
    adminToast('Analytics cleared')
  }

  const exportCsv = () => {
    const header = ['created_at', 'path', 'city', 'region', 'country', 'source', 'device', 'browser', 'utm_source', 'utm_campaign', 'session_id']
    const lines = filtered.map((v) =>
      [
        v.created_at,
        v.path,
        v.city || '',
        v.region || '',
        v.country_name || v.country_code || '',
        v.referrer_host || 'Direct',
        v.device || '',
        v.browser || '',
        v.utm_source || '',
        v.utm_campaign || '',
        v.session_id || '',
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    )
    const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `visitors-${range}.csv`
    a.click()
    URL.revokeObjectURL(url)
    adminToast(`Exported ${filtered.length} rows`)
  }

  const pickRange = (r: RangeKey) => {
    if (r === 'custom' && (!customFrom || !customTo)) {
      const now = new Date().getTime()
      setCustomFrom(toDateInput(now - 14 * DAY))
      setCustomTo(toDateInput(now))
    }
    setRange(r)
  }

  const chartKey = window_ ? `${window_.start}-${deviceFilter}-${query}` : 'none'

  return (
    <div>
      <AdminPageHeader
        title="Analytics"
        description="Who visits, where they come from, and what they do."
        actions={
          <>
            <span className={['admin-live-now', liveNow ? 'is-active' : ''].join(' ')} title="Distinct visitors in the last 5 minutes">
              <span className="admin-live-dot" />
              <strong>{liveNow === null ? '–' : liveNow}</strong> on site now
            </span>
            <AdminButton onClick={() => void fetchData()} aria-label="Refresh">
              <RefreshCw size={14} />
            </AdminButton>
            <AdminButton onClick={exportCsv}>
              <Download size={14} /> CSV
            </AdminButton>
            <AdminButton variant="danger" onClick={() => void clearAll()} disabled={clearing}>
              <Trash2 size={14} /> Clear
            </AdminButton>
          </>
        }
      />

      <div className="admin-range-bar">
        <div className="admin-segment" role="radiogroup" aria-label="Date range">
          {(['24h', '7d', '30d', '90d', 'custom'] as RangeKey[]).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={range === r} className={range === r ? 'is-active' : ''} onClick={() => pickRange(r)}>
              {r === 'custom' ? (
                <>
                  <CalendarRange size={13} /> Custom
                </>
              ) : (
                r
              )}
            </button>
          ))}
        </div>
        {range === 'custom' ? (
          <div className="admin-range-custom">
            <input type="date" className="admin-input" value={customFrom} max={customTo || undefined} onChange={(e) => setCustomFrom(e.target.value)} aria-label="From" />
            <span>→</span>
            <input type="date" className="admin-input" value={customTo} min={customFrom || undefined} onChange={(e) => setCustomTo(e.target.value)} aria-label="To" />
          </div>
        ) : null}
        <span className="admin-range-note">
          {window_
            ? `${new Date(window_.start).toLocaleDateString()} – ${new Date(window_.end).toLocaleDateString()} · compared with the ${RANGE_LABEL[range] === 'Custom' ? 'same length' : RANGE_LABEL[range]} before`
            : ''}
        </span>
      </div>

      {loading && !window_ ? (
        <AdminSkeleton variant="cards" rows={4} />
      ) : (
        <div className={loading ? 'admin-refreshing' : ''}>
          <div className="admin-stat-grid">
            <KpiCard index={0} icon={<Eye size={15} />} label="Visits" value={totalVisits} prev={prevTotal} />
            <KpiCard index={1} icon={<Users size={15} />} label="Visitors" value={sessions} prev={prevSessions} />
            <KpiCard index={2} icon={<Timer size={15} />} label="Bounce rate" value={bounce} suffix="%" prev={prevBounce} invert />
            <KpiCard index={3} icon={<MousePointerClick size={15} />} label="Conversions" value={events.length} prev={prevEvents} />
          </div>

          <AdminCard
            title="Visits over time"
            icon={<Clock3 size={15} />}
            actions={<span className="admin-row-sub">{pagesPerSession} pages per visitor</span>}
          >
            {buckets.length ? <TrendChart key={chartKey} buckets={buckets} hourly={hourly} /> : <AdminEmpty>No data for this range.</AdminEmpty>}
          </AdminCard>

          <div style={{ height: 16 }} />

          <div className="admin-grid-2" style={{ marginBottom: 16 }}>
            <AdminCard title="Breakdown" icon={<Link2 size={15} />}>
              <AdminTabs<Breakdown>
                value={breakdown}
                onChange={setBreakdown}
                tabs={[
                  { id: 'pages', label: 'Pages' },
                  { id: 'sources', label: 'Sources' },
                  { id: 'countries', label: 'Countries' },
                  { id: 'devices', label: 'Devices' },
                ]}
              />
              <div key={breakdown} className="admin-tab-panel">
                {activeList.length === 0 ? (
                  <AdminEmpty>No visits yet.</AdminEmpty>
                ) : (
                  activeList.slice(0, 10).map((item) => (
                    <AdminBarRow
                      key={item.label}
                      label={`${item.label} · ${Math.round((item.count / Math.max(1, filtered.length)) * 100)}%`}
                      count={item.count}
                      max={listMax}
                    />
                  ))
                )}
              </div>
            </AdminCard>

            <AdminCard title="When people visit" icon={<CalendarRange size={15} />}>
              <WeekHeatmap key={chartKey} rows={filtered} />
            </AdminCard>
          </div>

          <div className="admin-grid-2" style={{ marginBottom: 16 }}>
            <AdminCard title="Visitor map" icon={<Globe2 size={15} />}>
              <div className="admin-map">
                {byCountryCode
                  .filter((c) => COUNTRY_XY[c.label])
                  .slice(0, 20)
                  .map((item, i) => {
                    const pos = COUNTRY_XY[item.label]
                    const size = 8 + Math.min(18, item.count * 2)
                    return (
                      <span
                        key={item.label}
                        className="admin-map-dot"
                        title={`${item.label}: ${item.count}`}
                        style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: size, height: size, animationDelay: `${i * 70}ms` }}
                      />
                    )
                  })}
              </div>
              <div style={{ height: 12 }} />
              {byCity.slice(0, 5).map((c) => (
                <AdminBarRow key={c.label} label={c.label} count={c.count} max={byCity[0]?.count || 1} />
              ))}
            </AdminCard>

            <AdminCard title="Conversions & heatmap" icon={<MousePointerClick size={15} />}>
              {conversions.length === 0 ? (
                <AdminEmpty>No conversion events yet. Hire, contact and chat clicks appear here.</AdminEmpty>
              ) : (
                conversions.map((item) => <AdminBarRow key={item.label} label={item.label} count={item.count} max={conversions[0].count} />)
              )}
              <div className="admin-form-divider" />
              <div className="admin-bar-row">
                <span className="admin-bar-label" style={{ margin: 0 }}>
                  Clicks captured
                </span>
                <AdminBadge tone="ok">{heats.filter((h) => h.event_type === 'click').length}</AdminBadge>
              </div>
              <div className="admin-bar-row">
                <span className="admin-bar-label" style={{ margin: 0 }}>
                  Scroll samples
                </span>
                <AdminBadge>{heats.filter((h) => h.event_type === 'scroll').length}</AdminBadge>
              </div>
              {heatByPath.slice(0, 5).map((h) => (
                <div key={h.label} className="admin-bar-row">
                  <span className="admin-bar-label" style={{ margin: 0 }}>
                    {h.label}
                  </span>
                  <span className="admin-bar-count">{h.count}</span>
                </div>
              ))}
            </AdminCard>
          </div>

          {feedback.length > 0 && (
            <AdminCard title="Article feedback" icon={<ThumbsUp size={15} />}>
              {feedback.slice(0, 10).map((f) => {
                const total = f.up + f.down
                const pct = Math.round((f.up / total) * 100)
                return (
                  <div key={f.slug} className="admin-bar-row" style={{ gap: 12 }}>
                    <a className="admin-bar-label" style={{ margin: 0, flex: 1 }} href={`/blog/${f.slug}`} target="_blank" rel="noreferrer">
                      {f.slug}
                    </a>
                    <AdminBadge tone={pct >= 70 ? 'ok' : pct >= 40 ? 'warn' : 'danger'}>{pct}% helpful</AdminBadge>
                    <span className="admin-bar-count">
                      👍 {f.up} · 👎 {f.down}
                    </span>
                  </div>
                )
              })}
            </AdminCard>
          )}

          <AdminCard title="Visitor activity" icon={<MapPin size={15} />}>
            <AdminToolbar
              search={query}
              onSearch={setQuery}
              placeholder="Search city, page, source…"
              count={`${filtered.length} visits`}
              right={
                <div className="admin-segment">
                  {(['all', 'mobile', 'desktop'] as const).map((d) => (
                    <button key={d} type="button" className={deviceFilter === d ? 'is-active' : ''} onClick={() => setDeviceFilter(d)}>
                      {d === 'all' ? 'All' : d === 'mobile' ? <Smartphone size={13} /> : 'Desktop'}
                      {d === 'mobile' ? ' Mobile' : ''}
                    </button>
                  ))}
                </div>
              }
            />
            {filtered.length === 0 ? (
              <AdminEmpty>No visits match. Open the public site, accept analytics cookies, then refresh.</AdminEmpty>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table is-responsive">
                  <thead>
                    <tr>
                      <th>When</th>
                      <th>Location</th>
                      <th>Page</th>
                      <th>Source</th>
                      <th>Device</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.slice(0, 80).map((v) => (
                      <tr key={v.id}>
                        <td data-label="When">{new Date(v.created_at).toLocaleString()}</td>
                        <td data-label="Location">
                          {(v.city ? `${v.city}, ` : '') + (v.region ? `${v.region}, ` : '') + (v.country_name || v.country_code || 'Unknown')}
                        </td>
                        <td data-label="Page">{v.path}</td>
                        <td data-label="Source">{v.utm_source || v.referrer_host || 'Direct'}</td>
                        <td data-label="Device">{(v.device || '—') + (v.browser ? ` · ${v.browser}` : '')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>
        </div>
      )}
    </div>
  )
}
