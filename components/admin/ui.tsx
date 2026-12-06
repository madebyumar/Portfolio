'use client'

import React from 'react'
import Link from 'next/link'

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
}: {
  icon?: React.ReactNode
  label: string
  value: string | number
  meta?: string
}) {
  return (
    <div className="admin-stat">
      <div className="admin-stat-top">
        <span className="admin-stat-label">{label}</span>
        {icon}
      </div>
      <div className="admin-stat-value">{value}</div>
      {meta ? <div className="admin-stat-meta">{meta}</div> : null}
    </div>
  )
}

export function AdminCard({
  title,
  icon,
  children,
  className,
}: {
  title?: string
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={['admin-card', className].filter(Boolean).join(' ')}>
      {title ? (
        <h2 className="admin-card-title">
          {icon}
          <span>{title}</span>
        </h2>
      ) : null}
      {children}
    </div>
  )
}

export function AdminEmpty({ children }: { children: React.ReactNode }) {
  return <div className="admin-empty">{children}</div>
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
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="admin-field">
      <label>{label}</label>
      {children}
    </div>
  )
}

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
          <div className="admin-bar-fill" style={{ width: `${width}%` }} />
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
