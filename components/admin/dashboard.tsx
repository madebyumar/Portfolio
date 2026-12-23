'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Check, Eye, EyeOff, LayoutDashboard, Maximize2, Minimize2, RotateCcw } from 'lucide-react'
import { useFlip, useSortable } from './kit'
import { adminToast } from './feedback'

export interface DashSection {
  id: string
  title: string
  full?: boolean
  node: React.ReactNode
}

interface Layout {
  order: string[]
  hidden: string[]
  full: Record<string, boolean>
}

const STORAGE_KEY = 'admin-dashboard-layout'

/** Overview sections the owner can reorder, hide and resize (saved per browser). */
export function AdminDashboard({ sections }: { sections: DashSection[] }) {
  const defaults = useMemo<Layout>(
    () => ({ order: sections.map((s) => s.id), hidden: [], full: Object.fromEntries(sections.map((s) => [s.id, Boolean(s.full)])) }),
    [sections]
  )
  const [layout, setLayout] = useState<Layout>(defaults)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return
        const saved = JSON.parse(raw) as Partial<Layout>
        const known = new Set(defaults.order)
        const order = (saved.order || []).filter((id) => known.has(id))
        for (const id of defaults.order) if (!order.includes(id)) order.push(id)
        setLayout({
          order,
          hidden: (saved.hidden || []).filter((id) => known.has(id)),
          full: { ...defaults.full, ...(saved.full || {}) },
        })
      } catch {
        // Ignore a corrupted layout and use the default one.
      }
    }, 0)
    return () => clearTimeout(t)
  }, [defaults])

  const persist = (next: Layout) => {
    setLayout(next)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const byId = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections])
  const ordered = layout.order.map((id) => byId.get(id)).filter((s): s is DashSection => Boolean(s))
  const shown = ordered.filter((s) => editing || !layout.hidden.includes(s.id))

  const { itemProps, handleProps } = useSortable(
    ordered,
    (next) => persist({ ...layout, order: next.map((s) => s.id) }),
    editing
  )
  const flipRef = useFlip<HTMLDivElement>(`${editing}:${shown.map((s) => `${s.id}${layout.full[s.id] ? '+' : ''}`).join(',')}`)

  const toggleHidden = (id: string) =>
    persist({ ...layout, hidden: layout.hidden.includes(id) ? layout.hidden.filter((h) => h !== id) : [...layout.hidden, id] })
  const toggleFull = (id: string) => persist({ ...layout, full: { ...layout.full, [id]: !layout.full[id] } })

  const reset = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    setLayout(defaults)
    adminToast('Dashboard reset to the default layout')
  }

  return (
    <>
      <div className="admin-dash-bar">
        {editing ? (
          <>
            <span className="admin-row-sub" style={{ marginRight: 'auto', alignSelf: 'center' }}>
              Drag the grips to reorder · hide or resize sections
            </span>
            <button type="button" className="admin-btn admin-btn-sm" onClick={reset}>
              <RotateCcw size={13} /> Reset
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-sm admin-btn-primary"
              onClick={() => {
                setEditing(false)
                adminToast('Dashboard layout saved')
              }}
            >
              <Check size={13} /> Done
            </button>
          </>
        ) : (
          <button type="button" className="admin-btn admin-btn-sm admin-btn-ghost" onClick={() => setEditing(true)}>
            <LayoutDashboard size={13} /> Customize
          </button>
        )}
      </div>

      <div className={['admin-dash', editing ? 'is-editing' : ''].join(' ')} ref={flipRef}>
        {shown.map((s) => {
          const hidden = layout.hidden.includes(s.id)
          const full = layout.full[s.id]
          return (
            <section
              key={s.id}
              data-flip-id={s.id}
              className={['admin-dash-item', full ? 'is-full' : '', hidden ? 'is-hidden' : ''].join(' ')}
              {...itemProps(s.id)}
            >
              {editing ? (
                <div className="admin-dash-tools">
                  <button {...handleProps(s.id)} />
                  <strong>{s.title}</strong>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => toggleFull(s.id)}
                    title={full ? 'Half width' : 'Full width'}
                    aria-label={full ? 'Make half width' : 'Make full width'}
                  >
                    {full ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => toggleHidden(s.id)}
                    title={hidden ? 'Show section' : 'Hide section'}
                    aria-label={hidden ? `Show ${s.title}` : `Hide ${s.title}`}
                  >
                    {hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              ) : null}
              <div className="admin-dash-body">{s.node}</div>
            </section>
          )
        })}
      </div>
    </>
  )
}
