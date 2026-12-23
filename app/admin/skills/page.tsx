'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminToast } from '@/components/admin/feedback'
import { Pencil, Plus, Trash2, Zap } from 'lucide-react'
import { AdminButton, AdminEmpty, AdminField, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import { AdminDrawer, AdminToolbar, matchesQuery, persistOrder, removeWithUndo, useEditor, useFlip, useSortable } from '@/components/admin/kit'

interface SkillItem {
  id: string
  category: string
  name: string
  display_order: number
}

const EMPTY_FORM = { category: 'Frontend', name: '', display_order: 1 }

/** Skills are stored as "React.js · Vue.js · Next.js" (dots or commas). */
function splitSkills(name: string) {
  return name
    .split(/[·•,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<SkillItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<SkillItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')
  const editor = useEditor(EMPTY_FORM)
  const { form, patch } = editor

  const supabase = useMemo(() => createClient(), [])

  const fetchSkills = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('skills').select('*').order('display_order', { ascending: true })
    if (data) setSkills(data)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchSkills()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchSkills])

  const openAdd = () => {
    setEditing(null)
    editor.start({ ...EMPTY_FORM, display_order: skills.length + 1 })
  }

  const openEdit = (s: SkillItem) => {
    setEditing(s)
    editor.start({ category: s.category, name: s.name, display_order: s.display_order })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      category: form.category.trim(),
      name: form.name.trim(),
      display_order: form.display_order,
    }
    const { error } = editing
      ? await supabase.from('skills').update(payload).eq('id', editing.id)
      : await supabase.from('skills').insert([payload])
    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    editor.close()
    adminToast(editing ? 'Skill group updated' : 'Skill group added')
    void fetchSkills()
  }

  const handleDelete = (s: SkillItem) =>
    removeWithUndo({
      items: [s],
      list: skills,
      setList: setSkills,
      message: `“${s.category}” deleted`,
      commit: (ids) => supabase.from('skills').delete().in('id', ids),
    })

  const visible = skills.filter((s) => matchesQuery(query, s.category, s.name))
  const flipRef = useFlip<HTMLDivElement>(visible.map((v) => v.id).join(','))
  const { itemProps, handleProps } = useSortable(
    skills,
    async (next) => {
      setSkills(next)
      setSkills(await persistOrder(supabase, 'skills', next))
    },
    !query.trim()
  )
  const totalTech = skills.reduce((n, s) => n + splitSkills(s.name).length, 0)
  const preview = splitSkills(form.name)

  return (
    <div>
      <AdminPageHeader
        title="Skills & Capabilities"
        description="Manage the tech stack groups shown in the capabilities section. Drag the grip to reorder."
        actions={
          <AdminButton variant="primary" onClick={openAdd} data-hotkey="new" title="New skill group (N)">
            <Plus size={15} /> Add skill group
          </AdminButton>
        }
      />

      <AdminToolbar
        search={query}
        onSearch={setQuery}
        placeholder="Search groups or technologies…"
        count={`${skills.length} groups · ${totalTech} technologies`}
      />

      {loading ? (
        <AdminSkeleton rows={5} />
      ) : skills.length === 0 ? (
        <AdminEmpty icon={<Zap size={22} />} action={<AdminButton variant="primary" onClick={openAdd}><Plus size={14} /> Add a skill group</AdminButton>}>
          No skill groups yet.
        </AdminEmpty>
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<Zap size={22} />}>No skills match “{query}”.</AdminEmpty>
      ) : (
        <div className="admin-list" ref={flipRef}>
          {visible.map((s) => (
            <div key={s.id} data-flip-id={s.id} className="admin-row" {...itemProps(s.id)} style={{ alignItems: 'flex-start' }}>
              <button {...handleProps(s.id)} />
              <div className="admin-row-main">
                <div className="admin-row-title">
                  <span className="admin-order">#{s.display_order}</span>
                  {s.category}
                  <span className="admin-counter">{splitSkills(s.name).length} items</span>
                </div>
                <div className="admin-tags" style={{ marginTop: 10 }}>
                  {splitSkills(s.name).map((t) => (
                    <span key={t} className="admin-tag" style={matchesQuery(query, t) && query.trim() ? { borderColor: 'var(--admin-accent)', color: 'var(--admin-accent)' } : undefined}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="admin-row-actions">
                <AdminButton className="admin-btn-sm" onClick={() => openEdit(s)}>
                  <Pencil size={12} /> Edit
                </AdminButton>
                <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => handleDelete(s)} aria-label="Delete">
                  <Trash2 size={13} />
                </AdminButton>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminDrawer
        open={editor.open}
        title={editing ? 'Edit skill group' : 'New skill group'}
        onClose={editor.close}
        onSubmit={handleSave}
        dirty={editor.dirty}
        saving={saving}
        submitLabel={editing ? 'Save changes' : 'Add group'}
      >
        <AdminField label="Category name" required>
          <input className="admin-input" required placeholder="e.g. Frontend, AI / ML" value={form.category} onChange={(e) => patch({ category: e.target.value })} />
        </AdminField>
        <AdminField label="Technologies" required hint="Shown on the site exactly as typed. Separate items with · (or commas).">
          <textarea className="admin-textarea" required rows={4} placeholder="React.js · Vue.js · Next.js · TypeScript" value={form.name} onChange={(e) => patch({ name: e.target.value })} />
        </AdminField>
        <div className="admin-field">
          <span className="admin-label">Preview · {preview.length} items</span>
          <div className="admin-tags">
            {preview.length ? (
              preview.map((t) => (
                <span key={t} className="admin-tag is-accent">
                  {t}
                </span>
              ))
            ) : (
              <span className="admin-field-hint">Tags appear here as you type.</span>
            )}
          </div>
        </div>
      </AdminDrawer>
    </div>
  )
}
