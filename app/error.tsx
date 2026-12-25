'use client'

import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main id="main-content" className="nf-page">
      <div className="nf-inner">
        <p className="nf-big" aria-hidden="true">
          5<span>0</span>0
        </p>
        <p className="nf-kicker">SOMETHING WENT WRONG</p>
        <h1>
          A temporary glitch<span style={{ color: 'var(--accent)' }}>.</span>
        </h1>
        <p className="nf-lead">
          This page hit an error while loading. Trying again usually fixes it; if not, one of these will get you
          where you were going.
        </p>
        <div className="nf-actions" style={{ marginBottom: '28px' }}>
          <button type="button" className="case-link is-primary" onClick={reset}>
            TRY AGAIN ↻
          </button>
          <Link href="/" className="case-link">
            GO HOME
          </Link>
        </div>
        <nav aria-label="Popular pages" className="nf-links">
          <Link href="/work">
            <strong>Work ↗</strong>
            <small>Case studies and results</small>
          </Link>
          <Link href="/blog">
            <strong>Blog ↗</strong>
            <small>Guides and engineering notes</small>
          </Link>
          <Link href="/#contact">
            <strong>Contact ↗</strong>
            <small>Send a message</small>
          </Link>
          <Link href="/hire">
            <strong>Hire me ↗</strong>
            <small>Start a project</small>
          </Link>
        </nav>
        {error.digest ? <p className="nf-ref">Reference: {error.digest}</p> : null}
      </div>
    </main>
  )
}
