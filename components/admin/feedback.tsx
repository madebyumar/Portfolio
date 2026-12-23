'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export type AdminToastTone = 'ok' | 'err' | 'info'

export interface AdminToastAction {
  label: string
  onClick: () => void
}

interface ToastItem {
  id: number
  message: string
  tone: AdminToastTone
  leaving: boolean
  action?: AdminToastAction
  duration: number
}

const TOAST_MS = 3600
const TOAST_EVENT = 'admin:toast'
const CONFIRM_EVENT = 'admin:confirm'

let toastHostMounted = false
let confirmHostMounted = false

/** Show a small animated notification in the bottom-right corner. */
export function adminToast(
  message: string,
  tone: AdminToastTone = 'ok',
  options: { action?: AdminToastAction; duration?: number } = {}
) {
  if (typeof window === 'undefined') return
  if (!toastHostMounted) {
    if (tone === 'err') window.alert(message)
    return
  }
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { message, tone, ...options } }))
}

const UNDO_MS = 6000

/**
 * Delete with an Undo window instead of an "are you sure" dialog.
 * `remove` hides the item right away, `restore` puts it back if the user
 * clicks Undo, and `commit` runs the real delete once the window closes.
 */
export function adminUndoableDelete({
  message,
  remove,
  restore,
  commit,
}: {
  message: string
  remove: () => void
  restore: () => void
  commit: () => Promise<{ error?: { message: string } | null } | void>
}) {
  let undone = false
  remove()
  const timer = window.setTimeout(async () => {
    if (undone) return
    window.removeEventListener('beforeunload', flush)
    const res = await commit()
    if (res && res.error) {
      restore()
      adminToast(res.error.message, 'err')
    }
  }, UNDO_MS)
  // If the tab closes during the undo window, still delete.
  function flush() {
    if (!undone) void commit()
  }
  window.addEventListener('beforeunload', flush)
  adminToast(message, 'info', {
    duration: UNDO_MS,
    action: {
      label: 'Undo',
      onClick: () => {
        undone = true
        window.clearTimeout(timer)
        window.removeEventListener('beforeunload', flush)
        restore()
        adminToast('Restored')
      },
    },
  })
}

export function AdminToastHost() {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 260)
  }, [])

  useEffect(() => {
    toastHostMounted = true
    const onToast = (e: Event) => {
      const { message, tone, action, duration } = (
        e as CustomEvent<{ message: string; tone: AdminToastTone; action?: AdminToastAction; duration?: number }>
      ).detail
      const id = nextId.current++
      const ms = duration || TOAST_MS
      setToasts((list) => [...list.slice(-3), { id, message, tone, action, duration: ms, leaving: false }])
      window.setTimeout(() => dismiss(id), ms)
    }
    window.addEventListener(TOAST_EVENT, onToast)
    return () => {
      toastHostMounted = false
      window.removeEventListener(TOAST_EVENT, onToast)
    }
  }, [dismiss])

  return (
    <div className="admin-toast-host" aria-live="polite" role="status">
      {toasts.map((t) => {
        const Icon = t.tone === 'ok' ? CheckCircle2 : t.tone === 'err' ? XCircle : Info
        return (
          <div
            key={t.id}
            className={['admin-toast', `admin-toast-${t.tone}`, t.leaving ? 'is-leaving' : ''].join(' ')}
            style={{ '--toast-ms': `${t.duration}ms` } as React.CSSProperties}
          >
            <Icon size={15} className="admin-toast-icon" />
            <span className="admin-toast-msg">{t.message}</span>
            {t.action ? (
              <button
                type="button"
                className="admin-toast-action"
                onClick={() => {
                  t.action?.onClick()
                  dismiss(t.id)
                }}
              >
                {t.action.label}
              </button>
            ) : null}
            <button type="button" className="admin-toast-close" aria-label="Dismiss" onClick={() => dismiss(t.id)}>
              <X size={13} />
            </button>
            <span className="admin-toast-timer" />
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Confirm dialog                                                      */
/* ------------------------------------------------------------------ */

interface ConfirmOptions {
  title?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

interface ConfirmRequest extends ConfirmOptions {
  message: string
  resolve: (ok: boolean) => void
}

/** Animated replacement for window.confirm(). Resolves true when confirmed. */
export function adminConfirm(message: string, options: ConfirmOptions = {}): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (!confirmHostMounted) return Promise.resolve(window.confirm(message))
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent(CONFIRM_EVENT, { detail: { danger: true, ...options, message, resolve } }))
  })
}

export function AdminConfirmHost() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null)
  const [leaving, setLeaving] = useState(false)
  const confirmBtn = useRef<HTMLButtonElement>(null)

  const close = useCallback(
    (ok: boolean) => {
      if (!request) return
      request.resolve(ok)
      setLeaving(true)
      window.setTimeout(() => {
        setRequest(null)
        setLeaving(false)
      }, 180)
    },
    [request]
  )

  useEffect(() => {
    confirmHostMounted = true
    const onConfirm = (e: Event) => {
      setLeaving(false)
      setRequest((e as CustomEvent<ConfirmRequest>).detail)
    }
    window.addEventListener(CONFIRM_EVENT, onConfirm)
    return () => {
      confirmHostMounted = false
      window.removeEventListener(CONFIRM_EVENT, onConfirm)
    }
  }, [])

  useEffect(() => {
    if (!request) return
    confirmBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [request, close])

  if (!request) return null

  return (
    <div className={['admin-dialog-overlay', leaving ? 'is-leaving' : ''].join(' ')} onClick={() => close(false)}>
      <div
        className="admin-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={['admin-dialog-icon', request.danger ? 'is-danger' : ''].join(' ')}>
          <AlertTriangle size={20} />
        </div>
        <h2 id="admin-dialog-title">{request.title || 'Are you sure?'}</h2>
        <p>{request.message}</p>
        <div className="admin-dialog-actions">
          <button type="button" className="admin-btn" onClick={() => close(false)}>
            {request.cancelLabel || 'Cancel'}
          </button>
          <button
            ref={confirmBtn}
            type="button"
            className={['admin-btn', request.danger ? 'admin-btn-danger-solid' : 'admin-btn-primary'].join(' ')}
            onClick={() => close(true)}
          >
            {request.confirmLabel || (request.danger ? 'Delete' : 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Celebration burst (first publish, milestones)                        */
/* ------------------------------------------------------------------ */

/** Small confetti burst from a point (defaults to screen centre). */
export function adminCelebrate(origin?: { x: number; y: number }) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const x = origin?.x ?? window.innerWidth / 2
  const y = origin?.y ?? window.innerHeight / 2
  const layer = document.createElement('div')
  layer.className = 'admin-confetti'
  layer.setAttribute('aria-hidden', 'true')
  document.body.appendChild(layer)
  const accent = getComputedStyle(document.querySelector('.admin-root') || document.body).getPropertyValue('--admin-accent').trim() || '#d4ff3f'
  const colors = [accent, '#ffffff', '#7cc4ff', '#ffb450', '#ff8fd0']
  for (let i = 0; i < 46; i++) {
    const piece = document.createElement('span')
    const angle = Math.random() * Math.PI * 2
    const dist = 90 + Math.random() * 190
    const dx = Math.cos(angle) * dist
    const dy = Math.sin(angle) * dist - 120
    piece.style.left = `${x}px`
    piece.style.top = `${y}px`
    piece.style.background = colors[i % colors.length]
    if (i % 3 === 0) piece.style.borderRadius = '50%'
    layer.appendChild(piece)
    piece.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.6) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 220}px)) scale(0.8) rotate(${Math.random() * 900}deg)`, opacity: 0 },
      ],
      { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(0.15, 0.7, 0.3, 1)', fill: 'forwards' }
    )
  }
  window.setTimeout(() => layer.remove(), 2000)
}
