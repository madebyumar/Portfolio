'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { renderMarkdown } from '@/lib/markdown'
import { adminCelebrate, adminToast } from '@/components/admin/feedback'
import { AdminImageInput } from '@/components/admin/media-picker'
import { useMarkdownEditor } from '@/components/admin/markdown-toolbar'
import { EyeOff, ExternalLink, Eye, FileText, ImageIcon, PenLine, Pencil, Plus, Trash2 } from 'lucide-react'
import { AdminBadge, AdminButton, AdminChip, AdminEmpty, AdminField, AdminPageHeader, AdminSkeleton } from '@/components/admin/ui'
import {
  AdminAlert,
  AdminBulkBar,
  AdminCheckbox,
  AdminCounter,
  AdminDrawer,
  AdminSwitch,
  AdminTabs,
  AdminToolbar,
  AdminViewToggle,
  DraftNotice,
  SerpPreview,
  matchesQuery,
  openWithTransition,
  removeWithUndo,
  slugify,
  useDraft,
  useEditor,
  useSelection,
  useViewMode,
} from '@/components/admin/kit'

interface BlogPost {
  id: string
  slug: string
  title: string
  category: string
  date: string
  read_time: string
  excerpt: string
  content: string
  tags: string[]
  cover_img: string | null
  is_published: boolean
  meta_title?: string | null
  meta_description?: string | null
  og_image?: string | null
  deleted_at?: string | null
}

type Filter = 'all' | 'published' | 'draft'

const EMPTY_FORM = {
  slug: '',
  title: '',
  category: '',
  date: '',
  read_time: '5 min read',
  excerpt: '',
  content: '',
  tags: '',
  cover_img: '',
  is_published: true,
  meta_title: '',
  meta_description: '',
  og_image: '',
}

type BlogForm = typeof EMPTY_FORM

function writingStats(md: string) {
  const text = md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`[\]()!-]/g, ' ')
    .trim()
  const words = text ? text.split(/\s+/).length : 0
  const minutes = Math.max(1, Math.round(words / 220))
  const headings = (md.match(/^#{1,3}\s/gm) || []).length
  return { words, minutes, headings }
}

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<BlogPost | null>(null)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [view, setView] = useViewMode('blogs', 'list')
  const [contentTab, setContentTab] = useState<'write' | 'preview'>('write')
  const editor = useEditor<BlogForm>(EMPTY_FORM)
  const { form, patch } = editor
  const contentRef = useRef<HTMLTextAreaElement>(null)
  const md = useMarkdownEditor(contentRef, form.content, (content) => patch({ content }))
  const draft = useDraft<BlogForm>(editor.open ? `blog-${editing?.id || 'new'}` : null, form, editor.setForm, editor.dirty)

  const supabase = useMemo(() => createClient(), [])

  const fetchBlogs = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('blogs')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    if (error) setErrorMsg(error.message)
    else setBlogs(data || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchBlogs()
    }, 0)
    return () => clearTimeout(timer)
  }, [fetchBlogs])

  const openAdd = () => {
    setEditing(null)
    setContentTab('write')
    editor.start({
      ...EMPTY_FORM,
      category: 'Software Engineering',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      content: '# Title\n\nWrite your blog content here in markdown...',
      tags: 'Backend, Engineering',
    })
  }

  const openEdit = (b: BlogPost) => {
    setEditing(b)
    setContentTab('write')
    editor.start({
      slug: b.slug,
      title: b.title,
      category: b.category,
      date: b.date,
      read_time: b.read_time,
      excerpt: b.excerpt,
      content: b.content,
      tags: (b.tags || []).join(', '),
      cover_img: b.cover_img || '',
      is_published: b.is_published,
      meta_title: b.meta_title || '',
      meta_description: b.meta_description || '',
      og_image: b.og_image || '',
    })
  }

  // Opened from Ctrl+K search while already on this page.
  const openByIdRef = useRef<(id: string) => void>(() => undefined)
  useEffect(() => {
    openByIdRef.current = (id: string) => {
      const target = blogs.find((x) => x.id === id)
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
    const target = editId ? blogs.find((b) => b.id === editId) : null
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
      date: form.date.trim(),
      read_time: form.read_time.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      tags: form.tags.split(',').map((s) => s.trim()).filter(Boolean),
      cover_img: form.cover_img.trim() || null,
      is_published: form.is_published,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      og_image: form.og_image.trim() || null,
    }

    const { error } = editing
      ? await supabase.from('blogs').update(payload).eq('id', editing.id)
      : await supabase.from('blogs').insert([payload])

    setSaving(false)
    if (error) {
      adminToast(error.message, 'err')
      return
    }
    draft.clear()
    editor.close()
    adminToast(editing ? 'Article updated' : 'Article created')
    if (form.is_published && (!editing || !editing.is_published)) adminCelebrate()
    void fetchBlogs()
  }

  const trash = (items: BlogPost[]) => {
    removeWithUndo({
      items,
      list: blogs,
      setList: setBlogs,
      message: items.length === 1 ? `“${items[0].title}” moved to trash` : `${items.length} articles moved to trash`,
      commit: (ids) => supabase.from('blogs').update({ deleted_at: new Date().toISOString(), is_published: false }).in('id', ids),
    })
    selection.clear()
  }

  const setPublished = async (items: BlogPost[], value: boolean) => {
    const ids = new Set(items.map((b) => b.id))
    const before = new Map(items.map((b) => [b.id, b.is_published]))
    setBlogs((list) => list.map((x) => (ids.has(x.id) ? { ...x, is_published: value } : x)))
    const { error } = await supabase.from('blogs').update({ is_published: value }).in('id', [...ids])
    if (error) {
      adminToast(error.message, 'err')
      setBlogs((list) => list.map((x) => (ids.has(x.id) ? { ...x, is_published: before.get(x.id) ?? x.is_published } : x)))
      return
    }
    const label = items.length === 1 ? `“${items[0].title}”` : `${items.length} articles`
    adminToast(value ? `${label} now live` : `${label} moved to drafts`)
    if (value && items.some((b) => !b.is_published)) adminCelebrate()
  }

  const togglePublished = (b: BlogPost, value: boolean) => setPublished([b], value)

  const counts = useMemo(
    () => ({
      all: blogs.length,
      published: blogs.filter((b) => b.is_published).length,
      draft: blogs.filter((b) => !b.is_published).length,
    }),
    [blogs]
  )

  const visible = blogs.filter((b) => {
    if (filter === 'published' && !b.is_published) return false
    if (filter === 'draft' && b.is_published) return false
    return matchesQuery(query, b.title, b.slug, b.category, b.excerpt, b.tags)
  })

  const selection = useSelection(visible.map((b) => b.id))
  const selectedItems = blogs.filter((b) => selection.ids.includes(b.id))
  const editFrom = (e: React.MouseEvent, b: BlogPost) =>
    openWithTransition((e.currentTarget as HTMLElement).closest('.admin-tile, .admin-row'), () => openEdit(b))

  const stats = useMemo(() => writingStats(form.content), [form.content])
  const previewHtml = useMemo(() => (contentTab === 'preview' ? renderMarkdown(form.content) : ''), [contentTab, form.content])
  const tags = form.tags.split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <div>
      <AdminPageHeader
        title="Blog & Technical Writing"
        description="Publish and edit engineering articles shown on your /blog page."
        actions={
          <AdminButton variant="primary" onClick={openAdd} data-hotkey="new" title="New article (N)">
            <Plus size={15} /> Write new post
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
        placeholder="Search title, tag, category…"
        count={`${visible.length} of ${blogs.length}`}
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
        {(['all', 'published', 'draft'] as Filter[]).map((f) => (
          <AdminChip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'published' ? 'Published' : 'Drafts'}
            <span className="admin-chip-count">{counts[f]}</span>
          </AdminChip>
        ))}
      </AdminToolbar>

      {loading ? (
        <AdminSkeleton variant={view === 'grid' ? 'cards' : 'table'} rows={6} />
      ) : blogs.length === 0 ? (
        <AdminEmpty
          icon={<FileText size={22} />}
          action={
            <AdminButton variant="primary" onClick={openAdd}>
              <Plus size={14} /> Write your first article
            </AdminButton>
          }
        >
          No articles yet.
        </AdminEmpty>
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<FileText size={22} />} action={<AdminButton onClick={() => { setQuery(''); setFilter('all') }}>Clear filters</AdminButton>}>
          Nothing matches these filters.
        </AdminEmpty>
      ) : view === 'grid' ? (
        <div className="admin-tile-grid">
          {visible.map((b) => (
            <div key={b.id} className={['admin-tile', selection.has(b.id) ? 'is-selected' : ''].join(' ')}>
              <div className="admin-tile-media" style={b.cover_img ? { backgroundImage: `url(${b.cover_img})` } : undefined}>
                {!b.cover_img ? <ImageIcon size={26} /> : null}
                <span className="admin-tile-check">
                  <AdminCheckbox checked={selection.has(b.id)} onChange={() => selection.toggle(b.id)} label={`Select ${b.title}`} />
                </span>
                <div className="admin-tile-badges">
                  <AdminBadge tone={b.is_published ? 'ok' : 'default'}>{b.is_published ? 'Live' : 'Draft'}</AdminBadge>
                  <AdminBadge>{b.read_time}</AdminBadge>
                </div>
              </div>
              <div className="admin-tile-body">
                <span className="admin-tile-kicker">
                  {b.category} · {b.date}
                </span>
                <span className="admin-tile-title">{b.title}</span>
                <span className="admin-tile-text">{b.excerpt}</span>
              </div>
              <div className="admin-tile-foot">
                <AdminSwitch size="sm" checked={b.is_published} onChange={(v) => void togglePublished(b, v)} label={b.is_published ? 'Live' : 'Draft'} />
                <div className="admin-row-actions">
                  <a className="admin-btn admin-btn-sm admin-btn-icon" href={`/blog/${b.slug}`} target="_blank" rel="noreferrer" title="View live">
                    <ExternalLink size={13} />
                  </a>
                  <AdminButton className="admin-btn-sm" onClick={(e) => editFrom(e, b)}>
                    <Pencil size={12} /> Edit
                  </AdminButton>
                  <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => trash([b])} aria-label="Delete">
                    <Trash2 size={13} />
                  </AdminButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="admin-list">
          {visible.map((b) => (
            <div key={b.id} className={['admin-row', selection.has(b.id) ? 'is-selected' : ''].join(' ')}>
              <AdminCheckbox checked={selection.has(b.id)} onChange={() => selection.toggle(b.id)} label={`Select ${b.title}`} />
              <div className="admin-thumb" style={b.cover_img ? { backgroundImage: `url(${b.cover_img})` } : undefined}>
                {!b.cover_img ? <FileText size={18} /> : null}
              </div>
              <div className="admin-row-main">
                <div className="admin-row-title">{b.title}</div>
                <div className="admin-row-sub">
                  {b.date} · {b.category} · {b.read_time} · /blog/{b.slug}
                </div>
              </div>
              <div className="admin-row-actions">
                <AdminSwitch size="sm" checked={b.is_published} onChange={(v) => void togglePublished(b, v)} label={b.is_published ? 'Live' : 'Draft'} />
                <a className="admin-btn admin-btn-sm admin-btn-icon" href={`/blog/${b.slug}`} target="_blank" rel="noreferrer" title="View live">
                  <ExternalLink size={13} />
                </a>
                <AdminButton className="admin-btn-sm" onClick={(e) => editFrom(e, b)}>
                  <Pencil size={12} /> Edit
                </AdminButton>
                <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => trash([b])} aria-label="Delete">
                  <Trash2 size={13} />
                </AdminButton>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminBulkBar count={selection.count} onClear={selection.clear}>
        <AdminButton className="admin-btn-sm" onClick={() => void setPublished(selectedItems, true)}>
          <Eye size={13} /> Publish
        </AdminButton>
        <AdminButton className="admin-btn-sm" onClick={() => void setPublished(selectedItems, false)}>
          <EyeOff size={13} /> Unpublish
        </AdminButton>
        <AdminButton className="admin-btn-sm" variant="danger" onClick={() => trash(selectedItems)}>
          <Trash2 size={13} /> Delete
        </AdminButton>
      </AdminBulkBar>

      <AdminDrawer
        open={editor.open}
        title={editing ? 'Edit article' : 'New article'}
        subtitle={editing ? `/blog/${editing.slug}` : 'Markdown supported'}
        onClose={() => {
          if (!draft.pending) draft.clear()
          editor.close()
        }}
        onSubmit={handleSave}
        dirty={editor.dirty}
        saving={saving}
        submitLabel={editing ? 'Save changes' : 'Create article'}
        size="xl"
        previewLabel="Search & card preview"
        preview={
          <>
            <div className="admin-pv-card">
              <div className="admin-pv-media" style={form.cover_img ? { backgroundImage: `url(${form.cover_img})` } : undefined}>
                {!form.cover_img ? <ImageIcon size={30} /> : null}
              </div>
              <div className="admin-pv-body">
                <span className="admin-tile-kicker">
                  {form.category || 'Category'} · {form.read_time}
                </span>
                <div className="admin-pv-title">{form.title || <span className="admin-pv-placeholder">Article title</span>}</div>
                <div className="admin-pv-text">{form.excerpt || <span className="admin-pv-placeholder">The excerpt shows on the blog list.</span>}</div>
                {tags.length ? (
                  <div className="admin-tags">
                    {tags.map((t) => (
                      <span key={t} className="admin-tag">
                        #{t}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
            <SerpPreview
              url={`umarshoaib.com › blog › ${form.slug || 'slug'}`}
              title={form.meta_title || form.title}
              description={form.meta_description || form.excerpt}
            />
          </>
        }
      >
        <DraftNotice draft={draft} />
        <div className="admin-form-grid">
          <AdminField label="Article title" required className="admin-col-span">
            <input
              className="admin-input"
              required
              value={form.title}
              onChange={(e) => patch({ title: e.target.value, ...(editing ? {} : { slug: slugify(e.target.value) }) })}
              placeholder="Laravel vs REST API: when to use what"
            />
          </AdminField>
          <AdminField label="Slug" required>
            <input className="admin-input" required value={form.slug} onChange={(e) => patch({ slug: slugify(e.target.value) })} />
          </AdminField>
          <AdminField label="Category" required>
            <input className="admin-input" required placeholder="Laravel · AI" value={form.category} onChange={(e) => patch({ category: e.target.value })} />
          </AdminField>
          <AdminField label="Date" required>
            <input className="admin-input" required value={form.date} onChange={(e) => patch({ date: e.target.value })} />
          </AdminField>
          <AdminField
            label="Read time"
            aside={
              <button type="button" className="admin-link-btn admin-counter" onClick={() => patch({ read_time: `${stats.minutes} min read` })}>
                use {stats.minutes} min
              </button>
            }
          >
            <input className="admin-input" value={form.read_time} onChange={(e) => patch({ read_time: e.target.value })} />
          </AdminField>
          <AdminField label="Excerpt" required className="admin-col-span" aside={<AdminCounter value={form.excerpt} max={200} ideal={110} />}>
            <textarea className="admin-textarea" style={{ minHeight: 70 }} required value={form.excerpt} onChange={(e) => patch({ excerpt: e.target.value })} />
          </AdminField>
          <AdminField label="Tags" hint="Comma separated">
            <input className="admin-input" placeholder="Laravel, REST API, Architecture" value={form.tags} onChange={(e) => patch({ tags: e.target.value })} />
          </AdminField>
          <AdminField label="Cover image" className="admin-col-span">
            <AdminImageInput value={form.cover_img} onChange={(url) => patch({ cover_img: url })} placeholder="https://… or /images/blog/article.svg" />
          </AdminField>
        </div>

        <div className="admin-field">
          <div className="admin-field-head">
            <label>
              Content<span className="admin-field-req"> *</span>
            </label>
          </div>
          <AdminTabs
            tabs={[
              { id: 'write', label: 'Write', icon: <PenLine size={13} /> },
              { id: 'preview', label: 'Preview', icon: <Eye size={13} /> },
            ]}
            value={contentTab}
            onChange={setContentTab}
          />
          {contentTab === 'write' ? (
            <div className="admin-md-editor">
              {md.toolbar}
              <textarea
                ref={contentRef}
                className="admin-textarea admin-textarea-code"
                required
                value={form.content}
                onChange={(e) => patch({ content: e.target.value })}
                spellCheck
                {...md.textareaProps}
              />
            </div>
          ) : (
            <div className="admin-md admin-tab-panel" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          )}
          <div className="admin-writing-stats">
            <span>
              <strong>{stats.words.toLocaleString()}</strong> words
            </span>
            <span>
              <strong>{stats.minutes}</strong> min read
            </span>
            <span>
              <strong>{stats.headings}</strong> headings
            </span>
          </div>
        </div>

        <div className="admin-form-divider">SEO</div>
        <AdminField label="SEO title" aside={<AdminCounter value={form.meta_title} max={60} ideal={45} />} hint="Falls back to the article title">
          <input className="admin-input" value={form.meta_title} onChange={(e) => patch({ meta_title: e.target.value })} />
        </AdminField>
        <AdminField label="SEO description" aside={<AdminCounter value={form.meta_description} max={160} ideal={120} />} hint="Falls back to the excerpt">
          <textarea className="admin-textarea" style={{ minHeight: 70 }} value={form.meta_description} onChange={(e) => patch({ meta_description: e.target.value })} />
        </AdminField>
        <AdminField label="Social share image" hint="Falls back to the cover image">
          <AdminImageInput value={form.og_image} onChange={(url) => patch({ og_image: url })} />
        </AdminField>

        <div className="admin-form-divider">Visibility</div>
        <AdminSwitch checked={form.is_published} onChange={(v) => patch({ is_published: v })} label="Publish article live" description="Drafts stay hidden from /blog" />
      </AdminDrawer>
    </div>
  )
}
