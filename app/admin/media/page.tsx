'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminToast, adminUndoableDelete } from '@/components/admin/feedback'
import { CheckCircle2, Copy, ExternalLink, Image as ImageIcon, Trash2, UploadCloud, X, XCircle } from 'lucide-react'
import { AdminButton, AdminCard, AdminEmpty, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import { AdminAlert, AdminToolbar, matchesQuery } from '@/components/admin/kit'

interface MediaItem {
  name: string
  url: string
  size?: number
  updatedAt?: string
}

interface UploadJob {
  id: string
  name: string
  state: 'uploading' | 'done' | 'error'
  error?: string
}

const BUCKET = 'portfolio-media'
const MAX_BYTES = 10 * 1024 * 1024

function formatBytes(n?: number) {
  if (!n) return ''
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

const displayName = (name: string) => name.replace(/^\d{10,}-/, '')

export default function AdminMediaPage() {
  const supabase = useMemo(() => createClient(), [])
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [bucketError, setBucketError] = useState<string | null>(null)
  const [jobs, setJobs] = useState<UploadJob[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState<MediaItem | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.storage.from(BUCKET).list('', {
      limit: 200,
      sortBy: { column: 'updated_at', order: 'desc' },
    })
    if (error) {
      setBucketError(error.message)
      setItems([])
      setLoading(false)
      return
    }
    setItems(
      (data || [])
        .filter((f) => f.name && !f.name.endsWith('/') && f.name !== '.emptyFolderPlaceholder')
        .map((f) => ({
          name: f.name,
          url: supabase.storage.from(BUCKET).getPublicUrl(f.name).data.publicUrl,
          size: (f.metadata as { size?: number } | null)?.size,
          updatedAt: f.updated_at || undefined,
        }))
    )
    setBucketError(null)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => void load(), 0)
    return () => clearTimeout(t)
  }, [load])

  const uploadFiles = async (files: FileList | File[] | null) => {
    const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'))
    if (!list.length) {
      if (files && Array.from(files).length) adminToast('Only image files can be uploaded here', 'err')
      return
    }
    const batch: UploadJob[] = list.map((f, i) => ({ id: `${Date.now()}-${i}`, name: f.name, state: 'uploading' }))
    setJobs((prev) => [...batch, ...prev].slice(0, 8))

    let ok = 0
    await Promise.all(
      list.map(async (file, i) => {
        const job = batch[i]
        const update = (patch: Partial<UploadJob>) => setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, ...patch } : j)))
        if (file.size > MAX_BYTES) {
          update({ state: 'error', error: 'Larger than 10 MB' })
          return
        }
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
        const { error } = await supabase.storage.from(BUCKET).upload(`${Date.now()}-${safe}`, file, { cacheControl: '3600', upsert: false })
        if (error) update({ state: 'error', error: error.message })
        else {
          ok++
          update({ state: 'done' })
        }
      })
    )
    if (ok) {
      adminToast(ok === 1 ? 'Image uploaded' : `${ok} images uploaded`)
      await load()
    } else {
      adminToast('Upload failed. Check that the portfolio-media bucket exists and is public.', 'err')
    }
    window.setTimeout(() => setJobs((prev) => prev.filter((j) => j.state !== 'done')), 2500)
  }

  const onDelete = (item: MediaItem) => {
    const index = items.findIndex((i) => i.name === item.name)
    if (preview?.name === item.name) setPreview(null)
    adminUndoableDelete({
      message: `${displayName(item.name)} deleted`,
      remove: () => setItems((list) => list.filter((i) => i.name !== item.name)),
      restore: () =>
        setItems((list) => {
          const next = list.filter((i) => i.name !== item.name)
          next.splice(Math.max(0, index), 0, item)
          return next
        }),
      commit: async () => await supabase.storage.from(BUCKET).remove([item.name]),
    })
  }

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text)
    adminToast(label)
  }

  useEffect(() => {
    if (!preview) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreview(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview])

  // Paste an image from the clipboard anywhere on the page to upload it.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files || [])
      if (files.length) void uploadFiles(files)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  })

  const visible = items.filter((i) => matchesQuery(query, i.name))
  const totalSize = items.reduce((n, i) => n + (i.size || 0), 0)

  return (
    <div>
      <AdminPageHeader
        title="Media library"
        description="Upload images for projects, blogs and your profile, then copy the URL into any image field."
        actions={
          <AdminButton variant="primary" onClick={() => inputRef.current?.click()} data-hotkey="new" title="Upload (N)">
            <UploadCloud size={15} /> Upload images
          </AdminButton>
        }
      />

      {bucketError ? (
        <AdminAlert tone="err">
          {bucketError}. Create a public Supabase Storage bucket named <code>portfolio-media</code> (see Setup below).
        </AdminAlert>
      ) : null}

      <button
        type="button"
        className={['admin-dropzone', dragOver ? 'is-over' : ''].join(' ')}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          void uploadFiles(e.dataTransfer.files)
        }}
      >
        <span className="admin-dropzone-icon">
          <UploadCloud size={26} />
        </span>
        <strong>{dragOver ? 'Drop to upload' : 'Drag & drop images here'}</strong>
        <span>or click to browse · paste from clipboard · PNG, JPG, WebP, SVG up to 10 MB</span>
      </button>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void uploadFiles(e.target.files); e.target.value = '' }} />

      {jobs.length ? (
        <div className="admin-upload-list">
          {jobs.map((j) => (
            <div key={j.id} className={['admin-upload-item', `is-${j.state}`].join(' ')}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.name}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: j.state === 'error' ? '#ff8f8f' : j.state === 'done' ? 'var(--admin-accent)' : 'var(--admin-muted)' }}>
                {j.state === 'done' ? <CheckCircle2 size={13} /> : j.state === 'error' ? <XCircle size={13} /> : null}
                {j.state === 'uploading' ? 'Uploading…' : j.state === 'done' ? 'Done' : j.error}
              </span>
              <span className="admin-upload-track">
                <span />
              </span>
            </div>
          ))}
        </div>
      ) : null}

      <AdminToolbar search={query} onSearch={setQuery} placeholder="Search files…" count={`${items.length} files · ${formatBytes(totalSize) || '0 KB'}`} />

      {loading ? (
        <AdminSkeleton variant="cards" rows={8} />
      ) : items.length === 0 ? (
        <AdminEmpty icon={<ImageIcon size={22} />}>No images yet. Drop some above to get started.</AdminEmpty>
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<ImageIcon size={22} />}>No files match “{query}”.</AdminEmpty>
      ) : (
        <div className="admin-media-grid">
          {visible.map((item, i) => (
            <div key={item.name} className="admin-media-tile" style={{ animationDelay: `${Math.min(i, 10) * 30}ms` }}>
              <button
                type="button"
                className="admin-media-img"
                style={{ backgroundImage: `url(${item.url})` }}
                onClick={() => setPreview(item)}
                aria-label={`Preview ${displayName(item.name)}`}
              />
              <div className="admin-media-info">
                <div>
                  <div className="admin-media-name" title={item.name}>
                    {displayName(item.name)}
                  </div>
                  <div className="admin-media-meta">
                    {formatBytes(item.size)}
                    {item.updatedAt ? ` · ${new Date(item.updatedAt).toLocaleDateString()}` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <AdminButton className="admin-btn-sm" onClick={() => void copy(item.url, 'URL copied')}>
                    <Copy size={12} /> Copy URL
                  </AdminButton>
                  <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => void onDelete(item)} aria-label="Delete">
                    <Trash2 size={13} />
                  </AdminButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ height: 16 }} />
      <AdminCard title="Setup" icon={<ImageIcon size={15} />}>
        <ol style={{ margin: 0, paddingLeft: 18, color: 'var(--admin-muted)', fontFamily: 'var(--admin-mono)', fontSize: 12.5, lineHeight: 1.7 }}>
          <li>
            Supabase → Storage → New bucket → name <code>portfolio-media</code> → Public
          </li>
          <li>Allow authenticated upload / public read</li>
          <li>Upload here and paste URLs into Projects / Blogs / Settings</li>
        </ol>
      </AdminCard>

      {preview ? (
        <div className="admin-lightbox" onClick={() => setPreview(null)} role="dialog" aria-modal="true" aria-label="Image preview">
          <button type="button" className="admin-btn admin-btn-icon admin-lightbox-close" aria-label="Close" onClick={() => setPreview(null)}>
            <X size={16} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview.url} alt={displayName(preview.name)} onClick={(e) => e.stopPropagation()} />
          <div className="admin-lightbox-bar" onClick={(e) => e.stopPropagation()}>
            <span>
              {displayName(preview.name)} {preview.size ? `· ${formatBytes(preview.size)}` : ''}
            </span>
            <AdminButton className="admin-btn-sm" onClick={() => void copy(preview.url, 'URL copied')}>
              <Copy size={12} /> Copy URL
            </AdminButton>
            <AdminButton className="admin-btn-sm" onClick={() => void copy(`![${displayName(preview.name)}](${preview.url})`, 'Markdown copied')}>
              <Copy size={12} /> Copy Markdown
            </AdminButton>
            <a className="admin-btn admin-btn-sm" href={preview.url} target="_blank" rel="noreferrer">
              <ExternalLink size={12} /> Open
            </a>
            <AdminButton className="admin-btn-sm" variant="danger" onClick={() => void onDelete(preview)}>
              <Trash2 size={12} /> Delete
            </AdminButton>
          </div>
        </div>
      ) : null}
    </div>
  )
}
