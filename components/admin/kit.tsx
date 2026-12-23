'use client'

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { AlertCircle, CheckCircle2, GripVertical, Info, LayoutGrid, List, Search, X } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { adminConfirm, adminToast, adminUndoableDelete } from './feedback'

/* ------------------------------------------------------------------ */
/* Editor state: form + "has it changed since opening?"                */
/* ------------------------------------------------------------------ */

export function useEditor<T>(empty: T) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<T>(empty)
  const [base, setBase] = useState('')

  const start = useCallback((initial: T) => {
    setForm(initial)
    setBase(JSON.stringify(initial))
    setOpen(true)
  }, [])

  const patch = useCallback((p: Partial<T>) => setForm((f) => ({ ...f, ...p })), [])
  const close = useCallback(() => setOpen(false), [])
  const dirty = open && JSON.stringify(form) !== base

  return { open, form, setForm, patch, start, close, dirty }
}

/** Warn before leaving the browser tab with unsaved changes. */
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])
}

/** Ctrl/Cmd+S calls `onSave` while `enabled`. */
export function useSaveShortcut(enabled: boolean, onSave: () => void) {
  const saveRef = useRef(onSave)
  useEffect(() => {
    saveRef.current = onSave
  })
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}

function useAdminPortalTarget() {
  const [target, setTarget] = useState<Element | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => setTarget(document.querySelector('.admin-root') || document.body), 0)
    return () => clearTimeout(timer)
  }, [])
  return target
}

/* ------------------------------------------------------------------ */
/* Drawer: slide-in side panel editor                                  */
/* ------------------------------------------------------------------ */

export function AdminDrawer({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
  dirty = false,
  saving = false,
  submitLabel = 'Save',
  size = 'md',
  preview,
  previewLabel = 'Live preview',
  children,
}: {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  dirty?: boolean
  saving?: boolean
  submitLabel?: string
  size?: 'md' | 'lg' | 'xl'
  preview?: React.ReactNode
  previewLabel?: string
  children: React.ReactNode
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const target = useAdminPortalTarget()
  const [leaving, setLeaving] = useState(false)

  useUnsavedGuard(open && dirty)
  useSaveShortcut(open, () => formRef.current?.requestSubmit())

  const requestClose = useCallback(async () => {
    if (dirty) {
      const ok = await adminConfirm('You have unsaved changes. Close the editor and discard them?', {
        title: 'Discard changes?',
        confirmLabel: 'Discard',
      })
      if (!ok) return
    }
    setLeaving(true)
    window.setTimeout(() => {
      setLeaving(false)
      onClose()
    }, 220)
  }, [dirty, onClose])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.admin-dialog-overlay')) void requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, requestClose])

  if (!open || !target) return null

  return createPortal(
    <div className={['admin-drawer-overlay', leaving ? 'is-leaving' : ''].join(' ')} onMouseDown={() => void requestClose()}>
      <div
        className={['admin-drawer', `is-${size}`, preview ? 'has-preview' : ''].join(' ')}
        style={leaving ? undefined : ({ viewTransitionName: 'admin-editor' } as React.CSSProperties)}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="admin-drawer-head">
          <div>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <div className="admin-drawer-head-actions">
            {dirty ? <span className="admin-dirty-dot">Unsaved</span> : null}
            <button type="button" className="admin-icon-btn" aria-label="Close" onClick={() => void requestClose()}>
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="admin-drawer-body">
          <form ref={formRef} id="admin-drawer-form" className="admin-drawer-form" onSubmit={onSubmit}>
            {children}
          </form>
          {preview ? (
            <aside className="admin-drawer-preview">
              <div className="admin-drawer-preview-label">{previewLabel}</div>
              {preview}
            </aside>
          ) : null}
        </div>

        <footer className="admin-drawer-foot">
          <span className="admin-drawer-hint">
            <kbd>Ctrl</kbd>
            <kbd>S</kbd> save · <kbd>Esc</kbd> close
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="admin-btn" onClick={() => void requestClose()}>
              Cancel
            </button>
            <button type="submit" form="admin-drawer-form" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? <span className="admin-spinner" aria-hidden="true" /> : null}
              {saving ? 'Saving…' : submitLabel}
            </button>
          </div>
        </footer>
      </div>
    </div>,
    target
  )
}

/* ------------------------------------------------------------------ */
/* Small controls                                                       */
/* ------------------------------------------------------------------ */

export function AdminSwitch({
  checked,
  onChange,
  label,
  description,
  disabled,
  size = 'md',
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label?: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  size?: 'sm' | 'md'
}) {
  return (
    <label className={['admin-switch-row', disabled ? 'is-disabled' : '', size === 'sm' ? 'is-sm' : ''].join(' ')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={['admin-switch', checked ? 'is-on' : ''].join(' ')}
        onClick={(e) => {
          e.preventDefault()
          onChange(!checked)
        }}
      >
        <span className="admin-switch-thumb" />
      </button>
      {label || description ? (
        <span className="admin-switch-text">
          {label ? <span className="admin-switch-label">{label}</span> : null}
          {description ? <span className="admin-switch-desc">{description}</span> : null}
        </span>
      ) : null}
    </label>
  )
}

/** "42 / 60" style counter that turns amber near the limit and red over it. */
export function AdminCounter({ value, max, ideal }: { value: string; max: number; ideal?: number }) {
  const n = value.length
  const tone = n > max ? 'is-over' : n >= (ideal ?? max * 0.85) ? 'is-good' : n === 0 ? 'is-empty' : ''
  return (
    <span className={['admin-counter', tone].join(' ')}>
      {n} / {max}
    </span>
  )
}

export function AdminAlert({
  tone = 'info',
  children,
  onDismiss,
}: {
  tone?: 'ok' | 'err' | 'info'
  children: React.ReactNode
  onDismiss?: () => void
}) {
  const Icon = tone === 'ok' ? CheckCircle2 : tone === 'err' ? AlertCircle : Info
  return (
    <div className={['admin-alert', `admin-alert-${tone}`].join(' ')} role={tone === 'err' ? 'alert' : 'status'}>
      <Icon size={16} />
      <span>{children}</span>
      {onDismiss ? (
        <button type="button" className="admin-icon-btn" aria-label="Dismiss" onClick={onDismiss}>
          <X size={14} />
        </button>
      ) : null}
    </div>
  )
}

export function AdminAvatar({ name, initials, accent }: { name: string; initials?: string | null; accent?: boolean }) {
  const text =
    (initials && initials.trim()) ||
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ||
    '?'
  let hue = 0
  for (const ch of name) hue = (hue * 31 + ch.charCodeAt(0)) % 360
  return (
    <span
      className={['admin-avatar', accent ? 'is-accent' : ''].join(' ')}
      style={accent ? undefined : ({ '--avatar-hue': hue } as React.CSSProperties)}
      aria-hidden="true"
    >
      {text}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Toolbar: search + filters + count + view toggle                     */
/* ------------------------------------------------------------------ */

export function AdminToolbar({
  search,
  onSearch,
  placeholder = 'Search…',
  count,
  children,
  right,
}: {
  search: string
  onSearch: (v: string) => void
  placeholder?: string
  count?: React.ReactNode
  children?: React.ReactNode
  right?: React.ReactNode
}) {
  return (
    <div className="admin-toolbar">
      <div className="admin-toolbar-search">
        <Search size={14} />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
        />
        {search ? (
          <button type="button" className="admin-icon-btn" aria-label="Clear search" onClick={() => onSearch('')}>
            <X size={13} />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </div>
      {children ? <div className="admin-toolbar-filters">{children}</div> : null}
      <div className="admin-toolbar-right">
        {count !== undefined ? <span className="admin-toolbar-count">{count}</span> : null}
        {right}
      </div>
    </div>
  )
}

export type AdminViewMode = 'grid' | 'list'

export function AdminViewToggle({ value, onChange }: { value: AdminViewMode; onChange: (v: AdminViewMode) => void }) {
  return (
    <div className="admin-segment" role="group" aria-label="View">
      <button type="button" className={value === 'list' ? 'is-active' : ''} aria-pressed={value === 'list'} onClick={() => onChange('list')} title="List view">
        <List size={14} />
      </button>
      <button type="button" className={value === 'grid' ? 'is-active' : ''} aria-pressed={value === 'grid'} onClick={() => onChange('grid')} title="Grid view">
        <LayoutGrid size={14} />
      </button>
    </div>
  )
}

/** Remembers a view mode per page in localStorage. */
export function useViewMode(key: string, fallback: AdminViewMode = 'list') {
  const [mode, setMode] = useState<AdminViewMode>(fallback)
  useEffect(() => {
    const timer = setTimeout(() => {
      const saved = window.localStorage.getItem(`admin-view-${key}`)
      if (saved === 'grid' || saved === 'list') setMode(saved)
    }, 0)
    return () => clearTimeout(timer)
  }, [key])
  const update = (next: AdminViewMode) => {
    setMode(next)
    window.localStorage.setItem(`admin-view-${key}`, next)
  }
  return [mode, update] as const
}

/* ------------------------------------------------------------------ */
/* Tabs with a sliding indicator                                        */
/* ------------------------------------------------------------------ */

export function AdminTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: Array<{ id: T; label: string; icon?: React.ReactNode; badge?: React.ReactNode }>
  value: T
  onChange: (id: T) => void
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null)

  const measure = useCallback(() => {
    const el = wrapRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth })
  }, [])

  useLayoutEffect(() => {
    measure()
  }, [value, measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  return (
    <div className="admin-tabs" role="tablist" ref={wrapRef}>
      {bar ? <span className="admin-tabs-bar" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} aria-hidden="true" /> : null}
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          className={t.id === value ? 'is-active' : ''}
          onClick={() => onChange(t.id)}
        >
          {t.icon}
          <span>{t.label}</span>
          {t.badge}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Floating save bar that appears only when there are changes          */
/* ------------------------------------------------------------------ */

export function AdminSaveBar({
  dirty,
  saving,
  onSave,
  onReset,
  label = 'You have unsaved changes',
}: {
  dirty: boolean
  saving?: boolean
  onSave: () => void
  onReset?: () => void
  label?: string
}) {
  useUnsavedGuard(dirty)
  useSaveShortcut(dirty, onSave)
  const [justSaved, setJustSaved] = useState(false)
  const wasSaving = useRef(false)
  useEffect(() => {
    const finished = wasSaving.current && !saving && !dirty
    wasSaving.current = Boolean(saving)
    if (!finished) return
    const on = setTimeout(() => setJustSaved(true), 0)
    const off = setTimeout(() => setJustSaved(false), 1800)
    return () => {
      clearTimeout(on)
      clearTimeout(off)
    }
  }, [saving, dirty])
  const showSaved = justSaved && !dirty && !saving
  return (
    <div
      className={['admin-savebar', dirty || saving || showSaved ? 'is-visible' : '', showSaved ? 'is-saved' : ''].join(' ')}
      aria-hidden={!dirty && !saving && !showSaved}
    >
      {showSaved ? (
        <span className="admin-savebar-check" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
      ) : (
        <span className="admin-savebar-dot" />
      )}
      <span className="admin-savebar-label">{showSaved ? 'All changes saved' : saving ? 'Saving changes…' : label}</span>
      <span className="admin-savebar-hint">
        <kbd>Ctrl</kbd>
        <kbd>S</kbd>
      </span>
      {onReset ? (
        <button type="button" className="admin-btn admin-btn-ghost" onClick={onReset} disabled={saving} tabIndex={dirty ? 0 : -1}>
          Discard
        </button>
      ) : null}
      <button type="button" className="admin-btn admin-btn-primary" onClick={onSave} disabled={saving} tabIndex={dirty ? 0 : -1}>
        {saving ? <span className="admin-spinner" aria-hidden="true" /> : null}
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Drag-and-drop reordering                                             */
/* ------------------------------------------------------------------ */

export function moveItem<T>(list: T[], from: number, to: number) {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/**
 * Reorder rows by dragging their grip handle (or with arrow keys on the handle).
 * `onReorder` receives the full list in its new order.
 */
export function useSortable<T extends { id: string }>(items: T[], onReorder: (next: T[]) => void, enabled = true) {
  const [armed, setArmed] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)

  const reset = () => {
    setArmed(null)
    setDragId(null)
    setOverId(null)
  }

  const itemProps = (id: string) => ({
    draggable: enabled && armed === id,
    'data-dragging': dragId === id || undefined,
    'data-over': (overId === id && dragId !== id) || undefined,
    onDragStart: (e: React.DragEvent) => {
      setDragId(id)
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', id)
    },
    onDragOver: (e: React.DragEvent) => {
      if (!dragId) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      if (overId !== id) setOverId(id)
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault()
      if (dragId && dragId !== id) {
        const from = items.findIndex((i) => i.id === dragId)
        const to = items.findIndex((i) => i.id === id)
        if (from !== -1 && to !== -1) onReorder(moveItem(items, from, to))
      }
      reset()
    },
    onDragEnd: reset,
  })

  const handleProps = (id: string) => ({
    type: 'button' as const,
    className: 'admin-drag-handle',
    title: enabled ? 'Drag to reorder (or use arrow keys)' : 'Clear search and filters to reorder',
    'aria-label': 'Reorder',
    disabled: !enabled,
    onPointerDown: () => setArmed(id),
    onPointerUp: () => setArmed(null),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
      e.preventDefault()
      const from = items.findIndex((i) => i.id === id)
      const to = e.key === 'ArrowUp' ? from - 1 : from + 1
      if (from === -1 || to < 0 || to >= items.length) return
      onReorder(moveItem(items, from, to))
      const target = e.currentTarget as HTMLElement
      window.setTimeout(() => target.focus(), 0)
    },
    children: <GripVertical size={15} />,
  })

  return { itemProps, handleProps }
}

/** Writes display_order = position for every row whose order changed. */
export async function persistOrder<T extends { id: string; display_order: number }>(
  supabase: SupabaseClient,
  table: string,
  next: T[]
): Promise<T[]> {
  const renumbered = next.map((item, i) => ({ ...item, display_order: i + 1 }))
  const changed = renumbered.filter((item, i) => next[i].display_order !== item.display_order)
  const results = await Promise.all(
    changed.map((item) => supabase.from(table).update({ display_order: item.display_order }).eq('id', item.id))
  )
  const failed = results.find((r) => r.error)
  if (failed?.error) adminToast(failed.error.message, 'err')
  else if (changed.length) adminToast('New order saved')
  return renumbered
}

/* ------------------------------------------------------------------ */
/* Text helpers                                                         */
/* ------------------------------------------------------------------ */

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function matchesQuery(query: string, ...fields: Array<string | null | undefined | string[]>) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return fields.some((f) => (Array.isArray(f) ? f.join(' ') : f || '').toLowerCase().includes(q))
}

/** Google-style search result preview for SEO fields. */
export function SerpPreview({ title, description, url }: { title: string; description: string; url: string }) {
  return (
    <div className="admin-serp">
      <div className="admin-serp-url">{url}</div>
      <div className="admin-serp-title">{title || 'Page title'}</div>
      <div className="admin-serp-desc">{description || 'Add a meta description to control how this page appears in search results.'}</div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* FLIP: rows glide to their new position when the list reorders       */
/* ------------------------------------------------------------------ */

/**
 * Attach the returned ref to a list container and put `data-flip-id` on each
 * child. Whenever `signature` changes, children animate from their old spot.
 */
export function useFlip<T extends HTMLElement>(signature: string) {
  const ref = useRef<T>(null)
  const prev = useRef(new Map<string, { x: number; y: number }>())
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const base = root.getBoundingClientRect()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const next = new Map<string, { x: number; y: number }>()
    root.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((el) => {
      const id = el.dataset.flipId as string
      const r = el.getBoundingClientRect()
      const pos = { x: r.left - base.left, y: r.top - base.top }
      next.set(id, pos)
      const old = prev.current.get(id)
      if (!old || reduce) return
      const dx = old.x - pos.x
      const dy = old.y - pos.y
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], {
        duration: 380,
        easing: 'cubic-bezier(0.2, 0.9, 0.25, 1.05)',
      })
    })
    prev.current = next
  }, [signature])
  return ref
}

/* ------------------------------------------------------------------ */
/* Multi-select + floating bulk action bar                              */
/* ------------------------------------------------------------------ */

export function useSelection(visibleIds: string[]) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  // Only count ids that are still visible (filters may hide some).
  const active = visibleIds.filter((id) => selected.has(id))
  const toggle = useCallback((id: string) => {
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])
  const allOn = visibleIds.length > 0 && active.length === visibleIds.length
  const toggleAll = () => setSelected(allOn ? new Set() : new Set(visibleIds))
  const clear = useCallback(() => setSelected(new Set()), [])
  return { ids: active, count: active.length, has: (id: string) => selected.has(id), toggle, toggleAll, allOn, clear }
}

export function AdminCheckbox({
  checked,
  onChange,
  label,
  indeterminate,
}: {
  checked: boolean
  onChange: () => void
  label: string
  indeterminate?: boolean
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={label}
      className={['admin-check', checked ? 'is-on' : '', indeterminate ? 'is-mixed' : ''].join(' ')}
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {indeterminate ? <path d="M4 8h8" /> : <path d="M3.5 8.5l3 3 6-7" />}
      </svg>
    </button>
  )
}

export function AdminBulkBar({ count, onClear, children }: { count: number; onClear: () => void; children: React.ReactNode }) {
  const target = useAdminPortalTarget()
  useEffect(() => {
    if (!count) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('.admin-drawer-overlay, .admin-dialog-overlay')) onClear()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count, onClear])
  if (!target) return null
  return createPortal(
    <div className={['admin-bulkbar', count ? 'is-visible' : ''].join(' ')} aria-hidden={!count} role="toolbar" aria-label="Bulk actions">
      <span className="admin-bulkbar-count">
        <strong key={count}>{count}</strong> selected
      </span>
      <div className="admin-bulkbar-actions">{children}</div>
      <button type="button" className="admin-icon-btn" aria-label="Clear selection" onClick={onClear} tabIndex={count ? 0 : -1}>
        <X size={15} />
      </button>
    </div>,
    target
  )
}

/* ------------------------------------------------------------------ */
/* Autosaved drafts (browser storage) for editors                       */
/* ------------------------------------------------------------------ */

interface StoredDraft<T> {
  form: T
  at: number
}

/**
 * While `active` (editor open with changes), the form is saved to
 * localStorage under `key`. When the editor opens with a draft waiting,
 * `pending` holds it so the user can restore or discard it.
 */
export function useDraft<T>(key: string | null, form: T, setForm: (f: T) => void, active: boolean) {
  const storageKey = key ? `admin-draft-${key}` : null
  const [pending, setPending] = useState<StoredDraft<T> | null>(null)
  const [checked, setChecked] = useState<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const formRef = useRef(form)
  useEffect(() => {
    formRef.current = form
  })

  useEffect(() => {
    if (!storageKey) return
    const t = setTimeout(() => {
      let found: StoredDraft<T> | null = null
      try {
        const raw = window.localStorage.getItem(storageKey)
        if (raw) found = JSON.parse(raw) as StoredDraft<T>
      } catch {
        found = null
      }
      if (found && JSON.stringify(found.form) === JSON.stringify(formRef.current)) {
        window.localStorage.removeItem(storageKey)
        found = null
      }
      setPending(found)
      setSavedAt(null)
      setChecked(storageKey)
    }, 0)
    return () => clearTimeout(t)
  }, [storageKey])

  useEffect(() => {
    if (!storageKey || checked !== storageKey || pending || !active) return
    const t = setTimeout(() => {
      const at = Date.now()
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ form, at }))
        setSavedAt(at)
      } catch {
        // Storage full or blocked: drafts are best-effort.
      }
    }, 900)
    return () => clearTimeout(t)
  }, [storageKey, checked, pending, active, form])

  const clear = useCallback(() => {
    if (storageKey) window.localStorage.removeItem(storageKey)
    setPending(null)
    setSavedAt(null)
  }, [storageKey])

  const restore = useCallback(() => {
    if (!pending) return
    setForm(pending.form)
    setPending(null)
    adminToast('Draft restored')
  }, [pending, setForm])

  return { pending, savedAt, restore, discard: clear, clear }
}

export interface DraftState {
  pending: { at: number } | null
  savedAt: number | null
  restore: () => void
  discard: () => void
}

export function DraftNotice({ draft }: { draft: DraftState }) {
  if (draft.pending) {
    return (
      <div className="admin-alert admin-alert-info admin-draft-banner" role="status">
        <Info size={16} />
        <span>
          You have an unsaved draft from {new Date(draft.pending.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}.
        </span>
        <button type="button" className="admin-btn admin-btn-sm admin-btn-primary" onClick={draft.restore}>
          Restore
        </button>
        <button type="button" className="admin-btn admin-btn-sm admin-btn-ghost" onClick={draft.discard}>
          Discard
        </button>
      </div>
    )
  }
  if (draft.savedAt) {
    return (
      <div className="admin-draft-saved" key={draft.savedAt}>
        <CheckCircle2 size={12} /> Draft saved in this browser at{' '}
        {new Date(draft.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>
    )
  }
  return null
}

/* ------------------------------------------------------------------ */
/* View transition: morph a clicked card into the editor               */
/* ------------------------------------------------------------------ */

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }

/**
 * Runs `open` inside a View Transition so `from` (the clicked card) morphs
 * into the editor drawer. Falls back to a plain call where unsupported.
 */
export function openWithTransition(from: Element | null, open: () => void) {
  const doc = document as ViewTransitionDoc
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || !(from instanceof HTMLElement) || reduce) {
    open()
    return
  }
  from.style.setProperty('view-transition-name', 'admin-editor')
  document.documentElement.dataset.adminVt = '1'
  const vt = doc.startViewTransition(() => {
    from.style.removeProperty('view-transition-name')
    flushSync(open)
  })
  vt.finished.finally(() => {
    delete document.documentElement.dataset.adminVt
  })
}

/* ------------------------------------------------------------------ */
/* Remove rows from a list with an Undo toast                           */
/* ------------------------------------------------------------------ */

export function removeWithUndo<T extends { id: string }>({
  items,
  list,
  setList,
  message,
  commit,
}: {
  items: T[]
  list: T[]
  setList: React.Dispatch<React.SetStateAction<T[]>>
  message: string
  commit: (ids: string[]) => PromiseLike<{ error: { message: string } | null }>
}) {
  if (!items.length) return
  const ids = new Set(items.map((i) => i.id))
  const order = new Map(list.map((x, i) => [x.id, i]))
  adminUndoableDelete({
    message,
    remove: () => setList((l) => l.filter((x) => !ids.has(x.id))),
    restore: () =>
      setList((l) =>
        [...l.filter((x) => !ids.has(x.id)), ...items].sort((a, b) => (order.get(a.id) ?? -1) - (order.get(b.id) ?? -1))
      ),
    commit: async () => await commit([...ids]),
  })
}
