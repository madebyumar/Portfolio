'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Briefcase, CornerDownLeft, ExternalLink, FileText, LogOut, Mail, Moon, PenSquare, PlusCircle, Search, type LucideIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ADMIN_NAV_ITEMS } from './nav'

interface Command {
  id: string
  label: string
  hint: string
  group: string
  icon: LucideIcon
  run: () => void
}

export const OPEN_PALETTE_EVENT = 'admin:palette'

export function openAdminPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))
}

export function AdminCommandPalette({ onSignOut }: { onSignOut: () => void }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const supabase = useMemo(() => createClient(), [])
  const [found, setFound] = useState<Command[]>([])
  const [searching, setSearching] = useState(false)

  // Search real content (projects, posts, inquiries) as you type.
  useEffect(() => {
    const q = query.trim()
    if (!open || q.length < 2) {
      const t = setTimeout(() => {
        setFound([])
        setSearching(false)
      }, 0)
      return () => clearTimeout(t)
    }
    let cancelled = false
    const t = setTimeout(async () => {
      setSearching(true)
      const like = `%${q.replace(/[%_,()]/g, ' ')}%`
      const [pr, bl, ms] = await Promise.all([
        supabase.from('projects').select('id, title, slug, category').is('deleted_at', null).or(`title.ilike.${like},slug.ilike.${like},category.ilike.${like}`).limit(5),
        supabase.from('blogs').select('id, title, slug, category').is('deleted_at', null).or(`title.ilike.${like},slug.ilike.${like},category.ilike.${like}`).limit(5),
        supabase.from('contact_messages').select('id, name, email, subject').or(`name.ilike.${like},email.ilike.${like},subject.ilike.${like},message.ilike.${like}`).order('created_at', { ascending: false }).limit(5),
      ])
      if (cancelled) return
      const openItem = (path: string, id: string) => () => {
        if (window.location.pathname === path) {
          window.dispatchEvent(new CustomEvent('admin:open', { detail: id }))
          return
        }
        window.dispatchEvent(new Event('admin:navstart'))
        router.push(`${path}?${path === '/admin/messages' ? 'id' : 'edit'}=${id}`)
      }
      setFound([
        ...(pr.data || []).map((p) => ({
          id: `p-${p.id}`,
          label: p.title as string,
          hint: `${p.category || 'Project'} · /project/${p.slug}`,
          group: 'Projects',
          icon: Briefcase,
          run: openItem('/admin/projects', p.id as string),
        })),
        ...(bl.data || []).map((b) => ({
          id: `b-${b.id}`,
          label: b.title as string,
          hint: `${b.category || 'Article'} · /blog/${b.slug}`,
          group: 'Blog posts',
          icon: FileText,
          run: openItem('/admin/blogs', b.id as string),
        })),
        ...(ms.data || []).map((m) => ({
          id: `m-${m.id}`,
          label: m.name as string,
          hint: (m.subject as string) || (m.email as string),
          group: 'Inquiries',
          icon: Mail,
          run: openItem('/admin/messages', m.id as string),
        })),
      ])
      setSearching(false)
    }, 220)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [query, open, supabase, router])

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => {
      window.dispatchEvent(new Event('admin:navstart'))
      router.push(href)
    }
    return [
      ...ADMIN_NAV_ITEMS.map((item) => ({
        id: item.href,
        label: item.label,
        hint: item.hint,
        group: 'Go to',
        icon: item.icon,
        run: go(item.href),
      })),
      { id: 'new-project', label: 'New project', hint: 'Add a case study', group: 'Actions', icon: PlusCircle, run: go('/admin/projects?new=1') },
      { id: 'new-blog', label: 'Write blog post', hint: 'Publish an article', group: 'Actions', icon: PenSquare, run: go('/admin/blogs?new=1') },
      {
        id: 'theme',
        label: 'Toggle light / dark mode',
        hint: 'Admin theme',
        group: 'Actions',
        icon: Moon,
        run: () => window.dispatchEvent(new Event('admin:toggle-theme')),
      },
      { id: 'live', label: 'Open live site', hint: 'New tab', group: 'Actions', icon: ExternalLink, run: () => window.open('/', '_blank') },
      { id: 'signout', label: 'Sign out', hint: 'End admin session', group: 'Actions', icon: LogOut, run: onSignOut },
    ]
  }, [router, onSignOut])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return [...commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q)), ...found]
  }, [commands, query, found])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setQuery('')
        setIndex(0)
        setOpen((v) => !v)
      }
    }
    const onOpen = () => {
      setQuery('')
      setIndex(0)
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen)
    }
  }, [])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('.is-selected')?.scrollIntoView({ block: 'nearest' })
  }, [index])

  if (!open) return null

  const runAt = (i: number) => {
    const cmd = results[i]
    if (!cmd) return
    setOpen(false)
    cmd.run()
  }

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setIndex((i) => (results.length ? (i + 1) % results.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      runAt(index)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  let lastGroup = ''

  return (
    <div className="admin-palette-overlay" onClick={() => setOpen(false)}>
      <div className="admin-palette" role="dialog" aria-modal="true" aria-label="Command menu" onClick={(e) => e.stopPropagation()}>
        <div className="admin-palette-search">
          <Search size={16} />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIndex(0)
            }}
            onKeyDown={onInputKey}
            placeholder="Search projects, posts, inquiries, or jump to a page…"
            aria-label="Search commands"
          />
          <kbd>Esc</kbd>
        </div>
        <div className="admin-palette-list" ref={listRef}>
          {results.length === 0 ? (
            <div className="admin-palette-empty">{searching ? 'Searching your content…' : `No matches for “${query}”`}</div>
          ) : null}
          {results.map((cmd, i) => {
            const showGroup = cmd.group !== lastGroup
            lastGroup = cmd.group
            const Icon = cmd.icon
            return (
              <React.Fragment key={cmd.id}>
                {showGroup ? <div className="admin-palette-group">{cmd.group}</div> : null}
                <button
                  type="button"
                  className={['admin-palette-item', i === index ? 'is-selected' : ''].join(' ')}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => runAt(i)}
                >
                  <span className="admin-palette-icon">
                    <Icon size={15} />
                  </span>
                  <span className="admin-palette-label">{cmd.label}</span>
                  <span className="admin-palette-hint">{cmd.hint}</span>
                  {i === index ? <CornerDownLeft size={13} className="admin-palette-enter" /> : null}
                </button>
              </React.Fragment>
            )
          })}
        </div>
        <div className="admin-palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>Ctrl</kbd><kbd>K</kbd> toggle</span>
        </div>
      </div>
    </div>
  )
}
