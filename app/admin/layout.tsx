'use client'

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { flushSync } from 'react-dom'
import { createClient } from '@/lib/supabase/client'
import { getPalette } from '@/lib/theme/palettes'
import { ExternalLink, LogOut, Database, Menu, Moon, X, Search, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react'
import { AdminNotifications } from '@/components/admin/notifications'
import { ADMIN_NAV_GROUPS, isNavActive } from '@/components/admin/nav'
import { AdminCommandPalette, openAdminPalette } from '@/components/admin/command-palette'
import { AdminConfirmHost, AdminToastHost, adminToast } from '@/components/admin/feedback'
import './admin.css'
import './admin-kit.css'
import './admin-plus.css'

const THEME_KEY = 'admin-theme'
const PALETTE_KEY = 'admin-palette'

type VTDocument = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> }
}

const COLLAPSE_KEY = 'admin-sidebar-collapsed'
const SPOT_SELECTOR = '.admin-card, .admin-stat, .admin-spot'

/** Thin accent bar across the top while a route is loading. */
function RouteProgress({ pathname }: { pathname: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const first = useRef(true)

  useEffect(() => {
    const start = () => {
      setState('loading')
      document.querySelector('.admin-content')?.classList.add('is-leaving')
      window.setTimeout(() => document.querySelector('.admin-content')?.classList.remove('is-leaving'), 4000)
    }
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
    document.querySelector('.admin-content')?.classList.remove('is-leaving')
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
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [paletteId, setPaletteId] = useState<string | null>(null)
  const [theming, setTheming] = useState(false)

  // Admin theme (light/dark) and accent colour that follows the site palette.
  useEffect(() => {
    if (isLoginPage) return
    const t = setTimeout(async () => {
      if (window.localStorage.getItem(THEME_KEY) === 'light') setTheme('light')
      const cached = window.localStorage.getItem(PALETTE_KEY)
      if (cached) setPaletteId(cached)
      const { data } = await supabase.from('site_settings').select('value').eq('key', 'theme').maybeSingle()
      const id = (data?.value as { paletteId?: string } | null)?.paletteId
      if (id) {
        setPaletteId(id)
        window.localStorage.setItem(PALETTE_KEY, id)
      }
    }, 0)
    const onPalette = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      setPaletteId(id)
      window.localStorage.setItem(PALETTE_KEY, id)
    }
    window.addEventListener('admin:palette-changed', onPalette)
    return () => {
      clearTimeout(t)
      window.removeEventListener('admin:palette-changed', onPalette)
    }
  }, [isLoginPage, supabase])

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next = theme === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem(THEME_KEY, next)
      const doc = document as VTDocument
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!doc.startViewTransition || reduce) {
        setTheming(true)
        setTheme(next)
        window.setTimeout(() => setTheming(false), 450)
        return
      }
      const x = origin?.x ?? window.innerWidth - 80
      const y = origin?.y ?? 28
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
      document.documentElement.dataset.adminThemeVt = '1'
      const vt = doc.startViewTransition(() => flushSync(() => setTheme(next)))
      void vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 560, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        )
      })
      void vt.finished.finally(() => {
        delete document.documentElement.dataset.adminThemeVt
      })
    },
    [theme]
  )

  useEffect(() => {
    const onToggle = () => toggleTheme()
    window.addEventListener('admin:toggle-theme', onToggle)
    return () => window.removeEventListener('admin:toggle-theme', onToggle)
  }, [toggleTheme])

  const accentStyle = useMemo(() => {
    if (!paletteId) return undefined
    const pal = getPalette(paletteId)
    const colors = theme === 'light' ? pal.light : pal.dark
    return { '--admin-accent': colors.accent, '--admin-accent-ink': colors.accentInk } as React.CSSProperties
  }, [paletteId, theme])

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
      className={[
        'admin-root',
        navOpen ? 'nav-open' : '',
        collapsed ? 'sidebar-collapsed' : '',
        theme === 'light' ? 'is-light' : '',
        theming ? 'is-theming' : '',
      ].join(' ')}
      style={accentStyle}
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
          <button
            type="button"
            className="admin-btn admin-btn-icon admin-theme-btn"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun key="sun" size={15} /> : <Moon key="moon" size={15} />}
          </button>
          <AdminNotifications />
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
