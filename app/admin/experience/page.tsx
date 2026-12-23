'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminToast } from '@/components/admin/feedback'
import { Clock, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { AdminButton, AdminEmpty, AdminField, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import { AdminDrawer, AdminToolbar, matchesQuery, persistOrder, removeWithUndo, useEditor, useFlip, useSortable } from '@/components/admin/kit'

interface ExperienceItem {
  id: string
  role: string
  company: string
  period: string
  location: string | null
  bullets: string[]
  display_order: number
}

const EMPTY_FORM = { role: '', company: '', period: '', location: '', bullets: '', display_order: 1 }

const splitTags = (v: string) =>
  v
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

export default function AdminExperiencePage() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<ExperienceItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')
  const editor = useEditor(EMPTY_FORM)
  const { form, patch } = editor

  const supabase = useMemo(() => createClient(), [])

  const fetchExperiences = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('experiences').select('*').order('display_order', { ascending: true })
    if (data) setExperiences(data)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchExperiences()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchExperiences])

  const openAdd = () => {
    setEditing(null)
    editor.start({
      role: '',
      company: '',
      period: '2025 → PRESENT',
      location: 'Remote',
      bullets: 'Laravel, Node.js, PostgreSQL',
      display_order: experiences.length + 1,
    })
  }

  const openEdit = (x: ExperienceItem) => {
    setEditing(x)
    editor.start({
      role: x.role,
      company: x.company,
      period: x.period,
      location: x.location || '',
      bullets: (x.bullets || []).join(', '),
      display_order: x.display_order,
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      role: form.role.trim(),
      company: form.company.trim(),
      period: form.period.trim(),
      location: form.location.trim() || null,
      bullets: splitTags(form.bullets),
      display_order: form.display_order,
    }
    const { error } = editing
      ? await supabase.from('experiences').update(payload).eq('id', editing.id)
      : await supabase.from('experiences').insert([payload])
    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    editor.close()
    adminToast(editing ? 'Experience updated' : 'Experience added')
    void fetchExperiences()
  }

  const handleDelete = (x: ExperienceItem) =>
    removeWithUndo({
      items: [x],
      list: experiences,
      setList: setExperiences,
      message: `“${x.role}” removed from your timeline`,
      commit: (ids) => supabase.from('experiences').delete().in('id', ids),
    })

  const visible = experiences.filter((x) => matchesQuery(query, x.role, x.company, x.period, x.location, x.bullets))
  const flipRef = useFlip<HTMLDivElement>(visible.map((v) => v.id).join(','))
  const { itemProps, handleProps } = useSortable(
    experiences,
    async (next) => {
      setExperiences(next)
      setExperiences(await persistOrder(supabase, 'experiences', next))
    },
    !query.trim()
  )

  return (
    <div>
      <AdminPageHeader
        title="Work Experience & Career"
        description="Your career timeline, newest first. Drag the grip to reorder."
        actions={
          <AdminButton variant="primary" onClick={openAdd} data-hotkey="new" title="New entry (N)">
            <Plus size={15} /> Add experience
          </AdminButton>
        }
      />

      <AdminToolbar search={query} onSearch={setQuery} placeholder="Search role, company, tech…" count={`${experiences.length} roles`} />

      {loading ? (
        <AdminSkeleton rows={4} />
      ) : experiences.length === 0 ? (
        <AdminEmpty icon={<Clock size={22} />} action={<AdminButton variant="primary" onClick={openAdd}><Plus size={14} /> Add your first role</AdminButton>}>
          No experience entries yet.
        </AdminEmpty>
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<Clock size={22} />}>Nothing matches “{query}”.</AdminEmpty>
      ) : (
        <div className="admin-timeline" ref={flipRef}>
          {visible.map((x) => (
            <div key={x.id} data-flip-id={x.id} className="admin-timeline-item" {...itemProps(x.id)}>
              <span className="admin-timeline-dot" aria-hidden="true" />
              <div className="admin-timeline-card">
                <button {...handleProps(x.id)} />
                <div className="admin-row-main">
                  <span className="admin-timeline-period">{x.period}</span>
                  <div className="admin-timeline-role">{x.role}</div>
                  <div className="admin-timeline-meta">
                    {x.company}
                    {x.location ? (
                      <>
                        {' · '}
                        <MapPin size={11} style={{ verticalAlign: '-1px' }} /> {x.location}
                      </>
                    ) : null}
                  </div>
                  {x.bullets?.length ? (
                    <div className="admin-tags">
                      {x.bullets.map((b) => (
                        <span key={b} className="admin-tag">
                          {b}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div className="admin-row-actions">
                  <AdminButton className="admin-btn-sm" onClick={() => openEdit(x)}>
                    <Pencil size={12} /> Edit
                  </AdminButton>
                  <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => handleDelete(x)} aria-label="Delete">
                    <Trash2 size={13} />
                  </AdminButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminDrawer
        open={editor.open}
        title={editing ? 'Edit experience' : 'New experience'}
        onClose={editor.close}
        onSubmit={handleSave}
        dirty={editor.dirty}
        saving={saving}
        submitLabel={editing ? 'Save changes' : 'Add to timeline'}
        preview={
          <div className="admin-timeline" style={{ paddingLeft: 30 }}>
            <div className="admin-timeline-item">
              <span className="admin-timeline-dot" aria-hidden="true" />
              <div className="admin-timeline-card">
                <div className="admin-row-main">
                  <span className="admin-timeline-period">{form.period || 'PERIOD'}</span>
                  <div className="admin-timeline-role">{form.role || <span className="admin-pv-placeholder">Role title</span>}</div>
                  <div className="admin-timeline-meta">
                    {form.company || 'Company'}
                    {form.location ? ` · ${form.location}` : ''}
                  </div>
                  <div className="admin-tags">
                    {splitTags(form.bullets).map((b) => (
                      <span key={b} className="admin-tag">
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      >
        <AdminField label="Role title" required>
          <input className="admin-input" required placeholder="Backend + AI Engineer" value={form.role} onChange={(e) => patch({ role: e.target.value })} />
        </AdminField>
        <AdminField label="Company / client" required>
          <input className="admin-input" required placeholder="Aibitsoft" value={form.company} onChange={(e) => patch({ company: e.target.value })} />
        </AdminField>
        <div className="admin-form-grid">
          <AdminField label="Period" required>
            <input className="admin-input" required placeholder="OCT 2025 → PRESENT" value={form.period} onChange={(e) => patch({ period: e.target.value })} />
          </AdminField>
          <AdminField label="Location">
            <input className="admin-input" placeholder="Gujranwala, PK · Remote" value={form.location} onChange={(e) => patch({ location: e.target.value })} />
          </AdminField>
        </div>
        <AdminField label="Tech tags / achievements" hint="Comma separated">
          <input className="admin-input" placeholder="Laravel, Node.js, OpenAI API, PostgreSQL" value={form.bullets} onChange={(e) => patch({ bullets: e.target.value })} />
        </AdminField>
      </AdminDrawer>
    </div>
  )
}
