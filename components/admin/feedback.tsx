'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export type AdminToastTone = 'ok' | 'err' | 'info'

interface ToastItem {
  id: number
  message: string
  tone: AdminToastTone
  leaving: boolean
}

const TOAST_MS = 3600
const TOAST_EVENT = 'admin:toast'
const CONFIRM_EVENT = 'admin:confirm'

let toastHostMounted = false
let confirmHostMounted = false

/** Show a small animated notification in the bottom-right corner. */
export function adminToast(message: string, tone: AdminToastTone = 'ok') {
  if (typeof window === 'undefined') return
  if (!toastHostMounted) {
    if (tone === 'err') window.alert(message)
    return
  }
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { message, tone } }))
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
      const { message, tone } = (e as CustomEvent<{ message: string; tone: AdminToastTone }>).detail
      const id = nextId.current++
      setToasts((list) => [...list.slice(-3), { id, message, tone, leaving: false }])
      window.setTimeout(() => dismiss(id), TOAST_MS)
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
            style={{ '--toast-ms': `${TOAST_MS}ms` } as React.CSSProperties}
          >
            <Icon size={15} className="admin-toast-icon" />
            <span className="admin-toast-msg">{t.message}</span>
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
