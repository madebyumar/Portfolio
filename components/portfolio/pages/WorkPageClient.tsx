'use client'

import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { morphToProject } from '../shared/viewTransition'
import { Navbar } from '../shared/Navbar'
import { Footer } from '../shared/Footer'
import { MediaImage } from '../shared/MediaImage'
import { Breadcrumbs } from '../shared/Breadcrumbs'
import type { Profile, Project } from '@/lib/data/types'

interface WorkPageClientProps {
  projects: Project[]
  profile?: Profile
}

const ALL = 'All'

export function WorkPageClient({ projects, profile }: WorkPageClientProps) {
  const categories = React.useMemo(() => {
    const seen = new Set<string>()
    for (const p of projects) if (p.category) seen.add(p.category)
    return [ALL, ...Array.from(seen)]
  }, [projects])
  const [active, setActive] = React.useState(ALL)
  const router = useRouter()
  const shown = active === ALL ? projects : projects.filter((p) => p.category === active)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <Navbar name={profile?.name} timezone={profile?.timezone} ianaTimezone={profile?.ianaTimezone} />

      <main id="main-content" className="work-page">
        <header className="work-head">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Work' }]} />
          <div className="work-kicker">
            <span>SELECTED WORK</span>
            <span>{String(projects.length).padStart(2, '0')} CASE STUDIES</span>
          </div>
          <h1>
            Things I&apos;ve built<span style={{ color: 'var(--accent)' }}>.</span>
          </h1>
          <p>
            Production web apps, AI systems and automation: each with the problem, how it was solved and what it
            changed.
          </p>
        </header>

        {categories.length > 2 && (
          <div className="work-filters" role="group" aria-label="Filter by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={active === c}
                className={active === c ? 'is-on' : ''}
                onClick={() => setActive(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        <ul className="work-grid">
          {shown.map((p, i) => (
            <li key={p.slug} className="work-card" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
              <Link
                href={`/project/${encodeURIComponent(p.slug)}`}
                data-tilt
                onClick={(e) =>
                  morphToProject(
                    e,
                    router,
                    `/project/${encodeURIComponent(p.slug)}`,
                    p.slug,
                    e.currentTarget.querySelector<HTMLElement>('.work-card-media'),
                    e.currentTarget.querySelector<HTMLElement>('.work-card-body h2')
                  )
                }
              >
                <div className="work-card-media">
                  {p.img ? (
                    <MediaImage
                      src={p.img}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 100vw, (max-width: 1200px) 50vw, 600px"
                      style={{ objectFit: 'cover' }}
                      priority={i < 2}
                    />
                  ) : (
                    <span className="work-card-fallback">{p.title.slice(0, 1)}</span>
                  )}
                  {p.stat && (
                    <span className="work-card-stat">
                      <strong>{p.stat}</strong> {p.statLabel}
                    </span>
                  )}
                </div>
                <div className="work-card-body">
                  <small>{p.category}</small>
                  <h2>{p.title}</h2>
                  {p.blurb && <p>{p.blurb}</p>}
                  {p.tech && p.tech.length > 0 && (
                    <div className="work-card-tech">
                      {p.tech.slice(0, 4).map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  )}
                  <span className="work-card-cta">READ CASE STUDY ↗</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {shown.length === 0 && <p className="work-empty">No projects in this category yet.</p>}

        <section className="work-cta">
          <h2>Have a project in mind?</h2>
          <div>
            <Link href="/hire" className="case-link is-primary">
              HIRE ME ↗
            </Link>
            <Link href="/#contact" className="case-link">
              LET&apos;S TALK
            </Link>
          </div>
        </section>
      </main>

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
