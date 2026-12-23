'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { Inbox } from 'lucide-react'

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Animates a number from its previous value to `value`. */
export function CountUp({ value, duration = 900 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0)
  const from = useRef(0)

  useEffect(() => {
    const start = from.current
    const end = value
    if (start === end) return
    const total = prefersReducedMotion() ? 0 : duration
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = total === 0 ? 1 : Math.min(1, (now - t0) / total)
      const eased = 1 - Math.pow(1 - p, 3)
      const current = Math.round(start + (end - start) * eased)
      setDisplay(current)
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = end
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      from.current = end
    }
  }, [value, duration])

  return <span className="admin-countup">{display.toLocaleString()}</span>
}

/** Tiny trend line that draws itself in. */
export function Sparkline({ data, height = 34 }: { data: number[]; height?: number }) {
  const gradientId = useId()
  if (data.length < 2) return null
  const width = 120
  const max = Math.max(...data, 1)
  const step = width / (data.length - 1)
  const points = data.map((v, i) => [i * step, height - 3 - (v / max) * (height - 6)] as const)
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const area = `${line} L${width},${height} L0,${height} Z`
  const [lx, ly] = points[points.length - 1]
  return (
    <svg className="admin-spark" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--admin-accent)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--admin-accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="admin-spark-area" d={area} fill={`url(#${gradientId})`} />
      <path className="admin-spark-line" d={line} pathLength={1} />
      <circle className="admin-spark-dot" cx={lx} cy={ly} r="2.6" />
    </svg>
  )
}

/** Shimmering placeholder shown while a page loads its data. */
export function AdminSkeleton({ rows = 5, variant = 'table' }: { rows?: number; variant?: 'table' | 'cards' | 'form' }) {
  if (variant === 'cards') {
    return (
      <div className="admin-skeleton-cards" aria-busy="true" aria-label="Loading">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="admin-skeleton-card">
            <span className="admin-shimmer" style={{ width: '40%', height: 10 }} />
            <span className="admin-shimmer" style={{ width: '70%', height: 18 }} />
            <span className="admin-shimmer" style={{ width: '90%', height: 10 }} />
            <span className="admin-shimmer" style={{ width: '60%', height: 10 }} />
          </div>
        ))}
      </div>
    )
  }
  if (variant === 'form') {
    return (
      <div className="admin-skeleton-form" aria-busy="true" aria-label="Loading">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="admin-skeleton-field">
            <span className="admin-shimmer" style={{ width: 110, height: 9 }} />
            <span className="admin-shimmer" style={{ width: '100%', height: 38 }} />
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className="admin-skeleton-table" aria-busy="true" aria-label="Loading">
      <div className="admin-skeleton-row is-head">
        <span className="admin-shimmer" style={{ width: '12%' }} />
        <span className="admin-shimmer" style={{ width: '30%' }} />
        <span className="admin-shimmer" style={{ width: '18%' }} />
        <span className="admin-shimmer" style={{ width: '14%' }} />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="admin-skeleton-row">
          <span className="admin-shimmer" style={{ width: '8%' }} />
          <span className="admin-shimmer" style={{ width: `${34 - (i % 3) * 6}%` }} />
          <span className="admin-shimmer" style={{ width: '16%' }} />
          <span className="admin-shimmer" style={{ width: '12%' }} />
        </div>
      ))}
    </div>
  )
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="admin-page-header">
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="admin-page-actions">{actions}</div> : null}
    </div>
  )
}

export function AdminButton({
  children,
  variant = 'default',
  href,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'primary' | 'danger' | 'ghost'
  href?: string
}) {
  const className = [
    'admin-btn',
    variant === 'primary' ? 'admin-btn-primary' : '',
    variant === 'danger' ? 'admin-btn-danger' : '',
    variant === 'ghost' ? 'admin-btn-ghost' : '',
    props.className || '',
  ]
    .filter(Boolean)
    .join(' ')

  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" {...props} className={className}>
      {children}
    </button>
  )
}

export function AdminStat({
  icon,
  label,
  value,
  meta,
  trend,
  live,
  children,
}: {
  icon?: React.ReactNode
  label: string
  value: string | number
  meta?: string
  trend?: number[]
  live?: boolean
  children?: React.ReactNode
}) {
  return (
    <div className="admin-stat">
      <div className="admin-stat-top">
        <span className="admin-stat-label">
          {live ? <span className="admin-live-dot" aria-hidden="true" /> : null}
          {label}
        </span>
        {icon}
      </div>
      <div className="admin-stat-value">{typeof value === 'number' ? <CountUp value={value} /> : value}</div>
      {meta ? <div className="admin-stat-meta">{meta}</div> : null}
      {trend ? <Sparkline data={trend} /> : null}
      {children}
    </div>
  )
}

export function AdminCard({
  title,
  icon,
  actions,
  children,
  className,
}: {
  title?: string
  icon?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={['admin-card', className].filter(Boolean).join(' ')}>
      {title ? (
        <div className="admin-card-head">
          <h2 className="admin-card-title">
            {icon}
            <span>{title}</span>
          </h2>
          {actions}
        </div>
      ) : null}
      {children}
    </div>
  )
}

export function AdminEmpty({
  children,
  icon,
  action,
}: {
  children: React.ReactNode
  icon?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="admin-empty">
      <div className="admin-empty-icon" aria-hidden="true">
        {icon ?? <Inbox size={22} />}
      </div>
      <div>{children}</div>
      {action ? <div className="admin-empty-action">{action}</div> : null}
    </div>
  )
}

export function AdminBadge({
  children,
  tone = 'default',
}: {
  children: React.ReactNode
  tone?: 'default' | 'ok' | 'warn' | 'danger'
}) {
  return (
    <span
      className={[
        'admin-badge',
        tone === 'ok' ? 'admin-badge-ok' : '',
        tone === 'warn' ? 'admin-badge-warn' : '',
        tone === 'danger' ? 'admin-badge-danger' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  )
}

export function AdminField({
  label,
  children,
  hint,
  aside,
  required,
  className,
}: {
  label: string
  children: React.ReactNode
  hint?: React.ReactNode
  aside?: React.ReactNode
  required?: boolean
  className?: string
}) {
  return (
    <div className={['admin-field', className].filter(Boolean).join(' ')}>
      <div className="admin-field-head">
        <label>
          {label}
          {required ? <span className="admin-field-req"> *</span> : null}
        </label>
        {aside}
      </div>
      {children}
      {hint ? <div className="admin-field-hint">{hint}</div> : null}
    </div>
  )
}

/** Card section with an icon title, used to group form fields. */
export function AdminSection({
  title,
  icon,
  description,
  actions,
  children,
}: {
  title: string
  icon?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="admin-card admin-section">
      <div className="admin-section-head">
        <div>
          <h2 className="admin-card-title" style={{ margin: 0 }}>
            {icon}
            <span>{title}</span>
          </h2>
          {description ? <p className="admin-section-desc">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className="admin-section-body">{children}</div>
    </section>
  )
}

export { RelativeTime } from './relative-time'

export function AdminBarRow({
  label,
  count,
  max,
}: {
  label: string
  count: number
  max: number
}) {
  const width = Math.max(4, Math.round((count / Math.max(max, 1)) * 100))
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="admin-bar-label">{label}</div>
      <div className="admin-bar-row">
        <div className="admin-bar-track">
          <div className="admin-bar-fill" style={{ '--bar-w': `${width}%` } as React.CSSProperties} />
        </div>
        <div className="admin-bar-count">{count}</div>
      </div>
    </div>
  )
}

export function AdminChip({
  active,
  children,
  onClick,
}: {
  active?: boolean
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <button type="button" className={['admin-chip', active ? 'is-active' : ''].join(' ')} onClick={onClick}>
      {children}
    </button>
  )
}
