'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Inbox,
  Zap,
  Clock,
  MessageSquareQuote,
  Settings,
  ExternalLink,
  LogOut,
  Database,
  Globe2,
  Layers,
  Bot,
  Palette,
  Menu,
  X,
  Image as ImageIcon,
  Users,
} from 'lucide-react'
import './admin.css'

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/analytics', label: 'Analytics', icon: Globe2 },
  { href: '/admin/appearance', label: 'Appearance', icon: Palette },
  { href: '/admin/media', label: 'Media', icon: ImageIcon },
  { href: '/admin/projects', label: 'Projects', icon: Briefcase },
  { href: '/admin/blogs', label: 'Blogs', icon: FileText },
  { href: '/admin/services', label: 'Services', icon: Layers },
  { href: '/admin/messages', label: 'Inquiries', icon: Inbox },
  { href: '/admin/chatbot', label: 'Chatbot', icon: Bot },
  { href: '/admin/skills', label: 'Skills', icon: Zap },
  { href: '/admin/experience', label: 'Experience', icon: Clock },
  { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const supabase = useMemo(() => createClient(), [])
  const isLoginPage = pathname === '/admin/login'

  useEffect(() => {
    setNavOpen(false)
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

  const handleSignOut = async () => {
    setIsSigningOut(true)
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  if (isLoginPage) return <>{children}</>

  return (
    <div className={['admin-root', navOpen ? 'nav-open' : ''].join(' ')} suppressHydrationWarning>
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
        <aside className="admin-sidebar" suppressHydrationWarning>
          <div className="admin-nav-label">Navigation</div>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            const isMessages = item.href === '/admin/messages'
            return (
              <Link
                key={item.href}
                href={item.href}
                className={['admin-nav-link', isActive ? 'is-active' : ''].join(' ')}
              >
                <span className="admin-nav-link-inner">
                  <Icon size={16} strokeWidth={isActive ? 2.5 : 1.8} />
                  <span>{item.label}</span>
                </span>
                {isMessages && unreadCount > 0 ? <span className="admin-nav-badge">{unreadCount}</span> : null}
              </Link>
            )
          })}
          <div className="admin-sidebar-foot">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Database size={12} />
              <span>Connected to</span>
            </div>
            <strong>Supabase Postgres</strong>
          </div>
        </aside>

        <main className="admin-content" suppressHydrationWarning>
          <div className="admin-page">{children}</div>
        </main>
      </div>
    </div>
  )
}
