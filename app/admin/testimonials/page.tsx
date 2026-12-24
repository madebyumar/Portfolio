'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AdminImageInput } from '@/components/admin/media-picker'
import { adminToast } from '@/components/admin/feedback'
import { MessageSquareQuote, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { AdminButton, AdminChip, AdminEmpty, AdminField, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import {
  AdminAvatar,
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

interface TestimonialItem {
  id: string
  quote: string
  author: string
  role_title: string
  company: string | null
  initials: string | null
  is_featured: boolean
  display_order: number
  photo_url?: string | null
  rating?: number | null
}

const EMPTY_FORM = { quote: '', author: '', role_title: '', company: '', initials: '', is_featured: false, display_order: 1, photo_url: '', rating: 0 }

const autoInitials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase()

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<TestimonialItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const editor = useEditor(EMPTY_FORM)
  const { form, patch } = editor

  const supabase = useMemo(() => createClient(), [])

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('testimonials').select('*').order('display_order', { ascending: true })
    if (data) setItems(data)
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchItems()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchItems])

  const openAdd = () => {
    setEditing(null)
    editor.start({ ...EMPTY_FORM, display_order: items.length + 1 })
  }

  const openEdit = (t: TestimonialItem) => {
    setEditing(t)
    editor.start({
      quote: t.quote,
      author: t.author,
      role_title: t.role_title,
      company: t.company || '',
      initials: t.initials || '',
      is_featured: t.is_featured,
      display_order: t.display_order,
      photo_url: t.photo_url || '',
      rating: t.rating || 0,
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      quote: form.quote.trim(),
      author: form.author.trim(),
      role_title: form.role_title.trim(),
      company: form.company.trim() || null,
      initials: form.initials.trim() || autoInitials(form.author),
      is_featured: form.is_featured,
      display_order: form.display_order,
    }
    // photo_url / rating are optional columns (20261224 migration): only sent when used or already present.
    const photo = form.photo_url.trim() || null
    const rating = form.rating >= 1 && form.rating <= 5 ? form.rating : null
    if (photo || (editing && 'photo_url' in editing)) Object.assign(payload, { photo_url: photo })
    if (rating || (editing && 'rating' in editing)) Object.assign(payload, { rating })
    const { error } = editing
      ? await supabase.from('testimonials').update(payload).eq('id', editing.id)
      : await supabase.from('testimonials').insert([payload])
    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    editor.close()
    adminToast(editing ? 'Testimonial updated' : 'Testimonial added')
    void fetchItems()
  }

  const handleDelete = (t: TestimonialItem) =>
    removeWithUndo({
      items: [t],
      list: items,
      setList: setItems,
      message: `Testimonial from ${t.author} deleted`,
      commit: (ids) => supabase.from('testimonials').delete().in('id', ids),
    })

  const toggleFeatured = async (t: TestimonialItem) => {
    const value = !t.is_featured
    setItems((list) => list.map((x) => (x.id === t.id ? { ...x, is_featured: value } : x)))
    const { error } = await supabase.from('testimonials').update({ is_featured: value }).eq('id', t.id)
    if (error) {
      adminToast(error.message, 'err')
      setItems((list) => list.map((x) => (x.id === t.id ? { ...x, is_featured: !value } : x)))
    } else adminToast(value ? 'Marked as featured' : 'Removed from featured')
  }

  const visible = items.filter((t) => (!featuredOnly || t.is_featured) && matchesQuery(query, t.quote, t.author, t.role_title, t.company))
  const flipRef = useFlip<HTMLDivElement>(visible.map((v) => v.id).join(','))
  const { itemProps, handleProps } = useSortable(
    items,
    async (next) => {
      setItems(next)
      setItems(await persistOrder(supabase, 'testimonials', next))
    },
    !query.trim() && !featuredOnly
  )

  return (
    <div>
      <AdminPageHeader
        title="Testimonials"
        description="Client quotes shown on the homepage. Drag the grip to reorder; star to feature."
        actions={
          <AdminButton variant="primary" onClick={openAdd} data-hotkey="new" title="New testimonial (N)">
            <Plus size={15} /> Add testimonial
          </AdminButton>
        }
      />

      <AdminToolbar search={query} onSearch={setQuery} placeholder="Search quote or author…" count={`${visible.length} of ${items.length}`}>
        <AdminChip active={!featuredOnly} onClick={() => setFeaturedOnly(false)}>
          All<span className="admin-chip-count">{items.length}</span>
        </AdminChip>
        <AdminChip active={featuredOnly} onClick={() => setFeaturedOnly(true)}>
          Featured<span className="admin-chip-count">{items.filter((t) => t.is_featured).length}</span>
        </AdminChip>
      </AdminToolbar>

      {loading ? (
        <AdminSkeleton variant="cards" rows={4} />
      ) : items.length === 0 ? (
        <AdminEmpty icon={<MessageSquareQuote size={22} />} action={<AdminButton variant="primary" onClick={openAdd}><Plus size={14} /> Add a testimonial</AdminButton>}>
          No testimonials yet. Social proof helps convert visitors.
        </AdminEmpty>
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<MessageSquareQuote size={22} />}>Nothing matches these filters.</AdminEmpty>
      ) : (
        <div className="admin-quote-grid" ref={flipRef}>
          {visible.map((t) => (
            <article key={t.id} data-flip-id={t.id} className={['admin-quote', t.is_featured ? 'is-featured' : ''].join(' ')} {...itemProps(t.id)}>
              <span className="admin-quote-mark" aria-hidden="true">
                &ldquo;
              </span>
              <p className="admin-quote-text">{t.quote}</p>
              <div className="admin-quote-author">
                <AdminAvatar name={t.author} initials={t.initials} accent={t.is_featured} />
                <div>
                  <strong>{t.author}</strong>
                  <small>
                    {t.role_title}
                    {t.company ? ` · ${t.company}` : ''}
                  </small>
                </div>
              </div>
              <div className="admin-quote-foot">
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button {...handleProps(t.id)} />
                  <button
                    type="button"
                    className={['admin-star-btn', t.is_featured ? 'is-on' : ''].join(' ')}
                    onClick={() => void toggleFeatured(t)}
                    title={t.is_featured ? 'Featured (spans 2 rows on homepage)' : 'Mark as featured'}
                    aria-label={t.is_featured ? 'Unfeature' : 'Feature'}
                  >
                    <Star size={15} />
                  </button>
                </div>
                <div className="admin-row-actions">
                  <AdminButton className="admin-btn-sm" onClick={() => openEdit(t)}>
                    <Pencil size={12} /> Edit
                  </AdminButton>
                  <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => handleDelete(t)} aria-label="Delete">
                    <Trash2 size={13} />
                  </AdminButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <AdminDrawer
        open={editor.open}
        title={editing ? 'Edit testimonial' : 'New testimonial'}
        onClose={editor.close}
        onSubmit={handleSave}
        dirty={editor.dirty}
        saving={saving}
        submitLabel={editing ? 'Save changes' : 'Add testimonial'}
        size="lg"
        preview={
          <article className={['admin-quote', form.is_featured ? 'is-featured' : ''].join(' ')}>
            <span className="admin-quote-mark" aria-hidden="true">
              &ldquo;
            </span>
            <p className="admin-quote-text">{form.quote || <span className="admin-pv-placeholder">The client&apos;s quote appears here.</span>}</p>
            <div className="admin-quote-author">
              <AdminAvatar name={form.author || '?'} initials={form.initials} accent={form.is_featured} />
              <div>
                <strong>{form.author || 'Author name'}</strong>
                <small>
                  {form.role_title || 'Role'}
                  {form.company ? ` · ${form.company}` : ''}
                </small>
              </div>
            </div>
          </article>
        }
      >
        <AdminField label="Client quote" required aside={<AdminCounter value={form.quote} max={320} ideal={140} />}>
          <textarea className="admin-textarea" required rows={5} value={form.quote} onChange={(e) => patch({ quote: e.target.value })} />
        </AdminField>
        <div className="admin-form-grid">
          <AdminField label="Author name" required>
            <input className="admin-input" required placeholder="S. Mitchell" value={form.author} onChange={(e) => patch({ author: e.target.value })} />
          </AdminField>
          <AdminField label="Avatar initials" hint={form.author && !form.initials ? `Auto: ${autoInitials(form.author)}` : undefined}>
            <input className="admin-input" placeholder="SM" maxLength={3} value={form.initials} onChange={(e) => patch({ initials: e.target.value.toUpperCase() })} />
          </AdminField>
          <AdminField label="Role / industry" required>
            <input className="admin-input" required placeholder="E-commerce" value={form.role_title} onChange={(e) => patch({ role_title: e.target.value })} />
          </AdminField>
          <AdminField label="Company / location">
            <input className="admin-input" placeholder="London" value={form.company} onChange={(e) => patch({ company: e.target.value })} />
          </AdminField>
          <AdminField label="Client photo" className="admin-col-span" hint="Optional. Shown in a circle instead of the initials.">
            <AdminImageInput value={form.photo_url} onChange={(url) => patch({ photo_url: url })} />
          </AdminField>
          <AdminField label="Star rating" className="admin-col-span" hint="Optional. Click a star again to clear.">
            <div className="admin-stars" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={form.rating === n}
                  aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  className={n <= form.rating ? 'is-on' : ''}
                  onClick={() => patch({ rating: form.rating === n ? 0 : n })}
                >
                  ★
                </button>
              ))}
            </div>
          </AdminField>
        </div>
        <AdminSwitch checked={form.is_featured} onChange={(v) => patch({ is_featured: v })} label="Featured quote" description="Spans 2 rows on the homepage" />
      </AdminDrawer>
    </div>
  )
}
