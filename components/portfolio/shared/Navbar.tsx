'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useFocusTrap } from './useFocusTrap'

interface NavbarProps {
  name?: string
  timezone?: string
  ianaTimezone?: string
}

export function Navbar({
  name = 'umar',
  timezone = 'GMT+5',
  ianaTimezone = 'Asia/Karachi',
}: NavbarProps) {
  const [clock, setClock] = useState('--:--')
  const [themeIcon, setThemeIcon] = useState('Light')
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const touchY = useRef<number | null>(null)
  useFocusTrap(navRef, menuOpen)
  const pathname = usePathname()
  const [homeSection, setHomeSection] = useState('')

  // Highlight the homepage section in view.
  useEffect(() => {
    if (pathname !== '/') return
    const ids = ['services', 'projects', 'skills', 'experience', 'contact']
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el))
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setHomeSection(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [pathname])

  const activeKey =
    pathname === '/'
      ? homeSection === 'projects'
        ? 'work'
        : homeSection === 'experience'
          ? 'about'
          : homeSection
      : pathname?.startsWith('/services')
        ? 'services'
        : pathname?.startsWith('/work') || pathname?.startsWith('/project')
          ? 'work'
          : pathname?.startsWith('/blog')
            ? 'blog'
            : pathname?.startsWith('/about')
              ? 'about'
              : ''
  const navClass = (key: string) => `nav-link${activeKey === key ? ' is-active' : ''}`
  const current = (key: string) => (activeKey === key ? ('page' as const) : undefined)

  useEffect(() => {
    function updateClock() {
      try {
        const time = new Date().toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: ianaTimezone || 'Asia/Karachi',
        })
        setClock(time)
      } catch {
        const d = new Date()
        setClock(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)
      }
    }

    updateClock()
    const timer = setInterval(updateClock, 10000)

    // Check theme
    const themeFrame = requestAnimationFrame(() => {
      const win = window as unknown as { umarTheme?: { get: () => string; toggle: () => void } }
      if (win.umarTheme) setThemeIcon(win.umarTheme.get() === 'light' ? 'Dark' : 'Light')
    })

    // Scroll progress bar
    // Scroll progress bar: transform only (no layout), at most once per frame.
    const bar = document.getElementById('scroll-bar')
    let barFrame = 0
    const handleScroll = () => {
      if (barFrame) return
      barFrame = requestAnimationFrame(() => {
        barFrame = 0
        const h = document.documentElement
        const max = h.scrollHeight - h.clientHeight
        if (bar) bar.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      clearInterval(timer)
      cancelAnimationFrame(themeFrame)
      cancelAnimationFrame(barFrame)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [ianaTimezone])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = overflow
    }
  }, [menuOpen])

  const handleToggleTheme = () => {
    if (typeof window !== 'undefined') {
      const win = window as unknown as { umarTheme?: { get: () => string; toggle: () => void } }
      const theme = win.umarTheme
      if (theme) {
        const swap = () => {
          theme.toggle()
          setThemeIcon(theme.get() === 'light' ? 'Dark' : 'Light')
        }
        // Cross-fade the whole page between themes where View Transitions exist.
        const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
        if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          document.documentElement.classList.add('theme-fading')
          const vt = doc.startViewTransition(swap) as { finished?: Promise<void> } | undefined
          void vt?.finished?.finally(() => document.documentElement.classList.remove('theme-fading'))
        } else {
          swap()
        }
      }
    }
  }

  return (
    <>
      {/* Top progress bar */}
      <div
        id="scroll-bar"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '2px',
          background: 'var(--accent)',
          zIndex: 100,
          width: '100%',
          transform: 'scaleX(0)',
          transformOrigin: 'left',
          willChange: 'transform',
        }}
      />

      <nav
        ref={navRef}
        aria-label="Main navigation"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 40px',
          background: 'var(--nav-bg)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--line)',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '12px',
          letterSpacing: '0.06em',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            color: 'var(--ink)',
            textDecoration: 'none',
          }}
          title={`${name} — home`}
        >
          <span
            style={{
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: '21px',
              letterSpacing: '-0.03em',
              color: 'var(--ink)',
              textTransform: 'lowercase',
            }}
          >
            {name.toLowerCase().split(' ')[0]}
            <span style={{ color: 'var(--accent)' }}>.</span>
          </span>
        </Link>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '32px',
          }}
          className="portfolio-nav-links"
        >
          <Link href="/services" className={navClass('services')} aria-current={current('services')}>
            SERVICES
          </Link>
          <Link href="/work" className={navClass('work')} aria-current={current('work')}>
            WORK
          </Link>
          <Link href="/#skills" className={navClass('skills')} aria-current={current('skills')}>
            SKILLS
          </Link>
          <Link href="/about" className={navClass('about')} aria-current={current('about')}>
            ABOUT
          </Link>
          <Link href="/blog" className={navClass('blog')} aria-current={current('blog')}>
            BLOG
          </Link>
        </div>

        <div className="portfolio-nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span
            className="portfolio-nav-clock"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--ink-60)',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: 'var(--accent)',
                boxShadow: '0 0 6px var(--accent)',
              }}
            />
            <span>
              {clock} {timezone}
            </span>
          </span>

          <button
            type="button"
            className="nav-search-btn"
            aria-label="Search the site (Ctrl+K)"
            onClick={() => window.dispatchEvent(new Event('public:search'))}
          >
            <span aria-hidden="true">⌕</span>
            <kbd>⌘K</kbd>
          </button>

          <button
            id="theme-toggle"
            onClick={handleToggleTheme}
            type="button"
            aria-label={`Switch to ${themeIcon === 'Light' ? 'light' : 'dark'} theme`}
            style={{
              minWidth: '54px',
              height: '34px',
              border: '1px solid var(--line-30)',
              background: 'none',
              color: 'var(--ink)',
              cursor: 'pointer',
              fontSize: '11px',
              letterSpacing: '0.06em',
              fontFamily: 'var(--font-mono), monospace',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 10px',
            }}
          >
            {themeIcon}
          </button>

          <Link
            href="/hire"
            className="nav-hire-btn"
            onClick={() => {
              void import('@/lib/analytics/consent').then(({ trackEvent }) => trackEvent('hire_cta', { source: 'navbar' }))
            }}
          >
            HIRE ME ↗
          </Link>

          <button
            type="button"
            className="portfolio-menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="portfolio-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
        {/* Always rendered so it can animate out; `inert` keeps it out of tab order when closed. */}
        <div
          id="portfolio-mobile-menu"
          className={`portfolio-mobile-menu${menuOpen ? ' is-open' : ''}`}
          inert={!menuOpen}
          aria-hidden={!menuOpen}
          onTouchStart={(e) => {
            touchY.current = e.touches[0].clientY
          }}
          onTouchEnd={(e) => {
            if (touchY.current !== null && e.changedTouches[0].clientY - touchY.current < -50) setMenuOpen(false)
            touchY.current = null
          }}
        >
          {MENU_LINKS.map(([href, label], i) => (
            <Link
              key={href}
              href={href}
              style={{ '--i': i } as React.CSSProperties}
              aria-current={activeKey === label.toLowerCase() ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label} <span aria-hidden="true">↗</span>
            </Link>
          ))}
          <p className="portfolio-mobile-menu-hint" aria-hidden="true">
            Swipe up to close
          </p>
        </div>
      </nav>
      <MobileCta />
    </>
  )
}

const MENU_LINKS: [string, string][] = [
  ['/services', 'SERVICES'],
  ['/work', 'WORK'],
  ['/#skills', 'SKILLS'],
  ['/about', 'ABOUT'],
  ['/blog', 'BLOG'],
  ['/#contact', 'CONTACT'],
]

/** Bottom bar on phones once the visitor has scrolled past the first screen. */
function MobileCta() {
  const pathname = usePathname()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    // Show only once the hero is behind the visitor, and hide again near the footer.
    let frame = 0
    const check = () => {
      frame = 0
      const doc = document.documentElement
      const nearEnd = doc.scrollHeight - (window.scrollY + window.innerHeight) < 240
      const hero = document.getElementById('top')
      const pastHero = hero ? hero.getBoundingClientRect().bottom < 80 : window.scrollY > window.innerHeight * 0.6
      setShown(pastHero && !nearEnd)
    }
    // Measure at most once per frame, never inside the scroll event itself.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  if (pathname === '/hire') return null
  return (
    <div className={`mobile-cta${shown ? ' is-shown' : ''}`} aria-hidden={!shown}>
      <Link href="/hire" className="is-primary" tabIndex={shown ? 0 : -1}>
        HIRE ME
      </Link>
      <Link href="/#contact" tabIndex={shown ? 0 : -1}>
        LET&apos;S TALK
      </Link>
    </div>
  )
}
