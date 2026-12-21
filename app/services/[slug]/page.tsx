import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { Footer } from '@/components/portfolio/shared/Footer'
import { getLiveBlogs, getLiveProfile, getLiveProjects } from '@/lib/data/portfolio'
import type { Project } from '@/lib/data/types'
import { getSiteOps } from '@/lib/site-ops'
import { getSiteUrl } from '@/lib/env'
import { jsonLdString, serviceJsonLd } from '@/lib/seo/jsonld'
import { SERVICES, SERVICE_PROCESS, getService, type ServiceDef } from '@/lib/services'
import { serviceLanguages } from '@/lib/i18n'
import { LanguageLinks } from '@/components/portfolio/shared/LanguageLinks'

export const revalidate = 300
export const dynamicParams = false

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const s = getService(slug)
  if (!s) return {}
  const path = `/services/${s.slug}`
  const ogTitle = `${s.h1} — Umar Shoaib`
  return {
    // Absolute: the buyer-intent title already fills ~60 chars, so skip the brand suffix.
    title: { absolute: s.metaTitle },
    description: s.metaDescription,
    keywords: s.keywords,
    alternates: { canonical: path, languages: serviceLanguages(s.slug) },
    openGraph: { type: 'website', title: ogTitle, description: s.metaDescription, url: path },
    twitter: { card: 'summary_large_image', title: ogTitle, description: s.metaDescription },
  }
}

function escapeRe(v: string) {
  return v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function projectsFor(s: ServiceDef, projects: Project[]): Project[] {
  const res = s.techMatch.map((t) => new RegExp(`(^|[^a-z0-9])${escapeRe(t)}($|[^a-z0-9])`, 'i'))
  return projects
    .map((p) => {
      const hay = [p.title, p.category, p.context, ...(p.tech || [])].filter(Boolean).join(' ')
      return { p, score: res.filter((re) => re.test(hay)).length }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.p)
}

const mono = 'var(--font-mono), monospace'
const display = 'var(--font-display), sans-serif'
const h2Style = {
  margin: '0 0 18px',
  fontFamily: display,
  fontWeight: 800,
  fontSize: 'clamp(24px, 3.2vw, 32px)',
  textTransform: 'uppercase' as const,
  letterSpacing: '-0.01em',
}
const section = { marginTop: '64px' }
const body = { fontSize: '16px', lineHeight: 1.75, color: 'var(--ink-80)' }
const btn = {
  border: '1px solid var(--line-30)',
  color: 'var(--ink)',
  padding: '14px 22px',
  fontFamily: mono,
  fontSize: '13px',
  textDecoration: 'none',
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const s = getService(slug)
  if (!s) notFound()

  const [profile, siteOps, projects, blogs] = await Promise.all([
    getLiveProfile(),
    getSiteOps(),
    getLiveProjects(),
    getLiveBlogs(),
  ])
  const siteUrl = getSiteUrl()
  const email = profile?.email || 'contact@umarshoaib.com'
  const related = projectsFor(s, projects || [])
  const posts = s.blogSlugs
    .map((bs) => (blogs || []).find((b) => b.slug === bs))
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
  const others = SERVICES.filter((o) => o.slug !== s.slug)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(serviceJsonLd(siteUrl, s)) }} />
      <Navbar name={profile?.name} timezone={profile?.timezone} ianaTimezone={profile?.ianaTimezone} />

      <main id="main-content" style={{ maxWidth: '960px', margin: '0 auto', padding: '140px 40px 80px' }}>
        <LanguageLinks current="en" slug={s.slug} />
        <nav aria-label="Breadcrumb" style={{ fontFamily: mono, fontSize: '12px', color: 'var(--ink-60)', marginBottom: '28px' }}>
          <Link href="/" style={{ color: 'var(--ink-60)' }}>Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/services" style={{ color: 'var(--ink-60)' }}>Services</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" style={{ color: 'var(--ink)' }}>{s.name}</span>
        </nav>

        <p style={{ fontFamily: mono, fontSize: '12px', letterSpacing: '0.12em', color: 'var(--accent)', marginBottom: '20px' }}>
          {s.eyebrow}
        </p>

        <h1
          style={{
            margin: '0 0 28px',
            fontFamily: display,
            fontWeight: 800,
            fontSize: 'clamp(38px, 6.5vw, 68px)',
            lineHeight: 0.98,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
          }}
        >
          {s.h1}
          <span style={{ color: 'var(--accent)' }}>.</span>
        </h1>

        {s.intro.map((p, i) => (
          <p
            key={i}
            style={{
              ...body,
              fontSize: i === 0 ? '18px' : '16px',
              color: i === 0 ? 'var(--ink-80)' : 'var(--ink-72)',
              maxWidth: '700px',
              margin: '0 0 16px',
            }}
          >
            {p}
          </p>
        ))}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', margin: '32px 0 0' }}>
          <a
            href={`mailto:${email}?subject=${encodeURIComponent(`${s.name} inquiry — project brief`)}`}
            style={{ ...btn, background: 'var(--accent)', color: 'var(--accent-ink)', border: 'none', fontWeight: 600 }}
          >
            GET A QUOTE ↗
          </a>
          {siteOps.bookingUrl ? (
            <a href={siteOps.bookingUrl} target="_blank" rel="noopener noreferrer" style={btn}>
              BOOK A CALL ↗
            </a>
          ) : null}
          <Link href="/#contact" style={btn}>LEAVE A MESSAGE</Link>
        </div>

        <section style={section} aria-labelledby="included">
          <h2 id="included" style={h2Style}>What my {s.name.toLowerCase()} services include</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', borderTop: '1px solid var(--line)', borderLeft: '1px solid var(--line)' }}>
            {s.includes.map((inc) => (
              <div key={inc.title} style={{ padding: '24px 22px', borderRight: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: 700 }}>{inc.title}</h3>
                <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.7, color: 'var(--ink-72)' }}>{inc.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={section} aria-labelledby="who">
          <h2 id="who" style={h2Style}>Who this is for</h2>
          <ul style={{ ...body, margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px' }}>
            {s.whoFor.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </section>

        <section style={section} aria-labelledby="use-cases">
          <h2 id="use-cases" style={h2Style}>Example projects</h2>
          <ul style={{ ...body, margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px' }}>
            {s.useCases.map((u) => <li key={u}>{u}</li>)}
          </ul>
        </section>

        <section style={section} aria-labelledby="process">
          <h2 id="process" style={h2Style}>How we work together</h2>
          <ol style={{ ...body, margin: 0, paddingLeft: '20px', display: 'grid', gap: '10px' }}>
            {SERVICE_PROCESS.map((p) => (
              <li key={p.step}><strong>{p.step}.</strong> {p.body}</li>
            ))}
          </ol>
        </section>

        <section style={section} aria-labelledby="stack">
          <h2 id="stack" style={h2Style}>Technologies I use</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {s.stack.map((t) => (
              <li key={t} style={{ border: '1px solid var(--line-30)', padding: '6px 12px', fontFamily: mono, fontSize: '12px', color: 'var(--ink-80)' }}>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section style={section} aria-labelledby="why">
          <h2 id="why" style={h2Style}>Why work with us on {s.name.toLowerCase()}</h2>
          <ul style={{ ...body, margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px' }}>
            <li>A complete team: developers, UI/UX designers and QA engineers under one technical lead</li>
            <li>You talk directly to me, the lead engineer, not an account manager</li>
            <li>Production focus: tests, documentation and monitoring, not just a demo</li>
            <li>Clear written scope and milestone pricing before work starts</li>
            <li>You own the code, hosting and credentials from day one</li>
            <li>Remote from Pakistan (PKT, UTC+5), with overlap for UK, EU, UAE and US clients</li>
          </ul>
        </section>

        <section style={section} aria-labelledby="hire-models">
          <h2 id="hire-models" style={h2Style}>
            Hire {s.name.toLowerCase()} experts in the US, UK, UAE and worldwide
          </h2>
          <p style={{ ...body, margin: '0 0 14px' }}>
            We work remotely with startups, agencies and businesses in the United States, United Kingdom, UAE
            (Dubai, Abu Dhabi), Saudi Arabia, Qatar, Kuwait, Europe and Australia. Choose the engagement that fits
            your project:
          </p>
          <ul style={{ ...body, margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px' }}>
            <li><strong>Fixed-price project:</strong> a written scope and a price per milestone</li>
            <li><strong>Dedicated developer:</strong> one engineer working on your product full-time, billed monthly</li>
            <li><strong>Dedicated team:</strong> developers, a designer and QA as an offshore extension of your team</li>
            <li><strong>Hourly support:</strong> fixes, small features and maintenance after launch</li>
          </ul>
        </section>

        {related.length > 0 && (
          <section style={section} aria-labelledby="work">
            <h2 id="work" style={h2Style}>Related case studies</h2>
            <ul style={{ ...body, margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px' }}>
              {related.map((p) => (
                <li key={p.slug}>
                  <Link href={`/project/${p.slug}`} style={{ color: 'var(--ink)', fontWeight: 600 }}>{p.title}</Link>
                  {p.blurb ? <span style={{ color: 'var(--ink-60)' }}> — {p.blurb}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        )}

        {posts.length > 0 && (
          <section style={section} aria-labelledby="guides">
            <h2 id="guides" style={h2Style}>Guides and articles</h2>
            <ul style={{ ...body, margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px' }}>
              {posts.map((b) => (
                <li key={b.slug}>
                  <Link href={`/blog/${b.slug}`} style={{ color: 'var(--accent)' }}>{b.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section style={section} aria-labelledby="faq">
          <h2 id="faq" style={h2Style}>{s.name} FAQ</h2>
          {s.faq.map((f) => (
            <div key={f.q} style={{ padding: '18px 0', borderBottom: '1px solid var(--line)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700 }}>{f.q}</h3>
              <p style={{ margin: 0, ...body }}>{f.a}</p>
            </div>
          ))}
        </section>

        <section
          style={{ ...section, padding: '36px 32px', border: '1px solid var(--line-30)' }}
          aria-labelledby="cta"
        >
          <h2 id="cta" style={{ ...h2Style, margin: '0 0 12px' }}>Start your {s.name.toLowerCase()} project</h2>
          <p style={{ ...body, margin: '0 0 22px', maxWidth: '640px' }}>
            Send a short brief with what you want to build, your timeline and any links. I reply with questions or a
            proposed scope and quote.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            <a
              href={`mailto:${email}?subject=${encodeURIComponent(`${s.name} inquiry — project brief`)}`}
              style={{ ...btn, background: 'var(--accent)', color: 'var(--accent-ink)', border: 'none', fontWeight: 600 }}
            >
              EMAIL YOUR BRIEF ↗
            </a>
            <Link href="/hire" style={btn}>HOW HIRING WORKS</Link>
          </div>
        </section>

        <nav style={section} aria-labelledby="more">
          <h2 id="more" style={{ ...h2Style, fontSize: '20px' }}>Other services</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/services/${o.slug}`} style={{ ...btn, display: 'inline-block', padding: '10px 16px', fontSize: '12px' }}>
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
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
