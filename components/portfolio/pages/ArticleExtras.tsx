'use client'

import React, { useEffect, useState } from 'react'
import { showToast } from '@/lib/ui/toast'

/** Highlights code blocks in the article body, loading highlight.js only when the post has code. */
export async function highlightCode(root: HTMLElement) {
  const blocks = Array.from(root.querySelectorAll<HTMLElement>('pre code'))
  if (!blocks.length) return
  const [{ default: hljs }, ...langs] = await Promise.all([
    import('highlight.js/lib/core'),
    import('highlight.js/lib/languages/javascript'),
    import('highlight.js/lib/languages/typescript'),
    import('highlight.js/lib/languages/php'),
    import('highlight.js/lib/languages/python'),
    import('highlight.js/lib/languages/bash'),
    import('highlight.js/lib/languages/json'),
    import('highlight.js/lib/languages/sql'),
    import('highlight.js/lib/languages/xml'),
    import('highlight.js/lib/languages/css'),
    import('highlight.js/lib/languages/yaml'),
  ])
  const names = ['javascript', 'typescript', 'php', 'python', 'bash', 'json', 'sql', 'xml', 'css', 'yaml']
  names.forEach((name, i) => {
    if (!hljs.getLanguage(name)) hljs.registerLanguage(name, langs[i].default)
  })
  hljs.registerAliases(['js', 'jsx', 'node'], { languageName: 'javascript' })
  hljs.registerAliases(['ts', 'tsx'], { languageName: 'typescript' })
  hljs.registerAliases(['py'], { languageName: 'python' })
  hljs.registerAliases(['sh', 'shell', 'zsh', 'console'], { languageName: 'bash' })
  hljs.registerAliases(['html', 'blade', 'vue'], { languageName: 'xml' })
  hljs.registerAliases(['yml'], { languageName: 'yaml' })
  for (const block of blocks) {
    if (block.dataset.highlighted) continue
    const lang = Array.from(block.classList)
      .find((c) => c.startsWith('language-'))
      ?.slice(9)
    if (lang && !hljs.getLanguage(lang)) continue
    hljs.highlightElement(block)
  }
}

/** Fixed pill with the estimated reading time left, shown while the article body is on screen. */
export function ReadingTimeLeft({ bodyId, totalMinutes }: { bodyId: string; totalMinutes: number }) {
  const [left, setLeft] = useState<number | null>(null)

  useEffect(() => {
    const body = document.getElementById(bodyId)
    if (!body) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = body.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.top > vh * 0.5 || r.bottom < vh * 0.3) {
        setLeft(null)
        return
      }
      const read = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / Math.max(1, r.height)))
      setLeft(Math.max(0, Math.ceil(totalMinutes * (1 - read))))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [bodyId, totalMinutes])

  return (
    <div className={`read-left${left !== null ? ' is-shown' : ''}`} aria-hidden="true">
      {left === 0 ? 'Almost done ✓' : `${left ?? totalMinutes} min left`}
    </div>
  )
}

/** LinkedIn / X / copy-link buttons. */
export function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false)
  const url = () => `${window.location.origin}${path}`
  const track = (network: string) =>
    void import('@/lib/analytics/consent').then(({ trackEvent }) => trackEvent('share_click', { network, path }))

  const open = (network: 'linkedin' | 'x') => {
    const u = encodeURIComponent(url())
    const href =
      network === 'linkedin'
        ? `https://www.linkedin.com/sharing/share-offsite/?url=${u}`
        : `https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(title)}`
    window.open(href, '_blank', 'noopener,noreferrer,width=620,height=640')
    track(network)
  }

  return (
    <div className="share-row" role="group" aria-label="Share this article">
      <span>SHARE</span>
      <button type="button" onClick={() => open('linkedin')}>
        LinkedIn
      </button>
      <button type="button" onClick={() => open('x')}>
        X
      </button>
      <button
        type="button"
        className={copied ? 'is-copied' : ''}
        onClick={() => {
          void navigator.clipboard?.writeText(url()).then(() => {
            setCopied(true)
            showToast('Link copied to clipboard')
            track('copy')
            window.setTimeout(() => setCopied(false), 1800)
          })
        }}
      >
        <span aria-live="polite">{copied ? 'Copied ✓' : 'Copy link'}</span>
      </button>
    </div>
  )
}

/** "Was this helpful?" vote, stored as an analytics event and remembered per post in this browser. */
export function HelpfulVote({ slug }: { slug: string }) {
  const key = `helpful:${slug}`
  const [vote, setVote] = useState<'up' | 'down' | null>(null)

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(key)
        if (saved === 'up' || saved === 'down') setVote(saved)
      } catch {
        /* storage blocked */
      }
    }, 0)
    return () => window.clearTimeout(t)
  }, [key])

  const send = (v: 'up' | 'down') => {
    if (vote) return
    setVote(v)
    try {
      localStorage.setItem(key, v)
    } catch {
      /* storage blocked */
    }
    void fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventName: 'post_feedback', path: window.location.pathname, meta: { slug, vote: v } }),
      keepalive: true,
    }).catch(() => {})
  }

  return (
    <div className="helpful">
      {vote ? (
        <p className="helpful-thanks">
          {vote === 'up' ? 'Glad it helped — thanks for the feedback!' : 'Thanks — I’ll use that to improve this post.'}
        </p>
      ) : (
        <>
          <p>Was this article helpful?</p>
          <div>
            <button type="button" onClick={() => send('up')}>
              <span aria-hidden="true">👍 </span>Yes
            </button>
            <button type="button" onClick={() => send('down')}>
              <span aria-hidden="true">👎 </span>Not really
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/** Email signup that stores subscribers through /api/newsletter. */
export function NewsletterForm({ source, compact = false }: { source: string; compact?: boolean }) {
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('sending')
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source, company }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(data.error || 'Could not subscribe right now.')
      setState('done')
      setEmail('')
      void import('@/lib/analytics/consent').then(({ trackEvent }) => trackEvent('newsletter_signup', { source }))
    } catch (err) {
      setState('error')
      setMessage(err instanceof Error ? err.message : 'Could not subscribe right now.')
    }
  }

  if (state === 'done') {
    return (
      <p className="newsletter-done" role="status">
        ✓ You&apos;re subscribed. New articles will land in your inbox.
      </p>
    )
  }

  return (
    <form className={`newsletter${compact ? ' is-compact' : ''}`} onSubmit={submit}>
      <label htmlFor={`nl-${source}`} className="sr-only">
        Email address
      </label>
      <input
        id={`nl-${source}`}
        type="email"
        required
        maxLength={254}
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="newsletter-hp"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
      />
      <button type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'SUBSCRIBING…' : 'SUBSCRIBE'}
      </button>
      {state === 'error' ? (
        <p className="newsletter-error" role="alert">
          {message}
        </p>
      ) : null}
    </form>
  )
}

/** Sticky table of contents beside the article on wide screens, highlighting the section being read. */
export function FloatingToc({ items, bodyId }: { items: { id: string; text: string }[]; bodyId: string }) {
  const [active, setActive] = useState('')
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const headings = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el))
    const body = document.getElementById(bodyId)
    if (!headings.length || !body) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = body.getBoundingClientRect()
      setShown(r.top < window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.5)
      let current = headings[0].id
      for (const h of headings) {
        if (h.getBoundingClientRect().top < window.innerHeight * 0.3) current = h.id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [items, bodyId])

  return (
    <nav aria-label="On this page" className={`float-toc${shown ? ' is-shown' : ''}`}>
      <p>ON THIS PAGE</p>
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={active === item.id ? 'is-active' : ''} aria-current={active === item.id ? 'location' : undefined}>
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
