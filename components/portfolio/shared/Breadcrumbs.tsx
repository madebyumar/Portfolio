import React from 'react'
import Link from 'next/link'

export interface Crumb {
  label: string
  href?: string
}

/** Visible breadcrumb trail; the last crumb is the current page. */
export function Breadcrumbs({ items, style }: { items: Crumb[]; style?: React.CSSProperties }) {
  return (
    <nav aria-label="Breadcrumb" className="crumbs" style={style}>
      <ol>
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`}>
            {c.href && i < items.length - 1 ? (
              <Link href={c.href}>{c.label}</Link>
            ) : (
              <span aria-current="page">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
