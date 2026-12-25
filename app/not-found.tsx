import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { SearchButton } from '@/components/portfolio/shared/SearchButton'

// Override the layout's "index, follow" so a 404 carries a single noindex directive.
export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

const DESTINATIONS = [
  { href: '/work', label: 'Work', hint: 'Case studies and results' },
  { href: '/services', label: 'Services', hint: 'What I build for clients' },
  { href: '/blog', label: 'Blog', hint: 'Guides and engineering notes' },
  { href: '/hire', label: 'Hire me', hint: 'Start a project' },
]

export default function NotFound() {
  return (
    <>
    <Navbar />
    <main id="main-content" className="nf-page">
      <div className="nf-inner">
        <p className="nf-big" aria-hidden="true">
          4<span>0</span>4
        </p>
        <p className="nf-kicker">404 · NOT FOUND</p>
        <h1>
          Lost the thread<span style={{ color: 'var(--accent)' }}>.</span>
        </h1>
        <p className="nf-lead">That page doesn&apos;t exist, or it moved. Search the articles or pick a place to go.</p>

        <form action="/blog" method="get" role="search" className="nf-search">
          <label htmlFor="nf-q" className="sr-only">
            Search articles
          </label>
          <input id="nf-q" name="q" type="search" placeholder="Search articles…" autoComplete="off" />
          <button type="submit">SEARCH</button>
        </form>

        <nav aria-label="Popular pages" className="nf-links">
          {DESTINATIONS.map((d) => (
            <Link key={d.href} href={d.href}>
              <strong>{d.label} ↗</strong>
              <small>{d.hint}</small>
            </Link>
          ))}
        </nav>

        <div className="nf-actions">
          <Link href="/" className="nf-home">
            ← BACK TO HOME
          </Link>
          <SearchButton className="nf-home">SEARCH THE WHOLE SITE (CTRL K)</SearchButton>
        </div>
      </div>
    </main>
    </>
  )
}
