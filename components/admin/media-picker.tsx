'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Check, ImagePlus, Images, Search, UploadCloud, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { adminToast } from './feedback'

export const MEDIA_BUCKET = 'portfolio-media'
const MAX_BYTES = 10 * 1024 * 1024

export interface MediaFile {
  name: string
  url: string
}

export const mediaDisplayName = (name: string) => name.replace(/^\d{10,}-/, '')

/** Upload one image to the media bucket and return its public URL. */
export async function uploadToMedia(supabase: SupabaseClient, file: File): Promise<{ url?: string; error?: string }> {
  if (!file.type.startsWith('image/')) return { error: 'Only images can be uploaded' }
  if (file.size > MAX_BYTES) return { error: `${file.name} is larger than 10 MB` }
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '-') || 'image.png'
  const path = `${Date.now()}-${safe}`
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) return { error: error.message }
  return { url: supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl }
}

async function listMedia(supabase: SupabaseClient): Promise<MediaFile[]> {
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).list('', { limit: 300, sortBy: { column: 'updated_at', order: 'desc' } })
  if (error) {
    adminToast(error.message, 'err')
    return []
  }
  return (data || [])
    .filter((f) => f.name && !f.name.endsWith('/') && f.name !== '.emptyFolderPlaceholder')
    .map((f) => ({ name: f.name, url: supabase.storage.from(MEDIA_BUCKET).getPublicUrl(f.name).data.publicUrl }))
}

/** Modal that lists the media library; click an image to pick it. */
export function AdminMediaPicker({
  open,
  onClose,
  onPick,
  current,
}: {
  open: boolean
  onClose: () => void
  onPick: (file: MediaFile) => void
  current?: string
}) {
  const supabase = useMemo(() => createClient(), [])
  const [items, setItems] = useState<MediaFile[] | null>(null)
  const [query, setQuery] = useState('')
  const [uploading, setUploading] = useState(0)
  const [dragOver, setDragOver] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const [target, setTarget] = useState<Element | null>(null)

  useEffect(() => {
    if (!open) return
    const t = setTimeout(async () => {
      setTarget(document.querySelector('.admin-root') || document.body)
      setLeaving(false)
      setItems(await listMedia(supabase))
    }, 0)
    return () => clearTimeout(t)
  }, [open, supabase])

  const close = useCallback(() => {
    setLeaving(true)
    window.setTimeout(() => {
      setLeaving(false)
      onClose()
    }, 180)
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close()
      }
    }
    // Capture so the drawer underneath does not also close.
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, close])

  const upload = async (files: FileList | File[] | null) => {
    const list = Array.from(files || [])
    if (!list.length) return
    setUploading((n) => n + list.length)
    const results = await Promise.all(list.map((f) => uploadToMedia(supabase, f)))
    setUploading((n) => n - list.length)
    const failed = results.find((r) => r.error)
    if (failed?.error) adminToast(failed.error, 'err')
    const ok = results.filter((r) => r.url)
    if (ok.length) {
      adminToast(ok.length === 1 ? 'Image uploaded' : `${ok.length} images uploaded`)
      setItems(await listMedia(supabase))
    }
  }

  if (!open || !target) return null
  const visible = (items || []).filter((i) => !query.trim() || i.name.toLowerCase().includes(query.trim().toLowerCase()))

  return createPortal(
    <div className={['admin-picker-overlay', leaving ? 'is-leaving' : ''].join(' ')} onMouseDown={close}>
      <div
        className={['admin-picker', dragOver ? 'is-over' : ''].join(' ')}
        role="dialog"
        aria-modal="true"
        aria-label="Choose an image"
        onMouseDown={(e) => e.stopPropagation()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setDragOver(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          void upload(e.dataTransfer.files)
        }}
      >
        <header className="admin-picker-head">
          <h2>
            <Images size={16} /> Media library
          </h2>
          <label className="admin-toolbar-search admin-picker-search">
            <Search size={14} />
            <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search images…" />
          </label>
          <button type="button" className="admin-btn admin-btn-primary" onClick={() => inputRef.current?.click()}>
            {uploading ? <span className="admin-spinner" aria-hidden="true" /> : <UploadCloud size={14} />}
            {uploading ? `Uploading ${uploading}…` : 'Upload'}
          </button>
          <button type="button" className="admin-icon-btn" aria-label="Close" onClick={close}>
            <X size={17} />
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              void upload(e.target.files)
              e.target.value = ''
            }}
          />
        </header>

        <div className="admin-picker-body">
          {items === null ? (
            <div className="admin-picker-grid">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className="admin-shimmer" style={{ aspectRatio: '4 / 3', borderRadius: 10 }} />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="admin-picker-empty">
              <ImagePlus size={28} />
              <strong>{items.length ? 'No images match your search' : 'Your library is empty'}</strong>
              <span>Drop images anywhere in this window to upload them.</span>
            </div>
          ) : (
            <div className="admin-picker-grid">
              {visible.map((item, i) => {
                const selected = current === item.url
                return (
                  <button
                    key={item.name}
                    type="button"
                    className={['admin-picker-tile', selected ? 'is-selected' : ''].join(' ')}
                    style={{ animationDelay: `${Math.min(i, 16) * 20}ms` }}
                    onClick={() => {
                      onPick(item)
                      close()
                    }}
                    title={mediaDisplayName(item.name)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt="" loading="lazy" />
                    <span className="admin-picker-name">{mediaDisplayName(item.name)}</span>
                    {selected ? (
                      <span className="admin-picker-check">
                        <Check size={13} strokeWidth={3} />
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          )}
        </div>
        {dragOver ? (
          <div className="admin-picker-drop">
            <UploadCloud size={30} />
            Drop to upload
          </div>
        ) : null}
      </div>
    </div>,
    target
  )
}

/** Image URL field with a thumbnail, a "Choose" button and drag-drop upload. */
export function AdminImageInput({
  value,
  onChange,
  placeholder = 'https://… or choose from the library',
  id,
}: {
  value: string
  onChange: (url: string) => void
  placeholder?: string
  id?: string
}) {
  const supabase = useMemo(() => createClient(), [])
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [broken, setBroken] = useState<string | null>(null)

  const uploadOne = async (file?: File) => {
    if (!file) return
    setBusy(true)
    const res = await uploadToMedia(supabase, file)
    setBusy(false)
    if (res.error) adminToast(res.error, 'err')
    else if (res.url) {
      onChange(res.url)
      adminToast('Image uploaded and selected')
    }
  }

  return (
    <div
      className={['admin-image-input', over ? 'is-over' : ''].join(' ')}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return
        e.preventDefault()
        setOver(false)
        void uploadOne(e.dataTransfer.files[0])
      }}
    >
      <button type="button" className="admin-image-thumb" onClick={() => setOpen(true)} aria-label="Choose image from library">
        {busy ? (
          <span className="admin-spinner" aria-hidden="true" />
        ) : value && broken !== value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" onError={() => setBroken(value)} />
        ) : (
          <ImagePlus size={18} />
        )}
      </button>
      <input id={id} className="admin-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <button type="button" className="admin-btn admin-btn-sm" onClick={() => setOpen(true)}>
        <Images size={13} /> Choose
      </button>
      {value ? (
        <button type="button" className="admin-icon-btn" aria-label="Clear image" onClick={() => onChange('')}>
          <X size={14} />
        </button>
      ) : null}
      <AdminMediaPicker open={open} onClose={() => setOpen(false)} onPick={(f) => onChange(f.url)} current={value} />
    </div>
  )
}
