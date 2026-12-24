'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { adminToast } from '@/components/admin/feedback'
import { Archive, Copy, ExternalLink, Inbox, Mail, MailOpen, RefreshCw, Trash2 } from 'lucide-react'
import { AdminBadge, AdminButton, AdminChip, AdminEmpty, AdminPageHeader, AdminSkeleton, RelativeTime } from '@/components/admin/ui'
import { AdminAvatar, AdminBulkBar, AdminCheckbox, AdminToolbar, matchesQuery, removeWithUndo, useSelection } from '@/components/admin/kit'

interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  is_read: boolean
  status?: 'new' | 'read' | 'replied' | 'archived' | string
  admin_note?: string | null
  created_at: string
}

type Status = 'new' | 'read' | 'replied' | 'archived'
type Filter = 'inbox' | 'unread' | 'replied' | 'archived' | 'all'

const STATUSES: Status[] = ['new', 'read', 'replied', 'archived']
const STATUS_TONE: Record<Status, 'ok' | 'default' | 'warn' | 'danger'> = { new: 'ok', read: 'default', replied: 'ok', archived: 'default' }

const statusOf = (m: ContactMessage): Status => {
  const s = m.status as Status | undefined
  return s && STATUSES.includes(s) ? s : m.is_read ? 'read' : 'new'
}

const DETAIL_LABELS = ['Project type', 'Budget', 'Timeline']

/** The contact form puts "Project type: …" style lines above the message; pull them out as chips. */
function splitInquiryDetails(message: string) {
  const lines = message.split('\n')
  const details: { label: string; value: string }[] = []
  let i = 0
  for (; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z ]+):\s*(.+)$/)
    if (!m || !DETAIL_LABELS.includes(m[1])) break
    details.push({ label: m[1], value: m[2] })
  }
  if (!details.length) return { details, body: message }
  return { details, body: lines.slice(i).join('\n').replace(/^\s+/, '') }
}

function replyTemplates(m: ContactMessage) {
  const first = m.name.split(/\s+/)[0] || 'there'
  const topic = m.subject ? `“${m.subject}”` : 'your project'
  return [
    {
      id: 'call',
      label: "Thanks, let's talk",
      hint: 'Propose a quick call',
      body: `Hi ${first},\n\nThanks for reaching out about ${topic}. It sounds like a great fit and I'd love to learn more.\n\nAre you free for a quick 20-minute call this week? Share a couple of times that work for you and I'll send an invite.\n\nBest,\nUmar`,
    },
    {
      id: 'details',
      label: 'Ask for details',
      hint: 'Scope, timeline, budget',
      body: `Hi ${first},\n\nThanks for your message about ${topic}. To give you an accurate plan and estimate, could you share a bit more about:\n\n• The main goal and must-have features\n• Your timeline\n• Your budget range\n• Any existing code, designs or references\n\nBest,\nUmar`,
    },
    {
      id: 'quote',
      label: 'Send a quote',
      hint: 'Follow up with pricing',
      body: `Hi ${first},\n\nThanks again for the details on ${topic}. Based on what you shared, here's how I'd approach it:\n\n1. \n2. \n3. \n\nEstimated timeline: \nEstimated cost: \n\nHappy to adjust the scope to fit your needs. Let me know what you think!\n\nBest,\nUmar`,
    },
    {
      id: 'decline',
      label: 'Politely decline',
      hint: 'Not a fit right now',
      body: `Hi ${first},\n\nThank you for thinking of me for ${topic}. Unfortunately I'm not able to take this on right now, but I really appreciate you reaching out and wish you the best with it.\n\nBest,\nUmar`,
    },
  ]
}

const mailto = (m: ContactMessage, body = '') =>
  `mailto:${m.email}?subject=${encodeURIComponent(m.subject ? `Re: ${m.subject}` : 'Re: Your inquiry')}${body ? `&body=${encodeURIComponent(body)}` : ''}`

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('inbox')
  const [query, setQuery] = useState('')

  const supabase = useMemo(() => createClient(), [])
  const deepLinked = useRef(false)

  const fetchMessages = useCallback(
    async (quiet = false) => {
      if (!quiet) setLoading(true)
      const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false })
      if (!error && data) {
        setMessages(data)
        // Deep link from search / notifications: /admin/messages?id=<id>
        const wanted = new URLSearchParams(window.location.search).get('id')
        if (wanted && !deepLinked.current && data.some((m: ContactMessage) => m.id === wanted)) {
          deepLinked.current = true
          setFilter('all')
          setSelectedId(wanted)
          window.history.replaceState(null, '', window.location.pathname)
        }
      }
      setLoading(false)
    },
    [supabase]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchMessages()
    }, 0)
    const onNew = () => void fetchMessages(true)
    window.addEventListener('admin:inquiry', onNew)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('admin:inquiry', onNew)
    }
  }, [fetchMessages])

  const notifyChanged = () => window.dispatchEvent(new Event('admin:inquiries-changed'))

  const setStatus = useCallback(
    async (msg: ContactMessage, status: Status, toast = true) => {
      const is_read = status !== 'new'
      setMessages((list) => list.map((m) => (m.id === msg.id ? { ...m, status, is_read } : m)))
      const { error } = await supabase.from('contact_messages').update({ status, is_read }).eq('id', msg.id)
      if (error) {
        adminToast(error.message, 'err')
        setMessages((list) => list.map((m) => (m.id === msg.id ? msg : m)))
        return
      }
      notifyChanged()
      if (toast) adminToast(status === 'archived' ? 'Archived' : status === 'new' ? 'Marked as unread' : `Marked as ${status}`)
    },
    [supabase]
  )

  const deleteMany = (items: ContactMessage[]) => {
    const ids = new Set(items.map((m) => m.id))
    if (selectedId && ids.has(selectedId)) setSelectedId(null)
    removeWithUndo({
      items,
      list: messages,
      setList: setMessages,
      message: items.length === 1 ? `Inquiry from ${items[0].name} deleted` : `${items.length} inquiries deleted`,
      commit: async (idList) => {
        const res = await supabase.from('contact_messages').delete().in('id', idList)
        notifyChanged()
        return res
      },
    })
  }
  const handleDelete = (msg: ContactMessage) => deleteMany([msg])

  const bulkStatus = async (items: ContactMessage[], status: Status) => {
    const ids = new Set(items.map((m) => m.id))
    const is_read = status !== 'new'
    const before = new Map(items.map((m) => [m.id, m]))
    setMessages((list) => list.map((m) => (ids.has(m.id) ? { ...m, status, is_read } : m)))
    const { error } = await supabase.from('contact_messages').update({ status, is_read }).in('id', [...ids])
    if (error) {
      adminToast(error.message, 'err')
      setMessages((list) => list.map((m) => before.get(m.id) || m))
      return
    }
    notifyChanged()
    adminToast(`${items.length} ${items.length === 1 ? 'inquiry' : 'inquiries'} ${status === 'archived' ? 'archived' : status === 'new' ? 'marked unread' : `marked ${status}`}`)
  }

  const open = useCallback(
    (msg: ContactMessage) => {
      setSelectedId(msg.id)
      if (statusOf(msg) === 'new') void setStatus(msg, 'read', false)
    },
    [setStatus]
  )

  const counts = useMemo(() => {
    const c = { inbox: 0, unread: 0, replied: 0, archived: 0, all: messages.length }
    for (const m of messages) {
      const s = statusOf(m)
      if (s !== 'archived') c.inbox++
      if (s === 'new') c.unread++
      if (s === 'replied') c.replied++
      if (s === 'archived') c.archived++
    }
    return c
  }, [messages])

  const visible = useMemo(
    () =>
      messages.filter((m) => {
        const s = statusOf(m)
        if (filter === 'inbox' && s === 'archived') return false
        if (filter === 'unread' && s !== 'new') return false
        if (filter === 'replied' && s !== 'replied') return false
        if (filter === 'archived' && s !== 'archived') return false
        return matchesQuery(query, m.name, m.email, m.subject, m.message)
      }),
    [messages, filter, query]
  )

  const selected = messages.find((m) => m.id === selectedId) || null

  // Keyboard: J/K or ↓/↑ to move, E to archive, R to reply, U to mark unread.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
      if (document.querySelector('.admin-dialog-overlay, .admin-palette-overlay')) return
      const idx = visible.findIndex((m) => m.id === selectedId)
      const key = e.key.toLowerCase()
      if (key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault()
        const next = visible[Math.min(visible.length - 1, idx + 1)]
        if (next) open(next)
      } else if (key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault()
        const prev = visible[Math.max(0, idx - 1)]
        if (prev) open(prev)
      } else if (key === 'e' && selected) {
        void setStatus(selected, 'archived')
      } else if (key === 'u' && selected) {
        void setStatus(selected, 'new')
      } else if (key === 'r' && selected) {
        window.location.href = mailto(selected)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, selectedId, selected, open, setStatus])

  useEffect(() => {
    document.querySelector('.admin-inbox-item.is-active')?.scrollIntoView({ block: 'nearest' })
  }, [selectedId])

  const selection = useSelection(visible.map((m) => m.id))
  const selectedItems = messages.filter((m) => selection.ids.includes(m.id))
  const runBulk = (fn: () => void) => {
    fn()
    selection.clear()
  }

  // Opened from Ctrl+K search or the notification bell while on this page.
  const openByIdRef = useRef<(id: string) => void>(() => undefined)
  useEffect(() => {
    openByIdRef.current = (id: string) => {
      const target = messages.find((m) => m.id === id)
      if (!target) return
      setFilter('all')
      open(target)
    }
  })
  useEffect(() => {
    const onOpen = (e: Event) => openByIdRef.current((e as CustomEvent<string>).detail)
    window.addEventListener('admin:open', onOpen)
    return () => window.removeEventListener('admin:open', onOpen)
  }, [])

  const copyEmail = async (email: string) => {
    await navigator.clipboard.writeText(email)
    adminToast('Email copied')
  }

  const applyTemplate = (msg: ContactMessage, body: string) => {
    window.location.assign(mailto(msg, body))
    if (statusOf(msg) !== 'replied') void setStatus(msg, 'replied', false)
    adminToast('Opening your email app… marked as replied')
  }

  return (
    <div>
      <AdminPageHeader
        title="Client Inquiries"
        description="Messages from your contact form. New ones appear here automatically."
        actions={
          <AdminButton onClick={() => void fetchMessages()}>
            <RefreshCw size={14} /> Refresh
          </AdminButton>
        }
      />

      <AdminToolbar
        search={query}
        onSearch={setQuery}
        placeholder="Search name, email, message…"
        count={`${visible.length} shown`}
        right={
          visible.length ? (
            <AdminCheckbox
              checked={selection.allOn}
              indeterminate={selection.count > 0 && !selection.allOn}
              onChange={selection.toggleAll}
              label="Select all"
            />
          ) : null
        }
      >
        {(
          [
            ['inbox', 'Inbox'],
            ['unread', 'Unread'],
            ['replied', 'Replied'],
            ['archived', 'Archived'],
            ['all', 'All'],
          ] as Array<[Filter, string]>
        ).map(([f, label]) => (
          <AdminChip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {label}
            <span className="admin-chip-count">{counts[f]}</span>
          </AdminChip>
        ))}
      </AdminToolbar>

      {loading ? (
        <AdminSkeleton rows={5} />
      ) : visible.length === 0 ? (
        <AdminEmpty icon={<Inbox size={22} />}>
          {messages.length === 0
            ? 'Your inbox is empty. Messages from the contact form will appear here in real time.'
            : filter === 'unread'
              ? 'All caught up, no unread messages.'
              : 'Nothing matches these filters.'}
        </AdminEmpty>
      ) : (
        <div className="admin-inbox">
          <div className="admin-inbox-list" role="listbox" aria-label="Inquiries">
            {visible.map((m, i) => {
              const s = statusOf(m)
              return (
                <div key={m.id} className={['admin-inbox-entry', selection.has(m.id) ? 'is-selected' : ''].join(' ')}>
                <span className="admin-inbox-check">
                  <AdminCheckbox checked={selection.has(m.id)} onChange={() => selection.toggle(m.id)} label={`Select inquiry from ${m.name}`} />
                </span>
                <button
                  type="button"
                  role="option"
                  aria-selected={m.id === selectedId}
                  className={['admin-inbox-item', s === 'new' ? 'is-unread' : '', m.id === selectedId ? 'is-active' : ''].join(' ')}
                  style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
                  onClick={() => open(m)}
                >
                  <div className="admin-inbox-top">
                    <span className="admin-inbox-name">{m.name}</span>
                    <span className="admin-inbox-time">
                      <RelativeTime iso={m.created_at} />
                    </span>
                  </div>
                  {m.subject ? <div className="admin-inbox-subject">{m.subject}</div> : null}
                  <div className="admin-inbox-snippet">{m.message}</div>
                  <div className="admin-inbox-meta">
                    <AdminBadge tone={STATUS_TONE[s]}>{s}</AdminBadge>
                  </div>
                </button>
                </div>
              )
            })}
          </div>

          {selected ? (
            <div className="admin-inbox-detail" key={selected.id}>
              <div className="admin-inbox-detail-head">
                <AdminAvatar name={selected.name} />
                <div className="admin-row-main">
                  <h2>{selected.name}</h2>
                  <button type="button" className="admin-inbox-email admin-link-btn" style={{ textDecoration: 'none' }} onClick={() => void copyEmail(selected.email)} title="Copy email">
                    {selected.email} <Copy size={11} />
                  </button>
                  <div className="admin-row-sub">Received {new Date(selected.created_at).toLocaleString()}</div>
                </div>
                <div className="admin-row-actions">
                  <AdminButton
                    className="admin-btn-sm admin-btn-icon"
                    onClick={() => void setStatus(selected, statusOf(selected) === 'new' ? 'read' : 'new')}
                    title={statusOf(selected) === 'new' ? 'Mark read' : 'Mark unread (U)'}
                    aria-label="Toggle read"
                  >
                    {statusOf(selected) === 'new' ? <MailOpen size={13} /> : <Mail size={13} />}
                  </AdminButton>
                  <AdminButton className="admin-btn-sm admin-btn-icon" onClick={() => void setStatus(selected, 'archived')} title="Archive (E)" aria-label="Archive">
                    <Archive size={13} />
                  </AdminButton>
                  <AdminButton className="admin-btn-sm admin-btn-icon" variant="danger" onClick={() => void handleDelete(selected)} title="Delete" aria-label="Delete">
                    <Trash2 size={13} />
                  </AdminButton>
                </div>
              </div>

              <span className="admin-label">Status</span>
              <div className="admin-filters" style={{ marginBottom: 16 }}>
                {STATUSES.map((s) => (
                  <AdminChip key={s} active={statusOf(selected) === s} onClick={() => void setStatus(selected, s)}>
                    <span style={{ textTransform: 'capitalize' }}>{s}</span>
                  </AdminChip>
                ))}
              </div>

              {selected.subject ? (
                <>
                  <span className="admin-label">Subject</span>
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>{selected.subject}</div>
                </>
              ) : null}

              {(() => {
                const { details, body } = splitInquiryDetails(selected.message || '')
                return (
                  <>
                    {details.length ? (
                      <div className="admin-filters" style={{ marginBottom: 14 }}>
                        {details.map((d) => (
                          <span key={d.label} className="admin-badge" title={d.label}>
                            {d.label}: <strong style={{ marginLeft: 4 }}>{d.value}</strong>
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <span className="admin-label">Message</span>
                    <div className="admin-inbox-body">{body}</div>
                  </>
                )
              })()}

              <span className="admin-label">Quick reply</span>
              <div className="admin-templates">
                {replyTemplates(selected).map((t) => (
                  <button key={t.id} type="button" className="admin-template" onClick={() => applyTemplate(selected, t.body)}>
                    {t.label}
                    <small>{t.hint}</small>
                  </button>
                ))}
              </div>

              <a className="admin-btn admin-btn-primary" href={mailto(selected)} onClick={() => statusOf(selected) !== 'replied' && void setStatus(selected, 'replied', false)}>
                Reply via email <ExternalLink size={13} />
              </a>

              <div className="admin-kbd-hint">
                <span>
                  <kbd>J</kbd>/<kbd>K</kbd> next / previous
                </span>
                <span>
                  <kbd>R</kbd> reply
                </span>
                <span>
                  <kbd>E</kbd> archive
                </span>
                <span>
                  <kbd>U</kbd> unread
                </span>
              </div>
            </div>
          ) : (
            <div className="admin-inbox-detail">
              <AdminEmpty icon={<MailOpen size={22} />}>
                Select a message to read it.
                <br />
                Tip: press <kbd>J</kbd> to open the first one.
              </AdminEmpty>
            </div>
          )}
        </div>
      )}
      <AdminBulkBar count={selection.count} onClear={selection.clear}>
        <AdminButton className="admin-btn-sm" onClick={() => runBulk(() => void bulkStatus(selectedItems, 'read'))}>
          <MailOpen size={13} /> Mark read
        </AdminButton>
        <AdminButton className="admin-btn-sm" onClick={() => runBulk(() => void bulkStatus(selectedItems, 'new'))}>
          <Mail size={13} /> Mark unread
        </AdminButton>
        <AdminButton className="admin-btn-sm" onClick={() => runBulk(() => void bulkStatus(selectedItems, 'archived'))}>
          <Archive size={13} /> Archive
        </AdminButton>
        <AdminButton className="admin-btn-sm" variant="danger" onClick={() => runBulk(() => deleteMany(selectedItems))}>
          <Trash2 size={13} /> Delete
        </AdminButton>
      </AdminBulkBar>
    </div>
  )
}
