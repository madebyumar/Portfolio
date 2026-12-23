'use client'

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ExternalLink, LogOut, Database, Menu, X, Search, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { ADMIN_NAV_GROUPS, isNavActive } from '@/components/admin/nav'
import { AdminCommandPalette, openAdminPalette } from '@/components/admin/command-palette'
import { AdminConfirmHost, AdminToastHost, adminToast } from '@/components/admin/feedback'
import './admin.css'
import './admin-kit.css'

const COLLAPSE_KEY = 'admin-sidebar-collapsed'
const SPOT_SELECTOR = '.admin-card, .admin-stat, .admin-spot'

/** Thin accent bar across the top while a route is loading. */
function RouteProgress({ pathname }: { pathname: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const first = useRef(true)

  useEffect(() => {
    const start = () => setState('loading')
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement).closest('a')
      if (!a || a.target === '_blank') return
      const href = a.getAttribute('href') || ''
      if (!href.startsWith('/admin')) return
      const url = new URL(href, window.location.href)
      if (url.pathname === window.location.pathname) return
      start()
    }
    document.addEventListener('click', onClick)
    window.addEventListener('admin:navstart', start)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('admin:navstart', start)
    }
  }, [])

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setState('done')
    const t = window.setTimeout(() => setState('idle'), 450)
    return () => window.clearTimeout(t)
  }, [pathname])

  return <div className={['admin-progress', `is-${state}`].join(' ')} aria-hidden="true" />
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [indicator, setIndicator] = useState<{ top: number; height: number; ready: boolean } | null>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  const supabase = useMemo(() => createClient(), [])
  const isLoginPage = pathname === '/admin/login'

  useEffect(() => {
    const timer = setTimeout(() => setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === '1'), 0)
    return () => clearTimeout(timer)
  }, [])

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      window.localStorage.setItem(COLLAPSE_KEY, v ? '0' : '1')
      return !v
    })
  }

  useEffect(() => {
    const t = setTimeout(() => setNavOpen(false), 0)
    return () => clearTimeout(t)
  }, [pathname])

  useEffect(() => {
    if (isLoginPage) return

    async function checkAuthAndStats() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) setUserEmail(user.email || 'Admin')

      const { count } = await supabase
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)

      setUnreadCount(count || 0)
    }

    void checkAuthAndStats()
  }, [pathname, isLoginPage, supabase])

  // Sliding active-tab highlight in the sidebar.
  const measureIndicator = useCallback(() => {
    const active = sidebarRef.current?.querySelector<HTMLElement>('.admin-nav-link.is-active')
    if (!active) {
      setIndicator(null)
      return
    }
    setIndicator((prev) => ({ top: active.offsetTop, height: active.offsetHeight, ready: prev !== null }))
  }, [])

  useLayoutEffect(() => {
    if (isLoginPage) return
    measureIndicator()
  }, [pathname, collapsed, isLoginPage, measureIndicator])

  useEffect(() => {
    if (isLoginPage) return
    window.addEventListener('resize', measureIndicator)
    return () => window.removeEventListener('resize', measureIndicator)
  }, [isLoginPage, measureIndicator])

  // Cursor-following glow on cards (sets --mx / --my on the hovered card).
  useEffect(() => {
    if (isLoginPage) return
    let current: HTMLElement | null = null
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(SPOT_SELECTOR) ?? null
        if (current && current !== el) {
          current.style.removeProperty('--mx')
          current.style.removeProperty('--my')
        }
        current = el
        if (!el) return
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${e.clientX - r.left}px`)
        el.style.setProperty('--my', `${e.clientY - r.top}px`)
      })
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('pointermove', onMove)
    }
  }, [isLoginPage])

  // Global shortcuts: "/" focuses the page search, "N" triggers the page's "new" button.
  useEffect(() => {
    if (isLoginPage) return
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return
      if (document.querySelector('.admin-drawer-overlay, .admin-dialog-overlay, .admin-palette-overlay, .admin-lightbox')) return
      if (e.key === '/') {
        const input = document.querySelector<HTMLInputElement>('.admin-toolbar-search input')
        if (input) {
          e.preventDefault()
          input.focus()
          input.select()
        }
      } else if (e.key === 'n' || e.key === 'N') {
        const btn = document.querySelector<HTMLElement>('[data-hotkey="new"]')
        if (btn) {
          e.preventDefault()
          btn.click()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isLoginPage])

  // Live inquiry alerts: realtime INSERTs on contact_messages, plus a 60s poll as a fallback.
  const unreadRef = useRef<number | null>(null)
  useEffect(() => {
    unreadRef.current = unreadCount
  }, [unreadCount])

  useEffect(() => {
    if (isLoginPage) return
    let lastAlertId = ''
    const announce = (name?: string, id?: string) => {
      if (id && id === lastAlertId) return
      if (id) lastAlertId = id
      adminToast(name ? `New inquiry from ${name}` : 'New inquiry received', 'info')
      window.dispatchEvent(new Event('admin:inquiry'))
    }

    const channel = supabase
      .channel('admin-inquiries')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contact_messages' }, (payload) => {
        const row = payload.new as { id?: string; name?: string }
        setUnreadCount((c) => c + 1)
        announce(row?.name, row?.id)
      })
      .subscribe()

    const poll = window.setInterval(async () => {
      const { count } = await supabase
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)
      if (count == null) return
      const prev = unreadRef.current
      if (prev !== null && count > prev) announce()
      setUnreadCount(count)
    }, 60000)

    const onRead = () => {
      void supabase
        .from('contact_messages')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)
        .then(({ count }) => setUnreadCount(count || 0))
    }
    window.addEventListener('admin:inquiries-changed', onRead)

    return () => {
      window.clearInterval(poll)
      window.removeEventListener('admin:inquiries-changed', onRead)
      void supabase.removeChannel(channel)
    }
  }, [isLoginPage, supabase])

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true)
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }, [supabase, router])

  if (isLoginPage) return <>{children}</>

  return (
    <div
      className={['admin-root', navOpen ? 'nav-open' : '', collapsed ? 'sidebar-collapsed' : ''].join(' ')}
      suppressHydrationWarning
    >
      <RouteProgress pathname={pathname} />

      <header className="admin-topbar" suppressHydrationWarning>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="admin-menu-btn"
            aria-label="Toggle navigation"
            onClick={() => setNavOpen((v) => !v)}
          >
            {navOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
          <Link href="/admin" className="admin-brand">
            <span className="admin-brand-dot" />
            <span className="admin-brand-name">
              UMAR<span>.</span>
            </span>
            <span className="admin-pill">ADMIN</span>
          </Link>
        </div>

        <button type="button" className="admin-search-trigger" onClick={openAdminPalette}>
          <Search size={14} />
          <span>Search or jump to…</span>
          <kbd>Ctrl K</kbd>
        </button>

        <div className="admin-topbar-actions">
          <Link href="/" target="_blank" className="admin-btn">
            <span>Live Site</span>
            <ExternalLink size={13} />
          </Link>
          {userEmail ? <span className="admin-topbar-email admin-pill">{userEmail}</span> : null}
          <button type="button" className="admin-btn admin-btn-danger" onClick={() => void handleSignOut()} disabled={isSigningOut}>
            <LogOut size={13} />
            <span>{isSigningOut ? 'Signing out…' : 'Sign Out'}</span>
          </button>
        </div>
      </header>

      <div className="admin-backdrop" onClick={() => setNavOpen(false)} />

      <div className="admin-shell" suppressHydrationWarning>
        <aside className="admin-sidebar" ref={sidebarRef} suppressHydrationWarning>
          {indicator ? (
            <span
              className={['admin-nav-indicator', indicator.ready ? 'is-ready' : ''].join(' ')}
              style={{ transform: `translateY(${indicator.top}px)`, height: indicator.height }}
              aria-hidden="true"
            />
          ) : null}

          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label} className="admin-nav-group">
              <div className="admin-nav-label">{group.label}</div>
              {group.items.map((item) => {
                const isActive = isNavActive(pathname, item.href)
                const Icon = item.icon
                const isMessages = item.href === '/admin/messages'
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={['admin-nav-link', isActive ? 'is-active' : ''].join(' ')}
                  >
                    <span className="admin-nav-link-inner">
                      <Icon size={16} strokeWidth={isActive ? 2.5 : 1.8} className="admin-nav-icon" />
                      <span className="admin-nav-text">{item.label}</span>
                    </span>
                    {isMessages && unreadCount > 0 ? <span className="admin-nav-badge">{unreadCount}</span> : null}
                  </Link>
                )
              })}
            </div>
          ))}

          <div className="admin-sidebar-foot">
            <button
              type="button"
              className="admin-collapse-btn"
              onClick={toggleCollapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
              <span className="admin-nav-text">Collapse</span>
            </button>
            <div className="admin-sidebar-db">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="admin-live-dot" aria-hidden="true" />
                <Database size={12} />
                <span className="admin-nav-text">Connected to</span>
              </div>
              <strong className="admin-nav-text">Supabase Postgres</strong>
            </div>
          </div>
        </aside>

        <main className="admin-content" suppressHydrationWarning>
          <div className="admin-page" key={pathname}>
            {children}
          </div>
        </main>
      </div>

      <AdminCommandPalette onSignOut={() => void handleSignOut()} />
      <AdminToastHost />
      <AdminConfirmHost />
    </div>
  )
}
