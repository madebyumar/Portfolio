'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, BellOff, Bot, CheckCheck, Mail } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { RelativeTime } from './relative-time'

interface Notice {
  id: string
  kind: 'inquiry' | 'chat'
  title: string
  sub: string
  at: string
  href: string
  itemId?: string
}

const SEEN_KEY = 'admin-notifications-seen'

/** Bell in the top bar listing recent inquiries and chatbot conversations. */
export function AdminNotifications() {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const [items, setItems] = useState<Notice[]>([])
  const [open, setOpen] = useState(false)
  const [seenAt, setSeenAt] = useState(0)
  const [ring, setRing] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    const [{ data: msgs }, { data: chats }] = await Promise.all([
      supabase.from('contact_messages').select('id, name, subject, message, created_at').order('created_at', { ascending: false }).limit(10),
      supabase.from('chat_conversations').select('id, message_count, last_provider, updated_at').order('updated_at', { ascending: false }).limit(6),
    ])
    const list: Notice[] = [
      ...(msgs || []).map((m) => ({
        id: `m-${m.id}`,
        kind: 'inquiry' as const,
        title: `New inquiry from ${m.name}`,
        sub: m.subject || String(m.message || '').slice(0, 80),
        at: m.created_at as string,
        href: `/admin/messages?id=${m.id}`,
        itemId: m.id as string,
      })),
      ...(chats || []).map((c) => ({
        id: `c-${c.id}`,
        kind: 'chat' as const,
        title: 'Chatbot conversation',
        sub: `${c.message_count} messages${c.last_provider ? ` · ${c.last_provider}` : ''}`,
        at: c.updated_at as string,
        href: '/admin/chatbot',
      })),
    ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    setItems(list.slice(0, 14))
  }, [supabase])

  useEffect(() => {
    const t = setTimeout(() => {
      setSeenAt(Number(window.localStorage.getItem(SEEN_KEY)) || 0)
      void load()
    }, 0)
    const onNew = () => {
      setRing((r) => r + 1)
      void load()
    }
    window.addEventListener('admin:inquiry', onNew)
    const poll = window.setInterval(() => void load(), 120000)
    return () => {
      clearTimeout(t)
      window.clearInterval(poll)
      window.removeEventListener('admin:inquiry', onNew)
    }
  }, [load])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const unseen = items.filter((i) => new Date(i.at).getTime() > seenAt).length

  const markSeen = () => {
    const now = Date.now()
    window.localStorage.setItem(SEEN_KEY, String(now))
    setSeenAt(now)
  }

  const go = (n: Notice) => {
    setOpen(false)
    if (n.kind === 'inquiry' && window.location.pathname === '/admin/messages' && n.itemId) {
      window.dispatchEvent(new CustomEvent('admin:open', { detail: n.itemId }))
      return
    }
    window.dispatchEvent(new Event('admin:navstart'))
    router.push(n.href)
  }

  return (
    <div className="admin-bell" ref={wrapRef}>
      <button
        key={ring}
        type="button"
        className={['admin-btn', 'admin-btn-icon', 'admin-bell-btn', unseen ? 'has-new' : ''].join(' ')}
        aria-label={unseen ? `${unseen} new notifications` : 'Notifications'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={15} />
        {unseen ? <span className="admin-bell-count">{unseen > 9 ? '9+' : unseen}</span> : null}
      </button>
      {open ? (
        <div className="admin-bell-panel" role="dialog" aria-label="Notifications">
          <div className="admin-bell-head">
            <span>Notifications</span>
            {unseen ? (
              <button type="button" className="admin-btn admin-btn-sm admin-btn-ghost" onClick={markSeen}>
                <CheckCheck size={13} /> Mark all as seen
              </button>
            ) : null}
          </div>
          <div className="admin-bell-list">
            {items.length === 0 ? (
              <div className="admin-bell-empty">
                <BellOff size={22} />
                Nothing yet. New inquiries and chats will show up here.
              </div>
            ) : (
              items.map((n, i) => {
                const isNew = new Date(n.at).getTime() > seenAt
                return (
                  <button
                    key={n.id}
                    type="button"
                    className={['admin-bell-item', isNew ? 'is-new' : ''].join(' ')}
                    style={{ animationDelay: `${Math.min(i, 10) * 25}ms` }}
                    onClick={() => go(n)}
                  >
                    <span className="admin-bell-icon">{n.kind === 'inquiry' ? <Mail size={14} /> : <Bot size={14} />}</span>
                    <span style={{ minWidth: 0 }}>
                      <div className="admin-bell-title">{n.title}</div>
                      <div className="admin-bell-sub">{n.sub}</div>
                    </span>
                    <span className="admin-bell-time">
                      <RelativeTime iso={n.at} />
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
