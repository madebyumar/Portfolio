'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminToast } from '@/components/admin/feedback'
import { Layers, Pencil, Plus, Trash2 } from 'lucide-react'
import { AdminButton, AdminChip, AdminEmpty, AdminField, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import {
  AdminCounter,
  AdminDrawer,
  AdminSwitch,
  AdminToolbar,
  matchesQuery,
  persistOrder,
  removeWithUndo,
  useEditor,
  useFlip,
  useSortable,
} from '@/components/admin/kit'

interface ServiceItem {
  id: string
  num: string
  tag: string
  title: string
  description: string
  display_order: number
  is_published: boolean
}

type Filter = 'all' | 'published' | 'hidden'

const EMPTY_FORM = { num: '01', tag: '', title: '', description: '', display_order: 1, is_published: true }

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<ServiceItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const editor = useEditor(EMPTY_FORM)
  const { form, patch } = editor

  const supabase = useMemo(() => createClient(), [])

  const fetchServices = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('services').select('*').order('display_order', { ascending: true })
    if (data) setServices(data as ServiceItem[])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchServices()
    }, 0)
    return () => clearTimeout(t)
  }, [fetchServices])

  const openAdd = () => {
    setEditing(null)
    editor.start({ ...EMPTY_FORM, num: String(services.length + 1).padStart(2, '0'), display_order: services.length + 1 })
  }

  const openEdit = (s: ServiceItem) => {
    setEditing(s)
    editor.start({
      num: s.num,
      tag: s.tag,
      title: s.title,
      description: s.description,
      display_order: s.display_order,
      is_published: s.is_published,
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      num: form.num.trim(),
      tag: form.tag.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      display_order: form.display_order,
      is_published: form.is_published,
    }
    const { error } = editing
      ? await supabase.from('services').update(payload).eq('id', editing.id)
      : await supabase.from('services').insert([payload])
    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    editor.close()
    adminToast(editing ? 'Service updated' : 'Service added')
    void fetchServices()
  }

  const handleDelete = (s: ServiceItem) =>
    removeWithUndo({
      items: [s],
      list: services,
      setList: setServices,
      message: `“${s.title}” deleted`,
      commit: (ids) => supabase.from('services').delete().in('id', ids),
    })

  const togglePublished = async (s: ServiceItem, value: boolean) => {
    setServices((list) => list.map((x) => (x.id === s.id ? { ...x, is_published: value } : x)))
    const { error } = await supabase.from('services').update({ is_published: value }).eq('id', s.id)
    if (error) {
      adminToast(error.message, 'err')
      setServices((list) => list.map((x) => (x.id === s.id ? { ...x, is_published: !value } : x)))
    } else adminToast(value ? `“${s.title}” is visible on the homepage` : `“${s.title}” hidden`)
  }

  const visible = services.filter((s) => {
    if (filter === 'published' && !s.is_published) return false
    if (filter === 'hidden' && s.is_published) return false
    return matchesQuery(query, s.title, s.tag, s.description)
  })

  const flipRef = useFlip<HTMLDivElement>(visible.map((v) => v.id).join(','))
  const { itemProps, handleProps } = useSortable(
    services,
    async (next) => {
      setServices(next)
      setServices(await persistOrder(supabase, 'services', next))
    },
    filter === 'all' && !query.trim()
  )

  return (
    <div>
      <AdminPageHeader
        title="Services (What I Do)"
        description="Homepage service cards. Drag the grip to reorder; the switch hides a card without deleting it."
        actions={
          <AdminButton variant="primary" onClick={openAdd} data-hotkey="new" title="New service (N)">
            <Plus size={15} /> Add service
          </AdminButton>
        }
      />

      <AdminToolbar search={query} onSearch={setQuery} placeholder="Search services…" count={`${visible.length} of ${services.length}`}>
        {(['all', 'published', 'hidden'] as Filter[]).map((f) => (
          <AdminChip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'published' ? 'Visible' : 'Hidden'}
            <span className="admin-chip-count">
              {f === 'all' ? services.length : services.filter((s) => (f === 'published' ? s.is_published : !s.is_published)).length}
            </span>
          </AdminChip>
        ))}
      </AdminToolbar>

      {loading ? (
        <AdminSkeleton rows={5} />
      ) : services.length === 0 ? (
        <AdminEmpty icon={<Layers size={22} />} action={<AdminButton variant="primary" onClick={openAdd}><Plus size={14} /> Add a service</AdminButton>}>
          No service cards yet.
        </AdminEmpty>
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<Layers size={22} />}>Nothing matches these filters.</AdminEmpty>
      ) : (
        <div className="admin-list" ref={flipRef}>
          {visible.map((s) => (
            <div key={s.id} data-flip-id={s.id} className="admin-row" {...itemProps(s.id)} style={s.is_published ? undefined : { opacity: 0.6 }}>
              <button {...handleProps(s.id)} />
              <span className="admin-order" style={{ fontSize: 13 }}>
                {s.num}
              </span>
              <div className="admin-row-main">
                <div className="admin-row-title">
                  {s.title}
                  {s.tag ? <span className="admin-tag is-accent">{s.tag}</span> : null}
                </div>
                <div className="admin-row-sub">{s.description}</div>
              </div>
              <div className="admin-row-actions">
                <AdminSwitch size="sm" checked={s.is_published} onChange={(v) => void togglePublished(s, v)} label={s.is_published ? 'Visible' : 'Hidden'} />
                <AdminButton className="admin-btn-sm" onClick={() => openEdit(s)}>
                  <Pencil size={12} /> Edit
                </AdminButton>
                <AdminButton className="admin-btn-sm" variant="danger" onClick={() => handleDelete(s)}>
                  <Trash2 size={12} /> Delete
                </AdminButton>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminDrawer
        open={editor.open}
        title={editing ? 'Edit service' : 'New service'}
        onClose={editor.close}
        onSubmit={handleSave}
        dirty={editor.dirty}
        saving={saving}
        submitLabel={editing ? 'Save changes' : 'Add service'}
        preview={
          <div className="admin-pv-card">
            <div className="admin-pv-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="admin-pv-stat" style={{ border: 'none', padding: 0 }}>
                  <strong>{form.num || '01'}</strong>
                </span>
                {form.tag ? <span className="admin-tag is-accent">{form.tag}</span> : null}
              </div>
              <div className="admin-pv-title">{form.title || <span className="admin-pv-placeholder">Service title</span>}</div>
              <div className="admin-pv-text">{form.description || <span className="admin-pv-placeholder">Describe what you deliver.</span>}</div>
            </div>
          </div>
        }
      >
        <div className="admin-form-grid">
          <AdminField label="Number">
            <input className="admin-input" value={form.num} onChange={(e) => patch({ num: e.target.value })} />
          </AdminField>
          <AdminField label="Tag">
            <input className="admin-input" placeholder="Backend" value={form.tag} onChange={(e) => patch({ tag: e.target.value })} />
          </AdminField>
        </div>
        <AdminField label="Title" required>
          <input className="admin-input" required value={form.title} onChange={(e) => patch({ title: e.target.value })} />
        </AdminField>
        <AdminField label="Description" required aside={<AdminCounter value={form.description} max={260} ideal={140} />}>
          <textarea className="admin-textarea" required rows={5} value={form.description} onChange={(e) => patch({ description: e.target.value })} />
        </AdminField>
        <AdminSwitch checked={form.is_published} onChange={(v) => patch({ is_published: v })} label="Visible on homepage" />
      </AdminDrawer>
    </div>
  )
}
