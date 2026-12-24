import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  getLiveExperiences,
  getLiveProfile,
  getLiveSkills,
  getLiveTestimonials,
} from '@/lib/data/portfolio'
import { getSiteOps } from '@/lib/site-ops'
import { getSiteUrl } from '@/lib/env'
import { breadcrumbTrailJsonLd, jsonLdString } from '@/lib/seo/jsonld'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { Footer } from '@/components/portfolio/shared/Footer'
import { Breadcrumbs } from '@/components/portfolio/shared/Breadcrumbs'
import { LocalClock } from '@/components/portfolio/shared/LocalClock'
import { StatsStrip } from '@/components/portfolio/sections/StatsStrip'
import { ExperienceSection } from '@/components/portfolio/sections/ExperienceSection'
import { CapabilitiesSection } from '@/components/portfolio/sections/CapabilitiesSection'
import { ProcessSection } from '@/components/portfolio/sections/ProcessSection'
import { TestimonialsSection } from '@/components/portfolio/sections/TestimonialsSection'

export const revalidate = 60

const DESCRIPTION =
  'About Umar Shoaib: a full-stack and AI software engineer working remotely with clients worldwide. Background, experience, skills and how projects run.'

export const metadata: Metadata = {
  title: 'About',
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: { type: 'profile', title: 'About — Umar Shoaib', description: DESCRIPTION, url: '/about' },
  twitter: { card: 'summary_large_image', title: 'About — Umar Shoaib', description: DESCRIPTION },
}

const mono = 'var(--font-mono), monospace'

export default async function AboutPage() {
  const [profile, experiences, skills, testimonials, siteOps] = await Promise.all([
    getLiveProfile(),
    getLiveExperiences(),
    getLiveSkills(),
    getLiveTestimonials(),
    getSiteOps(),
  ])
  const siteUrl = getSiteUrl()
  const name = profile?.name || 'Umar Shoaib'
  const headline = profile?.headline || 'Software engineer, based in Gujranwala, Pakistan.'
  const bio =
    profile?.bio ||
    "I work remotely with clients worldwide, engineering backend and AI systems. If it needs an API, a database, or a model in production, it's my kind of problem."
  const paragraphs = bio.split(/\n{2,}/).filter(Boolean)
  const status = (profile?.status || 'Open to work').replace(/^[●•\s]+/, '')

  const pageLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${siteUrl}/about#page`,
    url: `${siteUrl}/about`,
    name: `About ${name}`,
    description: DESCRIPTION,
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntity: { '@id': `${siteUrl}/#person` },
    inLanguage: 'en',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(pageLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbTrailJsonLd(siteUrl, [['About', '/about']])) }}
      />
      <Navbar name={profile?.name} timezone={profile?.timezone} ianaTimezone={profile?.ianaTimezone} />

      <main id="main-content">
        <section className="about-hero">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />
          <div className="about-hero-grid">
            <div className="about-hero-photo" data-reveal>
              <span aria-hidden="true" className="about-hero-frame" />
              <Image
                src="/uploads/portrait.jpeg"
                alt={name}
                width={360}
                height={420}
                priority
                sizes="(max-width: 760px) 70vw, 360px"
              />
            </div>
            <div>
              <p className="about-eyebrow">ABOUT · STORY</p>
              <h1 className="about-title">
                {name}
                <span style={{ color: 'var(--accent)' }}>.</span>
              </h1>
              <p className="about-headline">{headline}</p>
              {paragraphs.map((p, i) => (
                <p key={i} className="about-bio">
                  {p}
                </p>
              ))}
              <dl className="about-facts">
                <div>
                  <dt>BASED IN</dt>
                  <dd>{profile?.location || 'Gujranwala, Pakistan'}</dd>
                </div>
                <div>
                  <dt>LOCAL TIME</dt>
                  <dd>
                    <LocalClock
                      ianaTimezone={profile?.ianaTimezone || 'Asia/Karachi'}
                      suffix={profile?.timezone || 'GMT+5'}
                    />
                  </dd>
                </div>
                <div>
                  <dt>STATUS</dt>
                  <dd style={{ color: 'var(--accent)' }}>● {status.toUpperCase()}</dd>
                </div>
              </dl>
              <div className="about-actions">
                <Link href="/hire" className="case-link is-primary" data-track="hire_cta" data-track-source="about">
                  WORK WITH ME →
                </Link>
                <Link href="/work" className="case-link">
                  SEE CASE STUDIES
                </Link>
                {siteOps.cvUrl && (
                  <a href={siteOps.cvUrl} className="case-link" target="_blank" rel="noopener noreferrer">
                    DOWNLOAD CV ↓
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <StatsStrip stats={profile?.stats} />
        <ExperienceSection experiences={experiences || undefined} />
        <CapabilitiesSection skills={skills || undefined} />
        <ProcessSection />
        <TestimonialsSection testimonials={testimonials || undefined} />

        <section className="case-cta" aria-label="Start a project" style={{ marginBottom: '40px' }}>
          <div>
            <p>HAVE A PROJECT IN MIND?</p>
            <h2>Tell me what you&apos;re building.</h2>
          </div>
          <div className="case-cta-actions">
            <Link href="/#contact" className="case-link is-primary" data-track="hire_cta" data-track-source="about-end">
              START A CONVERSATION →
            </Link>
            {siteOps.bookingUrl && (
              <a href={siteOps.bookingUrl} className="case-link" target="_blank" rel="noopener noreferrer">
                BOOK A CALL ↗
              </a>
            )}
          </div>
        </section>
        <p style={{ textAlign: 'center', fontFamily: mono, fontSize: '12px', color: 'var(--ink-55)', margin: '0 0 60px' }}>
          Prefer email? <a href={`mailto:${profile?.email || 'contact@umarshoaib.com'}`}>{profile?.email || 'contact@umarshoaib.com'}</a>
        </p>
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
