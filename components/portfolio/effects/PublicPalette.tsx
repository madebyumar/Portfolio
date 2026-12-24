'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFocusTrap } from '../shared/useFocusTrap'

interface Entry {
  title: string
  href: string
  meta: string
  tags: string[]
  group: string
}

interface IndexResponse {
  projects: Omit<Entry, 'group'>[]
  posts: Omit<Entry, 'group'>[]
  services: Omit<Entry, 'group'>[]
}

const PAGES: Entry[] = [
  { title: 'Home', href: '/', meta: 'Page', tags: [], group: 'Pages' },
  { title: 'Work & case studies', href: '/work', meta: 'Page', tags: ['projects', 'portfolio'], group: 'Pages' },
  { title: 'Services', href: '/services', meta: 'Page', tags: [], group: 'Pages' },
  { title: 'About & story', href: '/about', meta: 'Page', tags: ['bio', 'experience', 'background', 'me'], group: 'Pages' },
  { title: 'Blog', href: '/blog', meta: 'Page', tags: ['articles', 'writing'], group: 'Pages' },
  { title: 'Hire me', href: '/hire', meta: 'Page', tags: ['pricing', 'packages', 'faq'], group: 'Pages' },
  { title: 'Contact', href: '/#contact', meta: 'Section', tags: ['email', 'message', 'talk'], group: 'Pages' },
]

/** Opens with Ctrl/Cmd+K, "/" or the `public:search` event. Loads its index on first open. */
export function PublicPalette() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [entries, setEntries] = useState<Entry[]>(PAGES)
  const [active, setActive] = useState(0)
  const loaded = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [indexReady, setIndexReady] = useState(false)
  useFocusTrap(panelRef, open)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = target?.closest('input, textarea, select, [contenteditable="true"]')
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setOpen(true)
      }
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('public:search', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('public:search', onOpen)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const focus = window.setTimeout(() => inputRef.current?.focus(), 10)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!loaded.current) {
      loaded.current = true
      fetch('/api/search-index')
        .then((r) => (r.ok ? (r.json() as Promise<IndexResponse>) : null))
        .then((data) => {
          setIndexReady(true)
          if (!data) return
          setEntries([
            ...PAGES,
            ...data.projects.map((e) => ({ ...e, group: 'Projects' })),
            ...data.services.map((e) => ({ ...e, group: 'Services' })),
            ...data.posts.map((e) => ({ ...e, group: 'Articles' })),
          ])
        })
        .catch(() => {
          setIndexReady(true)
          loaded.current = false
        })
    }
    return () => {
      window.clearTimeout(focus)
      document.body.style.overflow = overflow
    }
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries.filter((e) => e.group === 'Pages' || e.group === 'Projects').slice(0, 12)
    const words = q.split(/\s+/)
    return entries
      .map((e) => {
        const hay = `${e.title} ${e.meta} ${e.tags.join(' ')}`.toLowerCase()
        if (!words.every((w) => hay.includes(w))) return null
        const score = (e.title.toLowerCase().startsWith(q) ? 3 : 0) + (e.title.toLowerCase().includes(q) ? 2 : 0)
        return { e, score }
      })
      .filter((x): x is { e: Entry; score: number } => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20)
      .map((x) => x.e)
  }, [entries, query])

  const close = () => {
    setOpen(false)
    setQuery('')
    setActive(0)
  }

  const go = (entry: Entry | undefined) => {
    if (!entry) return
    close()
    window.dispatchEvent(new Event('route:start'))
    router.push(entry.href)
  }

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!open) return null

  return (
    <div className="pp-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={panelRef} className="pp-panel" role="dialog" aria-modal="true" aria-label="Search the site">
        <div className="pp-input">
          <span aria-hidden="true">⌕</span>
          <input
            ref={inputRef}
            value={query}
            placeholder="Search projects, services, articles…"
            aria-label="Search"
            aria-controls="pp-results"
            aria-activedescendant={results[active] ? `pp-opt-${active}` : undefined}
            role="combobox"
            aria-expanded="true"
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((a) => Math.min(results.length - 1, a + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((a) => Math.max(0, a - 1))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                go(results[active])
              } else if (e.key === 'Escape') {
                close()
              }
            }}
          />
          <kbd>ESC</kbd>
        </div>
        <ul id="pp-results" ref={listRef} role="listbox" className="pp-list">
          {results.length === 0 && indexReady && <li className="pp-empty">No results for “{query}”.</li>}
          {results.map((r, i) => {
            const header = i === 0 || results[i - 1].group !== r.group ? r.group : null
            return (
              <li key={`${r.group}-${r.href}`} role="presentation">
                {header && <div className="pp-group">{header}</div>}
                <button
                  type="button"
                  id={`pp-opt-${i}`}
                  role="option"
                  data-index={i}
                  aria-selected={i === active}
                  className={i === active ? 'is-active' : ''}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(r)}
                >
                  <span>{r.title}</span>
                  <small>{r.meta}</small>
                </button>
              </li>
            )
          })}
          {!indexReady &&
            [0, 1, 2].map((i) => (
              <li key={`sk-${i}`} role="presentation" className="pp-skeleton" aria-hidden="true">
                <span />
                <small />
              </li>
            ))}
        </ul>
        <div className="pp-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>↵</kbd> to open
          </span>
        </div>
      </div>
    </div>
  )
}
