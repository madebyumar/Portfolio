'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminConfirm } from '@/components/admin/feedback'
import {
  Globe2,
  Link2,
  Eye,
  MapPin,
  RefreshCw,
  Trash2,
  Smartphone,
  Download,
  MousePointerClick,
  Users,
} from 'lucide-react'
import {
  AdminBarRow,
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminChip,
  AdminEmpty,
  AdminPageHeader,
  AdminStat, AdminSkeleton } from '@/components/admin/ui'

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

interface EventRow {
  id: string
  event_name: string
  path: string | null
  session_id: string | null
  created_at: string
}

interface HeatRow {
  id: string
  path: string
  event_type: string
  x_pct: number | null
  y_pct: number | null
  scroll_pct: number | null
  created_at: string
}

const COUNTRY_XY: Record<string, { x: number; y: number }> = {
  US: { x: 22, y: 42 },
  CA: { x: 22, y: 28 },
  GB: { x: 48, y: 32 },
  DE: { x: 52, y: 34 },
  FR: { x: 50, y: 38 },
  NL: { x: 51, y: 32 },
  PK: { x: 68, y: 48 },
  IN: { x: 70, y: 52 },
  AE: { x: 64, y: 50 },
  SA: { x: 62, y: 52 },
  AU: { x: 84, y: 78 },
  SG: { x: 78, y: 62 },
  MY: { x: 78, y: 60 },
  BD: { x: 72, y: 50 },
  BR: { x: 32, y: 68 },
  JP: { x: 86, y: 42 },
  CN: { x: 78, y: 42 },
  TR: { x: 58, y: 42 },
}

type RangeKey = '24h' | '7d' | '30d' | 'all'

function aggregate(rows: VisitRow[], keyFn: (row: VisitRow) => string) {
  const map = new Map<string, number>()
  for (const row of rows) {
    const key = keyFn(row) || 'Unknown'
    map.set(key, (map.get(key) || 0) + 1)
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
}

function rangeStart(range: RangeKey): string | null {
  if (range === 'all') return null
  const now = Date.now()
  const ms =
    range === '24h' ? 24 * 60 * 60 * 1000 : range === '7d' ? 7 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000
  return new Date(now - ms).toISOString()
}

export default function AdminAnalyticsPage() {
  const [visits, setVisits] = useState<VisitRow[]>([])
  const [events, setEvents] = useState<EventRow[]>([])
  const [heats, setHeats] = useState<HeatRow[]>([])
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState(false)
  const [range, setRange] = useState<RangeKey>('7d')
  const [query, setQuery] = useState('')
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'mobile' | 'desktop'>('all')
  const supabase = useMemo(() => createClient(), [])

  const fetchData = useCallback(async () => {
    setLoading(true)
    const since = rangeStart(range)

    let visitQuery = supabase
      .from('page_visits')
      .select(
        'id, path, referrer, referrer_host, country_code, country_name, city, region, device, browser, os, session_id, utm_source, utm_campaign, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(3000)

    let eventQuery = supabase
      .from('analytics_events')
      .select('id, event_name, path, session_id, created_at')
      .order('created_at', { ascending: false })
      .limit(1000)

    let heatQuery = supabase
      .from('heatmap_events')
      .select('id, path, event_type, x_pct, y_pct, scroll_pct, created_at')
      .order('created_at', { ascending: false })
      .limit(2000)

    if (since) {
      visitQuery = visitQuery.gte('created_at', since)
      eventQuery = eventQuery.gte('created_at', since)
      heatQuery = heatQuery.gte('created_at', since)
    }

    const [{ data: visitData }, { data: eventData }, { data: heatData }] = await Promise.all([
      visitQuery,
      eventQuery,
      heatQuery,
    ])
    setVisits((visitData as VisitRow[]) || [])
    setEvents((eventData as EventRow[]) || [])
    setHeats((heatData as HeatRow[]) || [])
    setLoading(false)
  }, [supabase, range])

  useEffect(() => {
    const t = setTimeout(() => void fetchData(), 0)
    return () => clearTimeout(t)
  }, [fetchData])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return visits.filter((v) => {
      if (deviceFilter !== 'all' && (v.device || '') !== deviceFilter) return false
      if (!q) return true
      const hay = [v.city, v.country_name, v.country_code, v.path, v.referrer_host, v.utm_source, v.browser]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [visits, query, deviceFilter])

  const byCity = useMemo(
    () =>
      aggregate(filtered, (v) => {
        const city = v.city || 'Unknown city'
        const country = v.country_code || v.country_name || ''
        return country ? `${city}, ${country}` : city
      }),
    [filtered]
  )
  const byCountry = useMemo(
    () =>
      aggregate(filtered, (v) => {
        if (v.country_name && v.country_code) return `${v.country_name} (${v.country_code})`
        return v.country_name || v.country_code || 'Unknown'
      }),
    [filtered]
  )
  const byReferrer = useMemo(
    () => aggregate(filtered, (v) => v.referrer_host || 'Direct / none'),
    [filtered]
  )
  const byPath = useMemo(() => aggregate(filtered, (v) => v.path || '/'), [filtered])
  const byDevice = useMemo(() => aggregate(filtered, (v) => v.device || 'unknown'), [filtered])
  const byBrowser = useMemo(() => aggregate(filtered, (v) => v.browser || 'Other'), [filtered])
  const byHour = useMemo(() => {
    const map = new Map<string, number>()
    for (const v of filtered) {
      const hour = new Date(v.created_at).getHours()
      const label = `${String(hour).padStart(2, '0')}:00`
      map.set(label, (map.get(label) || 0) + 1)
    }
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [filtered])

  const uniqueSessions = useMemo(() => {
    const set = new Set(filtered.map((v) => v.session_id).filter(Boolean))
    return set.size
  }, [filtered])

  const activeNow = useMemo(() => {
    const cutoff = Date.now() - 5 * 60 * 1000
    const set = new Set(
      filtered.filter((v) => new Date(v.created_at).getTime() >= cutoff).map((v) => v.session_id || v.id)
    )
    return set.size
  }, [filtered])

  const conversions = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of events) map.set(e.event_name, (map.get(e.event_name) || 0) + 1)
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
  }, [events])

  const maxCity = byCity[0]?.count || 1
  const maxCountry = byCountry[0]?.count || 1

  const clearAll = async () => {
    if (!(await adminConfirm('Delete all visitor analytics data? This cannot be undone.'))) return
    setClearing(true)
    await Promise.all([
      supabase.from('page_visits').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('analytics_events').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
    ])
    await fetchData()
    setClearing(false)
  }

  const exportCsv = () => {
    const header = [
      'created_at',
      'path',
      'city',
      'region',
      'country',
      'source',
      'device',
      'browser',
      'utm_source',
      'utm_campaign',
      'session_id',
    ]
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
  }

  return (
    <div suppressHydrationWarning>
      <AdminPageHeader
        title="Visitor Intelligence"
        description="Follow every visitor — city, device, source, pages, and conversions."
        actions={
          <>
            <AdminButton onClick={() => void fetchData()}>
              <RefreshCw size={14} /> Refresh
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

      <div className="admin-filters">
        {(['24h', '7d', '30d', 'all'] as RangeKey[]).map((key) => (
          <AdminChip key={key} active={range === key} onClick={() => setRange(key)}>
            {key === '24h' ? 'Last 24h' : key === '7d' ? 'Last 7 days' : key === '30d' ? 'Last 30 days' : 'All time'}
          </AdminChip>
        ))}
        <AdminChip active={deviceFilter === 'all'} onClick={() => setDeviceFilter('all')}>
          All devices
        </AdminChip>
        <AdminChip active={deviceFilter === 'mobile'} onClick={() => setDeviceFilter('mobile')}>
          Mobile
        </AdminChip>
        <AdminChip active={deviceFilter === 'desktop'} onClick={() => setDeviceFilter('desktop')}>
          Desktop
        </AdminChip>
        <input
          className="admin-input"
          style={{ maxWidth: 260 }}
          placeholder="Search city, country, path…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="admin-stat-grid">
        <AdminStat icon={<Eye size={16} color="rgba(255,255,255,0.4)" />} label="Visits" value={filtered.length} />
        <AdminStat icon={<Users size={16} color="rgba(255,255,255,0.4)" />} label="Sessions" value={uniqueSessions} meta={`${activeNow} active now`} />
        <AdminStat icon={<MapPin size={16} color="rgba(255,255,255,0.4)" />} label="Cities" value={byCity.length} meta={byCity[0]?.label || '—'} />
        <AdminStat
          icon={<MousePointerClick size={16} color="rgba(255,255,255,0.4)" />}
          label="Conversions"
          value={events.length}
          meta={conversions[0] ? `${conversions[0].label}: ${conversions[0].count}` : 'No events yet'}
        />
      </div>

      {loading ? (
        <AdminSkeleton />
      ) : filtered.length === 0 ? (
        <AdminEmpty>
          No visits in this range. Open the public site, accept analytics cookies, then refresh.
        </AdminEmpty>
      ) : (
        <>
          <div className="admin-grid-2" style={{ marginBottom: 16 }}>
            <AdminCard title="Visitors by city" icon={<MapPin size={15} />}>
              {byCity.slice(0, 12).map((item) => (
                <AdminBarRow key={item.label} label={item.label} count={item.count} max={maxCity} />
              ))}
            </AdminCard>
            <AdminCard title="By country" icon={<Globe2 size={15} />}>
              {byCountry.slice(0, 12).map((item) => (
                <AdminBarRow key={item.label} label={item.label} count={item.count} max={maxCountry} />
              ))}
            </AdminCard>
          </div>

          <div className="admin-grid-3" style={{ marginBottom: 16 }}>
            <AdminCard title="Traffic sources" icon={<Link2 size={15} />}>
              {byReferrer.slice(0, 10).map((item) => (
                <div key={item.label} className="admin-bar-row">
                  <span className="admin-bar-label" style={{ margin: 0 }}>
                    {item.label}
                  </span>
                  <span className="admin-bar-count">{item.count}</span>
                </div>
              ))}
            </AdminCard>
            <AdminCard title="Top pages" icon={<Eye size={15} />}>
              {byPath.slice(0, 10).map((item) => (
                <div key={item.label} className="admin-bar-row">
                  <span className="admin-bar-label" style={{ margin: 0 }}>
                    {item.label}
                  </span>
                  <span className="admin-bar-count">{item.count}</span>
                </div>
              ))}
            </AdminCard>
            <AdminCard title="Device / browser" icon={<Smartphone size={15} />}>
              {byDevice.map((item) => (
                <div key={item.label} className="admin-bar-row">
                  <span className="admin-bar-label" style={{ margin: 0 }}>
                    {item.label}
                  </span>
                  <span className="admin-bar-count">{item.count}</span>
                </div>
              ))}
              <div style={{ height: 10 }} />
              {byBrowser.slice(0, 6).map((item) => (
                <div key={item.label} className="admin-bar-row">
                  <span className="admin-bar-label" style={{ margin: 0 }}>
                    {item.label}
                  </span>
                  <span className="admin-bar-count">{item.count}</span>
                </div>
              ))}
            </AdminCard>
          </div>

          <div className="admin-grid-2" style={{ marginBottom: 16 }}>
            <AdminCard title="Hour of day" icon={<Globe2 size={15} />}>
              {byHour.map((item) => (
                <AdminBarRow
                  key={item.label}
                  label={item.label}
                  count={item.count}
                  max={byHour.reduce((m, x) => Math.max(m, x.count), 1)}
                />
              ))}
            </AdminCard>
            <AdminCard title="Conversions funnel" icon={<MousePointerClick size={15} />}>
              {conversions.length === 0 ? (
                <AdminEmpty>No conversion events yet. Hire/contact/chat clicks will appear here.</AdminEmpty>
              ) : (
                conversions.map((item) => (
                  <div key={item.label} className="admin-bar-row">
                    <span className="admin-bar-label" style={{ margin: 0 }}>
                      {item.label}
                    </span>
                    <AdminBadge tone="ok">{item.count}</AdminBadge>
                  </div>
                ))
              )}
            </AdminCard>
          </div>

          <div className="admin-grid-2" style={{ marginBottom: 16 }}>
            <AdminCard title="Live visitor map" icon={<Globe2 size={15} />}>
              <div
                style={{
                  position: 'relative',
                  height: 260,
                  borderRadius: 8,
                  background:
                    'radial-gradient(circle at 30% 40%, rgba(212,255,63,0.08), transparent 40%), linear-gradient(180deg, #151512, #0c0c0a)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  overflow: 'hidden',
                }}
              >
                {byCountry.slice(0, 20).map((item) => {
                  const codeMatch = item.label.match(/\(([A-Z]{2})\)/)
                  const code = codeMatch?.[1] || item.label.slice(0, 2).toUpperCase()
                  const pos = COUNTRY_XY[code] || { x: 50, y: 50 }
                  const size = 8 + Math.min(18, item.count * 2)
                  return (
                    <div
                      key={item.label}
                      title={`${item.label}: ${item.count}`}
                      style={{
                        position: 'absolute',
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        width: size,
                        height: size,
                        marginLeft: -size / 2,
                        marginTop: -size / 2,
                        borderRadius: '50%',
                        background: 'rgba(212,255,63,0.85)',
                        boxShadow: '0 0 12px rgba(212,255,63,0.45)',
                      }}
                    />
                  )
                })}
              </div>
              <p style={{ margin: '10px 0 0', fontFamily: 'IBM Plex Mono, monospace', fontSize: 11.5, color: 'rgba(255,255,255,0.45)' }}>
                Dots sized by visit volume (country centroids).
              </p>
            </AdminCard>

            <AdminCard title="Heatmap signals" icon={<MousePointerClick size={15} />}>
              {heats.length === 0 ? (
                <AdminEmpty>No click/scroll heat data yet. Accept cookies and browse the public site.</AdminEmpty>
              ) : (
                <>
                  <div className="admin-bar-row">
                    <span className="admin-bar-label" style={{ margin: 0 }}>Clicks captured</span>
                    <AdminBadge tone="ok">{heats.filter((h) => h.event_type === 'click').length}</AdminBadge>
                  </div>
                  <div className="admin-bar-row">
                    <span className="admin-bar-label" style={{ margin: 0 }}>Scroll samples</span>
                    <AdminBadge>{heats.filter((h) => h.event_type === 'scroll').length}</AdminBadge>
                  </div>
                  {Object.entries(
                    heats.reduce<Record<string, number>>((acc, h) => {
                      acc[h.path] = (acc[h.path] || 0) + 1
                      return acc
                    }, {})
                  )
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 8)
                    .map(([path, count]) => (
                      <div key={path} className="admin-bar-row">
                        <span className="admin-bar-label" style={{ margin: 0 }}>{path}</span>
                        <span className="admin-bar-count">{count}</span>
                      </div>
                    ))}
                </>
              )}
            </AdminCard>
          </div>

          <AdminCard title="Visitor activity log" icon={<MapPin size={15} />}>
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
                      <td data-label="Device">
                        {(v.device || '—') + (v.browser ? ` · ${v.browser}` : '')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </>
      )}
    </div>
  )
}
