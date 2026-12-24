'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminCelebrate, adminToast } from '@/components/admin/feedback'
import { AdminImageInput } from '@/components/admin/media-picker'
import { Briefcase, ExternalLink, Eye, EyeOff, ImageIcon, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { AdminBadge, AdminButton, AdminChip, AdminEmpty, AdminField, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import {
  AdminAlert,
  AdminBulkBar,
  AdminCheckbox,
  AdminCounter,
  AdminDrawer,
  AdminSwitch,
  AdminToolbar,
  AdminViewToggle,
  DraftNotice,
  SerpPreview,
  matchesQuery,
  openWithTransition,
  persistOrder,
  removeWithUndo,
  slugify,
  useDraft,
  useEditor,
  useFlip,
  useSelection,
  useSortable,
  useViewMode,
} from '@/components/admin/kit'

interface Project {
  id: string
  slug: string
  title: string
  category: string
  context: string | null
  blurb: string
  img: string | null
  tech: string[]
  stat: string | null
  stat_label: string | null
  highlights: string[]
  problem: string | null
  solution: string | null
  live_url: string | null
  github_url: string | null
  display_order: number
  is_featured: boolean
  is_published: boolean
  meta_title?: string | null
  meta_description?: string | null
  og_image?: string | null
  deleted_at?: string | null
  gallery?: string[] | null
  before_img?: string | null
  video_url?: string | null
  metrics?: { value: string; label: string }[] | null
}

/** Case-study extras live in optional columns (supabase/migrations/20261224_public_site_extras.sql). */
const EXTRA_KEYS = ['gallery', 'before_img', 'video_url', 'metrics'] as const

const parseMetrics = (v: string) =>
  v
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()))
    .filter(([value, label]) => value && label)
    .slice(0, 6)
    .map(([value, label]) => ({ value, label }))

type Filter = 'all' | 'published' | 'draft' | 'featured'

const EMPTY_FORM = {
  slug: '',
  title: '',
  category: '',
  context: '',
  blurb: '',
  img: '',
  tech: '',
  stat: '',
  stat_label: '',
  problem: '',
  solution: '',
  highlights: '',
  live_url: '',
  github_url: '',
  display_order: 0,
  is_featured: false,
  is_published: true,
  meta_title: '',
  meta_description: '',
  og_image: '',
  gallery: '',
  before_img: '',
  video_url: '',
  metrics: '',
}

type ProjectForm = typeof EMPTY_FORM

const splitList = (v: string, sep: string | RegExp) =>
  v
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean)

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Project | null>(null)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [view, setView] = useViewMode('projects', 'list')
  const editor = useEditor<ProjectForm>(EMPTY_FORM)
  const { form, patch } = editor

  const supabase = useMemo(() => createClient(), [])

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .is('deleted_at', null)
      .order('display_order', { ascending: true })

    if (error) setErrorMsg(error.message)
    else setProjects(data || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProjects()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchProjects])

  const openAdd = () => {
    setEditing(null)
    editor.start({ ...EMPTY_FORM, display_order: projects.length + 1 })
  }

  const openEdit = (p: Project) => {
    setEditing(p)
    editor.start({
      slug: p.slug,
      title: p.title,
      category: p.category,
      context: p.context || '',
      blurb: p.blurb,
      img: p.img || '',
      tech: (p.tech || []).join(', '),
      stat: p.stat || '',
      stat_label: p.stat_label || '',
      problem: p.problem || '',
      solution: p.solution || '',
      highlights: (p.highlights || []).join('\n'),
      live_url: p.live_url || '',
      github_url: p.github_url || '',
      display_order: p.display_order,
      is_featured: p.is_featured,
      is_published: p.is_published,
      meta_title: p.meta_title || '',
      meta_description: p.meta_description || '',
      og_image: p.og_image || '',
      gallery: (p.gallery || []).join('\n'),
      before_img: p.before_img || '',
      video_url: p.video_url || '',
      metrics: (p.metrics || []).map((m) => `${m.value} | ${m.label}`).join('\n'),
    })
  }

  // Opened from Ctrl+K search while already on this page.
  const openByIdRef = useRef<(id: string) => void>(() => undefined)
  useEffect(() => {
    openByIdRef.current = (id: string) => {
      const target = projects.find((x) => x.id === id)
      if (target) openEdit(target)
    }
  })
  useEffect(() => {
    const onOpen = (e: Event) => openByIdRef.current((e as CustomEvent<string>).detail)
    window.addEventListener('admin:open', onOpen)
    return () => window.removeEventListener('admin:open', onOpen)
  }, [])

  // Opened from Overview quick actions / Ctrl+K with ?new=1.
  const autoOpened = useRef(false)
  useEffect(() => {
    if (loading || autoOpened.current) return
    const params = new URLSearchParams(window.location.search)
    const editId = params.get('edit')
    const target = editId ? projects.find((p) => p.id === editId) : null
    if (params.get('new') !== '1' && !target) return
    autoOpened.current = true
    window.history.replaceState(null, '', window.location.pathname)
    const timer = setTimeout(() => (target ? openEdit(target) : openAdd()), 0)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrorMsg(null)

    const payload = {
      slug: form.slug.trim(),
      title: form.title.trim(),
      category: form.category.trim(),
      context: form.context.trim() || null,
      blurb: form.blurb.trim(),
      img: form.img.trim() || null,
      tech: splitList(form.tech, ','),
      stat: form.stat.trim() || null,
      stat_label: form.stat_label.trim() || null,
      problem: form.problem.trim() || null,
      solution: form.solution.trim() || null,
      highlights: splitList(form.highlights, '\n'),
      live_url: form.live_url.trim() || null,
      github_url: form.github_url.trim() || null,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      og_image: form.og_image.trim() || null,
      display_order: Number(form.display_order) || 0,
      is_featured: form.is_featured,
      is_published: form.is_published,
    }

    // Optional columns: only sent when used, or when the row already has them (column exists),
    // so saving keeps working before the migration is applied.
    const extras: Record<string, unknown> = {
      gallery: splitList(form.gallery, '\n'),
      before_img: form.before_img.trim() || null,
      video_url: form.video_url.trim() || null,
      metrics: parseMetrics(form.metrics),
    }
    for (const key of EXTRA_KEYS) {
      const value = extras[key]
      const used = Array.isArray(value) ? value.length > 0 : Boolean(value)
      if (used || (editing && key in editing)) Object.assign(payload, { [key]: value })
    }

    const { error } = editing
      ? await supabase.from('projects').update(payload).eq('id', editing.id)
      : await supabase.from('projects').insert([payload])

    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    draft.clear()
    editor.close()
    adminToast(editing ? 'Project updated' : 'Project created')
    if (form.is_published && (!editing || !editing.is_published)) adminCelebrate()
    void fetchProjects()
  }

  const trash = (items: Project[]) => {
    removeWithUndo({
      items,
      list: projects,
      setList: setProjects,
      message: items.length === 1 ? `“${items[0].title}” moved to trash` : `${items.length} projects moved to trash`,
      commit: (ids) => supabase.from('projects').update({ deleted_at: new Date().toISOString(), is_published: false }).in('id', ids),
    })
    selection.clear()
  }

  const bulkFlag = async (items: Project[], field: 'is_published' | 'is_featured', value: boolean) => {
    const ids = new Set(items.map((x) => x.id))
    const before = new Map(items.map((x) => [x.id, x[field]]))
    setProjects((list) => list.map((x) => (ids.has(x.id) ? { ...x, [field]: value } : x)))
    const { error } = await supabase.from('projects').update({ [field]: value }).in('id', [...ids])
    if (error) {
      adminToast(error.message, 'err')
      setProjects((list) => list.map((x) => (ids.has(x.id) ? { ...x, [field]: before.get(x.id) ?? x[field] } : x)))
      return
    }
    adminToast(`${items.length} project${items.length > 1 ? 's' : ''} updated`)
    if (field === 'is_published' && value && items.some((x) => !x.is_published)) adminCelebrate()
  }

  const updateFlag = async (p: Project, field: 'is_published' | 'is_featured', value: boolean) => {
    setProjects((list) => list.map((x) => (x.id === p.id ? { ...x, [field]: value } : x)))
    const { error } = await supabase.from('projects').update({ [field]: value }).eq('id', p.id)
    if (error) {
      adminToast(error.message, 'err')
      setProjects((list) => list.map((x) => (x.id === p.id ? { ...x, [field]: !value } : x)))
    } else {
      if (field === 'is_published' && value) adminCelebrate()
      adminToast(
        field === 'is_published'
          ? value
            ? `“${p.title}” is now live`
            : `“${p.title}” moved to drafts`
          : value
            ? 'Marked as featured'
            : 'Removed from featured'
      )
    }
  }

  const counts = useMemo(
    () => ({
      all: projects.length,
      published: projects.filter((p) => p.is_published).length,
      draft: projects.filter((p) => !p.is_published).length,
      featured: projects.filter((p) => p.is_featured).length,
    }),
    [projects]
  )

  const visible = projects.filter((p) => {
    if (filter === 'published' && !p.is_published) return false
    if (filter === 'draft' && p.is_published) return false
    if (filter === 'featured' && !p.is_featured) return false
    return matchesQuery(query, p.title, p.slug, p.category, p.context, p.tech)
  })

  const canReorder = filter === 'all' && !query.trim()
  const { itemProps, handleProps } = useSortable(
    projects,
    async (next) => {
      setProjects(next)
      setProjects(await persistOrder(supabase, 'projects', next))
    },
    canReorder
  )

  const selection = useSelection(visible.map((p) => p.id))
  const selectedItems = projects.filter((p) => selection.ids.includes(p.id))
  const flipRef = useFlip<HTMLDivElement>(`${view}:${visible.map((p) => p.id).join(',')}`)
  const draft = useDraft<typeof form>(editor.open ? `project-${editing?.id || 'new'}` : null, form, editor.setForm, editor.dirty)
  const editFrom = (e: React.MouseEvent, p: Project) =>
    openWithTransition((e.currentTarget as HTMLElement).closest('.admin-tile, .admin-row'), () => openEdit(p))

  const tech = splitList(form.tech, ',')
  const highlights = splitList(form.highlights, '\n')

  return (
    <div>
      <AdminPageHeader
        title="Projects & Case Studies"
        description="Manage selected work, SEO fields, and publish state. Drag the grip to reorder."
        actions={
          <AdminButton variant="primary" onClick={openAdd} data-hotkey="new" title="New project (N)">
            <Plus size={15} /> Add project
          </AdminButton>
        }
      />

      {errorMsg ? (
        <AdminAlert tone="err" onDismiss={() => setErrorMsg(null)}>
          {errorMsg}
        </AdminAlert>
      ) : null}

      <AdminToolbar
        search={query}
        onSearch={setQuery}
        placeholder="Search title, slug, tech…"
        count={`${visible.length} of ${projects.length}`}
        right={
          <>
            {visible.length ? (
              <AdminCheckbox
                checked={selection.allOn}
                indeterminate={selection.count > 0 && !selection.allOn}
                onChange={selection.toggleAll}
                label="Select all"
              />
            ) : null}
            <AdminViewToggle value={view} onChange={setView} />
          </>
        }
      >
        {(['all', 'published', 'draft', 'featured'] as Filter[]).map((f) => (
          <AdminChip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'published' ? 'Published' : f === 'draft' ? 'Drafts' : 'Featured'}
            <span className="admin-chip-count">{counts[f]}</span>
          </AdminChip>
        ))}
      </AdminToolbar>

      {loading ? (
        <AdminSkeleton variant={view === 'grid' ? 'cards' : 'table'} rows={6} />
      ) : projects.length === 0 ? (
        <AdminEmpty
          icon={<Briefcase size={22} />}
          action={
            <AdminButton variant="primary" onClick={openAdd}>
              <Plus size={14} /> Create your first project
            </AdminButton>
          }
        >
          No projects yet. Case studies you add here appear in the Selected Work section.
        </AdminEmpty>
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<Briefcase size={22} />} action={<AdminButton onClick={() => { setQuery(''); setFilter('all') }}>Clear filters</AdminButton>}>
          Nothing matches these filters.
        </AdminEmpty>
      ) : view === 'grid' ? (
        <div className="admin-tile-grid" ref={flipRef}>
          {visible.map((p) => (
            <div key={p.id} data-flip-id={p.id} className={['admin-tile', selection.has(p.id) ? 'is-selected' : ''].join(' ')} {...itemProps(p.id)}>
              <div className="admin-tile-media" style={p.img ? { backgroundImage: `url(${p.img})` } : undefined}>
                {!p.img ? <ImageIcon size={26} /> : null}
                <span className="admin-tile-check">
                  <AdminCheckbox checked={selection.has(p.id)} onChange={() => selection.toggle(p.id)} label={`Select ${p.title}`} />
                </span>
                <div className="admin-tile-badges">
                  <AdminBadge tone={p.is_published ? 'ok' : 'default'}>{p.is_published ? 'Live' : 'Draft'}</AdminBadge>
                  <button
                    type="button"
                    className={['admin-star-btn', p.is_featured ? 'is-on' : ''].join(' ')}
                    onClick={() => void updateFlag(p, 'is_featured', !p.is_featured)}
                    aria-label={p.is_featured ? 'Unfeature' : 'Feature'}
                    title={p.is_featured ? 'Featured' : 'Mark as featured'}
                  >
                    <Star size={16} />
                  </button>
                </div>
              </div>
              <div className="admin-tile-body">
                <span className="admin-tile-kicker">{p.category}</span>
                <span className="admin-tile-title">{p.title}</span>
                <span className="admin-tile-text">{p.blurb}</span>
              </div>
              <div className="admin-tile-foot">
                <AdminSwitch size="sm" checked={p.is_published} onChange={(v) => void updateFlag(p, 'is_published', v)} label={p.is_published ? 'Live' : 'Draft'} />
                <div className="admin-row-actions">
                  <a className="admin-btn admin-btn-sm admin-btn-icon" href={`/project/${p.slug}`} target="_blank" rel="noreferrer" title="View live">
                    <ExternalLink size={13} />
                  </a>
                  <AdminButton className="admin-btn-sm" onClick={(e) => editFrom(e, p)}>
                    <Pencil size={12} /> Edit
                  </AdminButton>
                  <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => trash([p])} aria-label="Delete">
                    <Trash2 size={13} />
                  </AdminButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="admin-list" ref={flipRef}>
          {visible.map((p) => (
            <div key={p.id} data-flip-id={p.id} className={['admin-row', selection.has(p.id) ? 'is-selected' : ''].join(' ')} {...itemProps(p.id)}>
              <AdminCheckbox checked={selection.has(p.id)} onChange={() => selection.toggle(p.id)} label={`Select ${p.title}`} />
              <button {...handleProps(p.id)} />
              <div className="admin-thumb" style={p.img ? { backgroundImage: `url(${p.img})` } : undefined}>
                {!p.img ? <ImageIcon size={18} /> : null}
              </div>
              <div className="admin-row-main">
                <div className="admin-row-title">
                  <span className="admin-order">#{p.display_order}</span>
                  {p.title}
                  <button
                    type="button"
                    className={['admin-star-btn', p.is_featured ? 'is-on' : ''].join(' ')}
                    onClick={() => void updateFlag(p, 'is_featured', !p.is_featured)}
                    aria-label={p.is_featured ? 'Unfeature' : 'Feature'}
                    title={p.is_featured ? 'Featured' : 'Mark as featured'}
                  >
                    <Star size={14} />
                  </button>
                </div>
                <div className="admin-row-sub">
                  /{p.slug} · {p.category}
                  {p.tech?.length ? ` · ${p.tech.slice(0, 4).join(', ')}` : ''}
                </div>
              </div>
              <div className="admin-row-actions">
                <AdminSwitch size="sm" checked={p.is_published} onChange={(v) => void updateFlag(p, 'is_published', v)} label={p.is_published ? 'Live' : 'Draft'} />
                <a className="admin-btn admin-btn-sm admin-btn-icon" href={`/project/${p.slug}`} target="_blank" rel="noreferrer" title="View live">
                  <ExternalLink size={13} />
                </a>
                <AdminButton className="admin-btn-sm" onClick={(e) => editFrom(e, p)}>
                  <Pencil size={12} /> Edit
                </AdminButton>
                <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => trash([p])} aria-label="Delete">
                  <Trash2 size={13} />
                </AdminButton>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminBulkBar count={selection.count} onClear={selection.clear}>
        <AdminButton className="admin-btn-sm" onClick={() => void bulkFlag(selectedItems, 'is_published', true)}>
          <Eye size={13} /> Publish
        </AdminButton>
        <AdminButton className="admin-btn-sm" onClick={() => void bulkFlag(selectedItems, 'is_published', false)}>
          <EyeOff size={13} /> Unpublish
        </AdminButton>
        <AdminButton className="admin-btn-sm" onClick={() => void bulkFlag(selectedItems, 'is_featured', true)}>
          <Star size={13} /> Feature
        </AdminButton>
        <AdminButton className="admin-btn-sm" variant="danger" onClick={() => trash(selectedItems)}>
          <Trash2 size={13} /> Delete
        </AdminButton>
      </AdminBulkBar>

      <AdminDrawer
        open={editor.open}
        title={editing ? 'Edit project' : 'New project'}
        subtitle={editing ? `/project/${editing.slug}` : 'Case study shown in Selected Work'}
        onClose={() => {
          if (!draft.pending) draft.clear()
          editor.close()
        }}
        onSubmit={handleSave}
        dirty={editor.dirty}
        saving={saving}
        submitLabel={editing ? 'Save changes' : 'Create project'}
        size="xl"
        preview={
          <>
            <div className="admin-pv-card">
              <div className="admin-pv-media" style={form.img ? { backgroundImage: `url(${form.img})` } : undefined}>
                {!form.img ? <ImageIcon size={30} /> : null}
              </div>
              <div className="admin-pv-body">
                <span className="admin-tile-kicker">{form.category || 'Category'}</span>
                <div className="admin-pv-title">{form.title || <span className="admin-pv-placeholder">Project title</span>}</div>
                {form.context ? <div className="admin-row-sub">{form.context}</div> : null}
                <div className="admin-pv-text">{form.blurb || <span className="admin-pv-placeholder">Short summary appears here.</span>}</div>
                {tech.length ? (
                  <div className="admin-tags">
                    {tech.map((t) => (
                      <span key={t} className="admin-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                ) : null}
                {highlights.length ? (
                  <ul className="admin-pv-list">
                    {highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                ) : null}
                {form.stat ? (
                  <div className="admin-pv-stat">
                    <strong>{form.stat}</strong>
                    <span>{form.stat_label}</span>
                  </div>
                ) : null}
              </div>
            </div>
            <SerpPreview
              url={`umarshoaib.com › project › ${form.slug || 'slug'}`}
              title={form.meta_title || form.title}
              description={form.meta_description || form.blurb}
            />
          </>
        }
      >
        <DraftNotice draft={draft} />
        <div className="admin-form-grid">
          <AdminField label="Title" required>
            <input
              className="admin-input"
              required
              value={form.title}
              onChange={(e) => patch({ title: e.target.value, ...(editing ? {} : { slug: slugify(e.target.value) }) })}
              placeholder="Smartwatch detection system"
            />
          </AdminField>
          <AdminField label="Slug" required hint={editing ? undefined : 'Generated from the title'}>
            <input className="admin-input" required value={form.slug} onChange={(e) => patch({ slug: slugify(e.target.value) })} />
          </AdminField>
          <AdminField label="Category" required>
            <input className="admin-input" required placeholder="AI · Computer Vision" value={form.category} onChange={(e) => patch({ category: e.target.value })} />
          </AdminField>
          <AdminField label="Context / company">
            <input className="admin-input" placeholder="Aibitsoft · Backend + AI Engineer" value={form.context} onChange={(e) => patch({ context: e.target.value })} />
          </AdminField>
          <AdminField label="Blurb" required className="admin-col-span" aside={<AdminCounter value={form.blurb} max={220} ideal={120} />}>
            <textarea className="admin-textarea" style={{ minHeight: 70 }} required rows={2} value={form.blurb} onChange={(e) => patch({ blurb: e.target.value })} />
          </AdminField>
          <AdminField label="Image" className="admin-col-span" hint="Choose from the library, drop a file on the field, or paste a URL / path">
            <AdminImageInput value={form.img} onChange={(url) => patch({ img: url })} placeholder="https://… or /images/works/project.png" />
          </AdminField>
          <AdminField label="Tech stack" className="admin-col-span" hint="Comma separated">
            <input className="admin-input" placeholder="Python, YOLO, OpenCV" value={form.tech} onChange={(e) => patch({ tech: e.target.value })} />
          </AdminField>
          <AdminField label="Stat value">
            <input className="admin-input" placeholder="94%" value={form.stat} onChange={(e) => patch({ stat: e.target.value })} />
          </AdminField>
          <AdminField label="Stat label">
            <input className="admin-input" placeholder="accuracy" value={form.stat_label} onChange={(e) => patch({ stat_label: e.target.value })} />
          </AdminField>
          <AdminField label="Highlights" className="admin-col-span" hint="One bullet per line">
            <textarea className="admin-textarea" style={{ minHeight: 90 }} value={form.highlights} onChange={(e) => patch({ highlights: e.target.value })} placeholder={'Detects smartwatches in real time\nRuns on Raspberry Pi'} />
          </AdminField>
          <AdminField label="The problem">
            <textarea className="admin-textarea" style={{ minHeight: 80 }} value={form.problem} onChange={(e) => patch({ problem: e.target.value })} />
          </AdminField>
          <AdminField label="The solution">
            <textarea className="admin-textarea" style={{ minHeight: 80 }} value={form.solution} onChange={(e) => patch({ solution: e.target.value })} />
          </AdminField>
          <AdminField label="Live URL">
            <input className="admin-input" placeholder="https://…" value={form.live_url} onChange={(e) => patch({ live_url: e.target.value })} />
          </AdminField>
          <AdminField label="GitHub URL">
            <input className="admin-input" placeholder="https://github.com/…" value={form.github_url} onChange={(e) => patch({ github_url: e.target.value })} />
          </AdminField>
        </div>

        <div className="admin-form-divider">Case study extras</div>
        <div className="admin-form-grid">
          <AdminField label="Results" className="admin-col-span" hint="One per line: value | label, e.g. 3× | faster checkout. Counts up on the page.">
            <textarea className="admin-textarea" style={{ minHeight: 80 }} value={form.metrics} onChange={(e) => patch({ metrics: e.target.value })} placeholder={'94% | detection accuracy' + '\n' + '0.4s | per frame'} />
          </AdminField>
          <AdminField label="Gallery" className="admin-col-span" hint="One image URL per line. Use the picker to add from the media library.">
            <textarea className="admin-textarea" style={{ minHeight: 80 }} value={form.gallery} onChange={(e) => patch({ gallery: e.target.value })} placeholder="https://…/screen-1.png" />
            <div style={{ marginTop: 8 }}>
              <AdminImageInput
                value=""
                onChange={(url) => url && patch({ gallery: [form.gallery.trim(), url].filter(Boolean).join('\n') })}
                placeholder="Add an image to the gallery…"
              />
            </div>
          </AdminField>
          <AdminField label="“Before” image" className="admin-col-span" hint="Optional. With it, the page shows a before/after slider against the main image.">
            <AdminImageInput value={form.before_img} onChange={(url) => patch({ before_img: url })} />
          </AdminField>
          <AdminField label="Demo video URL" className="admin-col-span" hint="YouTube, Vimeo or a direct .mp4 link">
            <input className="admin-input" placeholder="https://youtu.be/…" value={form.video_url} onChange={(e) => patch({ video_url: e.target.value })} />
          </AdminField>
        </div>

        <div className="admin-form-divider">SEO</div>
        <AdminField label="SEO title" aside={<AdminCounter value={form.meta_title} max={60} ideal={45} />} hint="Falls back to the project title">
          <input className="admin-input" value={form.meta_title} onChange={(e) => patch({ meta_title: e.target.value })} placeholder="Optional meta title" />
        </AdminField>
        <AdminField label="SEO description" aside={<AdminCounter value={form.meta_description} max={160} ideal={120} />} hint="Falls back to the blurb">
          <textarea className="admin-textarea" style={{ minHeight: 70 }} value={form.meta_description} onChange={(e) => patch({ meta_description: e.target.value })} placeholder="Optional meta description" />
        </AdminField>
        <AdminField label="Social share image" hint="Optional Open Graph image">
          <AdminImageInput value={form.og_image} onChange={(url) => patch({ og_image: url })} />
        </AdminField>

        <div className="admin-form-divider">Visibility</div>
        <div className="admin-stack">
          <AdminSwitch checked={form.is_published} onChange={(v) => patch({ is_published: v })} label="Published on website" description="Drafts are only visible here" />
          <AdminSwitch checked={form.is_featured} onChange={(v) => patch({ is_featured: v })} label="Featured project" description="Highlighted at the top of Selected Work" />
        </div>
      </AdminDrawer>
    </div>
  )
}
