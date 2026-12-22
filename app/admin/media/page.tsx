'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminConfirm, adminToast } from '@/components/admin/feedback'
import { Image as ImageIcon, Trash2, Upload, Copy } from 'lucide-react'
import { AdminButton, AdminCard, AdminEmpty, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'

interface MediaItem {
  name: string
  url: string
  updatedAt?: string
}

const BUCKET = 'portfolio-media'

export default function AdminMediaPage() {
  const supabase = useMemo(() => createClient(), [])
  const [items, setItems] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.storage.from(BUCKET).list('', {
      limit: 100,
      sortBy: { column: 'updated_at', order: 'desc' },
    })
    if (error) {
      setMessage(error.message)
      setItems([])
      setLoading(false)
      return
    }
    const mapped = (data || [])
      .filter((f) => f.name && !f.name.endsWith('/'))
      .map((f) => {
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(f.name)
        return {
          name: f.name,
          url: pub.publicUrl,
          updatedAt: f.updated_at || undefined,
        }
      })
    setItems(mapped)
    setMessage(null)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => void load(), 0)
    return () => clearTimeout(t)
  }, [load])

  const onUpload = async (file: File | null) => {
    if (!file) return
    setUploading(true)
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const path = `${Date.now()}-${safe}`
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })
    setUploading(false)
    if (error) {
      setMessage(error.message + ' — create a public bucket named portfolio-media in Supabase Storage if missing.')
      return
    }
    await load()
  }

  const onDelete = async (name: string) => {
    if (!(await adminConfirm(`Delete ${name}?`))) return
    await supabase.storage.from(BUCKET).remove([name])
    await load()
    adminToast('Deleted')
  }

  return (
    <div>
      <AdminPageHeader
        title="Media library"
        description="Upload images for projects, blogs, and profile. Copy the public URL into content fields."
        actions={
          <label className="admin-btn admin-btn-primary" style={{ cursor: 'pointer' }}>
            <Upload size={14} />
            <span>{uploading ? 'Uploading…' : 'Upload image'}</span>
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={uploading}
              onChange={(e) => void onUpload(e.target.files?.[0] || null)}
            />
          </label>
        }
      />

      {message ? (
        <AdminCard>
          <p style={{ margin: 0, fontFamily: 'IBM Plex Mono, monospace', fontSize: 12.5, color: '#ff8f8f' }}>{message}</p>
        </AdminCard>
      ) : null}

      {loading ? (
        <AdminSkeleton variant="cards" rows={8} />
      ) : items.length === 0 ? (
        <AdminEmpty>
          No files yet. Create a public Supabase Storage bucket named <code>portfolio-media</code>, then upload.
        </AdminEmpty>
      ) : (
        <div className="admin-grid-3">
          {items.map((item) => (
            <AdminCard key={item.name}>
              <div
                style={{
                  aspectRatio: '16/10',
                  borderRadius: 6,
                  background: `center/cover no-repeat url(${item.url}), #1a1a16`,
                  marginBottom: 12,
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              />
              <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, marginBottom: 10, wordBreak: 'break-all' }}>
                {item.name}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <AdminButton
                  onClick={async () => {
                    await navigator.clipboard.writeText(item.url)
                    setMessage('URL copied')
                  }}
                >
                  <Copy size={14} /> Copy URL
                </AdminButton>
                <AdminButton variant="danger" onClick={() => void onDelete(item.name)}>
                  <Trash2 size={14} /> Delete
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <div style={{ height: 16 }} />
      <AdminCard title="Setup" icon={<ImageIcon size={15} />}>
        <ol style={{ margin: 0, paddingLeft: 18, color: 'rgba(255,255,255,0.65)', fontFamily: 'IBM Plex Mono, monospace', fontSize: 12.5, lineHeight: 1.7 }}>
          <li>Supabase → Storage → New bucket → name <code>portfolio-media</code> → Public</li>
          <li>Allow authenticated upload / public read</li>
          <li>Upload here and paste URLs into Projects / Blogs / Settings</li>
        </ol>
      </AdminCard>
    </div>
  )
}
