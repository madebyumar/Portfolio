import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { Footer } from '@/components/portfolio/shared/Footer'
import { getLiveProfile } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'
import { jsonLdString, servicesIndexJsonLd } from '@/lib/seo/jsonld'
import { SERVICES } from '@/lib/services'
import { serviceLanguages } from '@/lib/i18n'
import { LanguageLinks } from '@/components/portfolio/shared/LanguageLinks'

export const revalidate = 300

const DESCRIPTION =
  'Software development services from one team: full-stack, frontend and backend development, UI/UX design, QA testing, AI chatbots and AI automation.'

export const metadata: Metadata = {
  title: 'Software Development Services',
  description: DESCRIPTION,
  keywords: [
    'software development services',
    'software development company Pakistan',
    'full stack development services',
    'UI/UX design services',
    'software testing services',
    'freelance software developer',
    'web development services',
    'app development services',
    'AI automation services',
    'AI chatbot development services',
    'Laravel development services',
    'MERN stack development services',
    'computer vision development services',
    'software developer Pakistan',
  ],
  alternates: { canonical: '/services', languages: serviceLanguages() },
  openGraph: { type: 'website', title: 'Software Development Services — Umar Shoaib', description: DESCRIPTION, url: '/services' },
  twitter: { card: 'summary_large_image', title: 'Software Development Services — Umar Shoaib', description: DESCRIPTION },
}

const FAQ = [
  {
    question: 'What software development services do you offer?',
    answer:
      'Full-stack, frontend and backend development, UI/UX design, software testing and QA, web and app development (SaaS, MVPs, React Native and app backends), AI chatbot development, AI automation with n8n, Laravel, MERN stack and computer vision with YOLO.',
  },
  {
    question: 'Do you work alone or with a team?',
    answer:
      'I lead a team of developers, UI/UX designers and QA engineers. You work directly with me as technical lead and main point of contact, and the team scales with your project, with no account managers in between.',
  },
  {
    question: 'Where are you based and who do you work with?',
    answer:
      'I am based in Gujranwala, Pakistan (PKT, UTC+5) and work remotely with startups, agencies and businesses worldwide, including the UK, US and UAE.',
  },
  {
    question: 'How do I get a quote?',
    answer:
      'Send a short brief describing what you want to build, your timeline and any links. After a scoping conversation I send a written scope with milestone pricing.',
  },
]

const mono = 'var(--font-mono), monospace'
const display = 'var(--font-display), sans-serif'

export default async function ServicesPage() {
  const profile = await getLiveProfile()
  const siteUrl = getSiteUrl()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(servicesIndexJsonLd(siteUrl, SERVICES, FAQ)) }}
      />
      <Navbar name={profile?.name} timezone={profile?.timezone} ianaTimezone={profile?.ianaTimezone} />

      <main id="main-content" style={{ maxWidth: '1040px', margin: '0 auto', padding: '140px 40px 80px' }}>
        <LanguageLinks current="en" />
        <nav aria-label="Breadcrumb" style={{ fontFamily: mono, fontSize: '12px', color: 'var(--ink-60)', marginBottom: '28px' }}>
          <Link href="/" style={{ color: 'var(--ink-60)' }}>Home</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" style={{ color: 'var(--ink)' }}>Services</span>
        </nav>

        <p style={{ fontFamily: mono, fontSize: '12px', letterSpacing: '0.12em', color: 'var(--accent)', marginBottom: '20px' }}>
          SERVICES · FREELANCE · REMOTE WORLDWIDE
        </p>
        <h1
          style={{
            margin: '0 0 28px',
            fontFamily: display,
            fontWeight: 800,
            fontSize: 'clamp(38px, 6.5vw, 72px)',
            lineHeight: 0.98,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
          }}
        >
          Software Development Services<span style={{ color: 'var(--accent)' }}>.</span>
        </h1>
        <p style={{ fontSize: '18px', lineHeight: 1.75, color: 'var(--ink-80)', maxWidth: '720px', margin: '0 0 16px' }}>
          I&apos;m <strong>Umar Shoaib</strong>, a full-stack and AI software engineer, and I lead a team of
          developers, UI/UX designers and QA engineers. Together we offer full-stack, frontend and backend
          development, UI/UX design, software testing, web and app development, AI chatbots, AI automation,
          Laravel, MERN stack and computer vision services to startups, agencies and businesses worldwide.
        </p>
        <p style={{ fontSize: '16px', lineHeight: 1.75, color: 'var(--ink-72)', maxWidth: '720px', margin: '0 0 48px' }}>
          Choose a service below to see what is included, example projects, the technologies I use and answers to
          common questions.
        </p>

        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            borderTop: '1px solid var(--line)',
            borderLeft: '1px solid var(--line)',
          }}
        >
          {SERVICES.map((s, i) => (
            <li key={s.slug} style={{ borderRight: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
              <Link
                href={`/services/${s.slug}`}
                data-hover-bg
                style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '30px 26px 32px', color: 'var(--ink)', textDecoration: 'none', boxSizing: 'border-box' }}
              >
                <span style={{ fontFamily: mono, fontSize: '12px', opacity: 0.55, marginBottom: '22px' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 style={{ margin: '0 0 12px', fontFamily: display, fontWeight: 800, fontSize: '22px', textTransform: 'uppercase', letterSpacing: '-0.01em' }}>
                  {s.name}
                </h2>
                <p style={{ margin: '0 0 18px', fontSize: '15px', lineHeight: 1.7, color: 'var(--ink-72)', flex: 1 }}>{s.summary}</p>
                <span style={{ fontFamily: mono, fontSize: '12px', color: 'var(--accent)' }}>VIEW SERVICE ↗</span>
              </Link>
            </li>
          ))}
        </ul>

        <section style={{ marginTop: '64px', maxWidth: '820px' }} aria-labelledby="faq">
          <h2
            id="faq"
            style={{ margin: '0 0 16px', fontFamily: display, fontWeight: 800, fontSize: '28px', textTransform: 'uppercase' }}
          >
            Frequently asked questions
          </h2>
          {FAQ.map((f) => (
            <div key={f.question} style={{ padding: '18px 0', borderBottom: '1px solid var(--line)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700 }}>{f.question}</h3>
              <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.7, color: 'var(--ink-80)' }}>{f.answer}</p>
            </div>
          ))}
          <p style={{ marginTop: '24px', fontSize: '15px', color: 'var(--ink-60)' }}>
            Ready to start? See <Link href="/hire" style={{ color: 'var(--accent)' }}>how hiring works</Link> or{' '}
            <Link href="/#contact" style={{ color: 'var(--accent)' }}>send a message</Link>.
          </p>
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
