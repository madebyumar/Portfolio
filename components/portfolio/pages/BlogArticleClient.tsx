'use client'

import React from 'react'
import Link from 'next/link'
import { Navbar } from '../shared/Navbar'
import { Footer } from '../shared/Footer'
import { MediaImage } from '../shared/MediaImage'
import { socialLink } from '../socialLinks'
import { extractToc, renderMarkdown } from '@/lib/markdown'
import type { BlogPost, Profile } from '@/lib/data/types'
import { serviceCtaForPost } from '@/lib/blog-service-match'
import { FloatingToc, HelpfulVote, NewsletterForm, ReadingTimeLeft, ShareButtons, highlightCode } from './ArticleExtras'
import { showToast } from '@/lib/ui/toast'
import { Lightbox } from './CaseMedia'

interface BlogArticleClientProps {
  post: BlogPost
  related?: BlogPost[]
  profile?: Profile
}

const mono: React.CSSProperties = {
  fontFamily: 'var(--font-mono), monospace',
  fontSize: '12px',
  letterSpacing: '0.08em',
}

function formatDate(iso?: string): string | undefined {
  if (!iso) return undefined
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return undefined
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

export function BlogArticleClient({ post, related = [], profile }: BlogArticleClientProps) {
  const toc = extractToc(post.content)
  const published = formatDate(post.publishedAt) || post.date
  const updated = formatDate(post.updatedAt)
  const showUpdated = Boolean(updated && updated !== published)
  const authorName = profile?.name || 'Umar Shoaib'
  const cta = serviceCtaForPost(post.slug)
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = React.useState<{ src: string; alt: string } | null>(null)
  const closeZoom = React.useCallback(() => setZoom(null), [])
  const noop = React.useCallback(() => {}, [])

  // Tap / click an image in the article to see it full screen.
  React.useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const imgs = body.querySelectorAll<HTMLImageElement>('img')
    imgs.forEach((img) => {
      img.classList.add('is-zoomable')
      img.tabIndex = 0
      img.setAttribute('role', 'button')
      img.setAttribute('aria-label', `Enlarge image${img.alt ? `: ${img.alt}` : ''}`)
    })
    const open = (img: HTMLImageElement) => setZoom({ src: img.currentSrc || img.src, alt: img.alt })
    const onClick = (e: MouseEvent) => {
      const img = (e.target as Element | null)?.closest('img')
      if (img && body.contains(img)) open(img as HTMLImageElement)
    }
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'IMG' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        open(t as HTMLImageElement)
      }
    }
    body.addEventListener('click', onClick)
    body.addEventListener('keydown', onKey)
    return () => {
      body.removeEventListener('click', onClick)
      body.removeEventListener('keydown', onKey)
    }
  }, [post.content])
  const minutes = React.useMemo(() => {
    const fromLabel = Number.parseInt(post.read_time || '', 10)
    if (Number.isFinite(fromLabel) && fromLabel > 0) return fromLabel
    const words = (post.content || post.excerpt || '').split(/\s+/).filter(Boolean).length
    return Math.max(1, Math.round(words / 220))
  }, [post.read_time, post.content, post.excerpt])

  // Progressive enhancements on the rendered markdown: # links on headings, copy buttons on code.
  React.useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    body.querySelectorAll<HTMLHeadingElement>('h2[id], h3[id]').forEach((h) => {
      if (h.querySelector('.heading-anchor')) return
      const a = document.createElement('a')
      a.className = 'heading-anchor'
      a.href = `#${h.id}`
      a.textContent = '#'
      a.setAttribute('aria-label', `Link to section: ${h.textContent || ''}`)
      h.appendChild(a)
    })
    body.querySelectorAll('pre').forEach((pre) => {
      if (pre.parentElement?.classList.contains('code-wrap')) return
      const wrap = document.createElement('div')
      wrap.className = 'code-wrap'
      pre.replaceWith(wrap)
      wrap.appendChild(pre)
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'code-copy'
      btn.textContent = 'Copy'
      btn.addEventListener('click', () => {
        void navigator.clipboard?.writeText(pre.innerText).then(() => {
          btn.textContent = 'Copied ✓'
          showToast('Code copied to clipboard')
          window.setTimeout(() => (btn.textContent = 'Copy'), 1600)
        })
      })
      wrap.appendChild(btn)
    })
    void highlightCode(body)
  }, [post.content])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <Navbar
        name={profile?.name}
        timezone={profile?.timezone}
        ianaTimezone={profile?.ianaTimezone}
      />

      <article
        id="main-content"
        style={{
          maxWidth: '860px',
          margin: '0 auto',
          padding: '150px 40px 120px',
          boxSizing: 'border-box',
        }}
      >
        <nav aria-label="Breadcrumb" style={{ marginBottom: '36px' }}>
          <ol
            style={{
              ...mono,
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              color: 'var(--ink-50)',
            }}
          >
            <li>
              <Link href="/" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                HOME
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/blog" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                BLOG
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {post.title.toUpperCase()}
            </li>
          </ol>
        </nav>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: '16px',
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '12px',
            letterSpacing: '0.1em',
            color: 'var(--ink-50)',
            marginBottom: '20px',
          }}
        >
          <span>
            {post.publishedAt ? <time dateTime={post.publishedAt}>{published}</time> : published || ''}
          </span>
          {showUpdated && post.updatedAt && (
            <>
              <span>·</span>
              <span>
                UPDATED <time dateTime={post.updatedAt}>{updated}</time>
              </span>
            </>
          )}
          <span>·</span>
          <span style={{ color: 'var(--accent)' }}>{post.read_time || '5 MIN READ'}</span>
          <span>·</span>
          <span style={{ textTransform: 'uppercase' }}>{post.tag || 'ENGINEERING'}</span>
        </div>

        <h1
          className="portfolio-article-title"
          style={{
            margin: '0 0 24px 0',
            fontFamily: 'var(--font-display), sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(36px, 5vw, 64px)',
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
          }}
        >
          {post.title}
        </h1>

        <p style={{ ...mono, margin: '0 0 28px', color: 'var(--ink-60)' }}>
          BY{' '}
          <Link href="/" rel="author" style={{ color: 'var(--ink)', textDecoration: 'none', fontWeight: 600 }}>
            {authorName.toUpperCase()}
          </Link>
          {profile?.role ? ` · ${profile.role.toUpperCase()}` : ' · FULL-STACK & AI ENGINEER'}
        </p>

        {post.excerpt && (
          <div
            style={{
              fontSize: '18px',
              lineHeight: 1.7,
              color: 'var(--ink-85)',
              borderLeft: '3px solid var(--accent)',
              paddingLeft: '20px',
              marginBottom: '40px',
              fontStyle: 'italic',
            }}
          >
            {post.excerpt}
          </div>
        )}

        {post.img && (
          <div
            style={{
              position: 'relative',
              marginBottom: '48px',
              border: '1px solid var(--line-20)',
              width: '100%',
              aspectRatio: '16 / 9',
              maxHeight: '480px',
              overflow: 'hidden',
            }}
          >
            <MediaImage
              src={post.img}
              alt={post.title}
              fill
              sizes="(max-width: 860px) 100vw, 860px"
              style={{ objectFit: 'cover' }}
              priority
            />
          </div>
        )}

        {toc.length >= 3 && (
          <nav
            aria-label="Table of contents"
            style={{
              margin: '0 0 48px',
              padding: '22px 26px',
              border: '1px solid var(--line-20)',
              background: 'var(--card)',
            }}
          >
            <p style={{ ...mono, margin: '0 0 12px', color: 'var(--accent)' }}>IN THIS ARTICLE</p>
            <ol style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px', fontSize: '15px', lineHeight: 1.5 }}>
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} style={{ color: 'var(--ink-80)', textDecoration: 'none' }}>
                    {item.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div
          ref={bodyRef}
          id="article-body"
          className="article-body"
          style={{
            lineHeight: 1.8,
            color: 'var(--ink-80)',
          }}
          dangerouslySetInnerHTML={{
            __html: renderMarkdown(post.content || post.excerpt || ''),
          }}
        />

        <ShareButtons title={post.title} path={`/blog/${post.slug}`} />
        <HelpfulVote slug={post.slug} />

        <aside
          aria-label={`Hire me for ${cta.name}`}
          style={{
            marginTop: '56px',
            padding: '28px 32px',
            border: '1px solid var(--accent)',
            background: 'var(--card)',
          }}
        >
          <p style={{ ...mono, margin: '0 0 10px', color: 'var(--accent)' }}>NEED THIS BUILT? HIRE ME</p>
          <p style={{ margin: '0 0 8px', fontWeight: 700, color: 'var(--ink)', fontSize: '20px' }}>{cta.headline}</p>
          <p style={{ margin: '0 0 18px', color: 'var(--ink-72)', lineHeight: 1.7 }}>{cta.body}</p>
          <p style={{ ...mono, margin: 0, display: 'flex', gap: '24px', flexWrap: 'wrap', fontSize: '13px' }}>
            <Link
              href={`/services/${cta.slug}`}
              style={{ color: 'var(--accent)', borderBottom: '1px solid var(--accent)', paddingBottom: '4px', textDecoration: 'none' }}
            >
              SEE {cta.name.toUpperCase()} →
            </Link>
            <Link href="/hire" style={{ color: 'var(--ink-60)', paddingBottom: '4px', textDecoration: 'none' }}>
              BOOK A CALL →
            </Link>
          </p>
        </aside>

        <section
          aria-label="About the author"
          style={{
            marginTop: '48px',
            padding: '28px 32px',
            border: '1px solid var(--line-20)',
            display: 'flex',
            gap: '24px',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative', width: '72px', height: '72px', flexShrink: 0, overflow: 'hidden', borderRadius: '50%' }}>
            <MediaImage src="/uploads/portrait.jpeg" alt={`${authorName}, author`} fill sizes="72px" style={{ objectFit: 'cover' }} />
          </div>
          <div style={{ flex: '1 1 260px' }}>
            <p style={{ ...mono, margin: '0 0 6px', color: 'var(--accent)' }}>ABOUT THE AUTHOR</p>
            <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: '18px', color: 'var(--ink)' }}>
              <Link href="/" rel="author" style={{ color: 'inherit', textDecoration: 'none' }}>
                {authorName}
              </Link>
            </p>
            <p style={{ margin: '0 0 12px', color: 'var(--ink-72)', lineHeight: 1.7, fontSize: '15px' }}>
              {profile?.bio ||
                'Freelance full-stack and AI software engineer based in Pakistan, building Laravel, MERN and Python/AI systems for clients worldwide.'}
            </p>
            <p style={{ ...mono, margin: 0, display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <a href={socialLink('github', profile?.github)} rel="me noopener noreferrer" target="_blank" style={{ color: 'var(--ink-60)' }}>
                GITHUB ↗
              </a>
              <a href={socialLink('linkedin', profile?.linkedin)} rel="me noopener noreferrer" target="_blank" style={{ color: 'var(--ink-60)' }}>
                LINKEDIN ↗
              </a>
              <Link href="/hire" style={{ color: 'var(--ink-60)' }}>
                HIRE ME →
              </Link>
            </p>
          </div>
        </section>

        <section className="article-newsletter" aria-label="Newsletter">
          <div>
            <h2>Enjoyed this?</h2>
            <p>Get the next article by email. No spam, unsubscribe any time.</p>
          </div>
          <NewsletterForm source={`post:${post.slug}`} />
        </section>

        {related.length > 0 && (
          <nav aria-label="Read next" className="read-next">
            <h2>Read next</h2>
            <ul>
              {related.map((r, i) => (
                <li key={r.slug} className={i === 0 ? 'is-first' : ''}>
                  <Link href={`/blog/${r.slug}`}>
                    {r.img ? (
                      <span className="read-next-media">
                        <MediaImage src={r.img} alt="" fill sizes="(max-width: 760px) 100vw, 360px" style={{ objectFit: 'cover' }} />
                      </span>
                    ) : null}
                    <span className="read-next-body">
                      <small>{i === 0 ? 'UP NEXT' : r.tag || 'ARTICLE'}</small>
                      <strong>{r.title}</strong>
                      {r.excerpt && <span className="read-next-excerpt">{r.excerpt}</span>}
                      <span className="read-next-cta" aria-hidden="true">
                        READ →
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {zoom && <Lightbox images={[zoom.src]} index={0} title={zoom.alt || post.title} onChange={noop} onClose={closeZoom} />}

        <div
          style={{
            marginTop: '80px',
            paddingTop: '40px',
            borderTop: '1px solid var(--line)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <Link
            href="/blog"
            style={{
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '13px',
              color: 'var(--accent)',
              borderBottom: '1px solid var(--accent)',
              paddingBottom: '4px',
              textDecoration: 'none',
            }}
          >
            ← BACK TO ALL ARTICLES
          </Link>
          <Link
            href="/#contact"
            style={{
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '13px',
              color: 'var(--ink-60)',
              textDecoration: 'none',
            }}
          >
            HAVE A QUESTION? GET IN TOUCH ↗
          </Link>
        </div>
      </article>
      <ReadingTimeLeft bodyId="article-body" totalMinutes={minutes} />
      {toc.length >= 3 && <FloatingToc items={toc} bodyId="article-body" />}

      <Footer
        name={profile?.name}
        bio={profile?.bio}
        status={profile?.status}
        email={profile?.email}
        github={profile?.github}
        linkedin={profile?.linkedin}
        whatsapp={profile?.whatsapp}
        location={profile?.location}
        timezone={profile?.timezone}
        ianaTimezone={profile?.ianaTimezone}
      />
    </div>
  )
}
