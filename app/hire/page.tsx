import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { Footer } from '@/components/portfolio/shared/Footer'
import { getLiveProfile, getLiveProjects } from '@/lib/data/portfolio'
import { getSiteOps } from '@/lib/site-ops'
import { SEO_KEYWORDS } from '@/lib/seo/keywords'
import { getSiteUrl } from '@/lib/env'
import { breadcrumbJsonLd, hireJsonLd, jsonLdString } from '@/lib/seo/jsonld'
import { Breadcrumbs } from '@/components/portfolio/shared/Breadcrumbs'
import { HireQuiz } from '@/components/portfolio/sections/HireQuiz'
import { contactHref } from '@/lib/contact-link'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Hire a Full-Stack & AI Developer',
  description:
    'Hire a freelance full-stack and AI developer for Laravel or MERN web apps, APIs and OpenAI or computer vision features. Remote, worldwide.',
  keywords: [
    'hire a developer',
    'hire full stack developer',
    'hire AI engineer',
    'hire Laravel developer',
    'hire MERN developer',
    'hire software engineer Pakistan',
    'hire web developer',
    'hire app developer',
    'freelance developer for hire',
    ...SEO_KEYWORDS.slice(0, 12),
  ],
  alternates: { canonical: '/hire' },
  openGraph: {
    title: 'Hire Umar Shoaib — Full-Stack & AI Software Engineer',
    description:
      'Freelance full-stack and AI engineer for hire. Web apps, APIs, Laravel, MERN, OpenAI.',
    url: '/hire',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hire Umar Shoaib — Full-Stack & AI Software Engineer',
    description:
      'Freelance full-stack and AI engineer for hire. Web apps, APIs, Laravel, MERN, OpenAI.',
  },
}

const SERVICES = [
  {
    id: 'full-stack',
    service: { href: '/services/web-development', label: 'Web development services' },
    title: 'Hire a full-stack developer',
    body: 'End-to-end web apps: database design, REST APIs and React or Next.js frontends. Ideal when you want one engineer who owns delivery from schema to deployment.',
    includes: ['MERN or Laravel + React apps', 'Admin dashboards and SaaS MVPs', 'Auth, roles and payments flows', 'Deployment, monitoring and handover docs'],
    links: [
      { href: '/blog/mern-vs-laravel-backend-guide', label: 'MERN vs Laravel: choosing a backend' },
      { href: '/blog/freelance-full-stack-developer-tips', label: 'How I work as a freelance full-stack developer' },
    ],
  },
  {
    id: 'ai',
    service: { href: '/services/ai-chatbot-development', label: 'AI chatbot development services' },
    title: 'Hire an AI engineer',
    body: 'LLM features wired into real products: OpenAI chatbots trained on your own content (RAG), tool-calling assistants, automation agents and computer vision with YOLO.',
    includes: ['AI chatbots and support assistants', 'RAG over your docs and knowledge base', 'OpenAI function calling and agents', 'Computer vision: detection and monitoring'],
    links: [
      { href: '/blog/how-to-hire-an-ai-engineer', label: 'How to hire an AI engineer' },
      { href: '/blog/rag-chatbot-python-langchain-openai', label: 'Building a RAG chatbot in Python' },
      { href: '/blog/how-much-does-ai-chatbot-development-cost', label: 'What an AI chatbot costs to build' },
    ],
  },
  {
    id: 'laravel',
    service: { href: '/services/laravel-development', label: 'Laravel development services' },
    title: 'Hire a Laravel / backend developer',
    body: 'Secure, documented REST APIs and backends in Laravel, Node.js and Python, with authentication, role-based access, queues and automated tests.',
    includes: ['Laravel 12/13 REST APIs', 'Sanctum / Passport authentication', 'Roles and permissions (Spatie)', 'Queues, jobs and API test suites'],
    links: [
      { href: '/blog/hire-laravel-developer-pakistan-guide', label: 'Hiring a Laravel developer in Pakistan' },
      { href: '/blog/laravel-rest-api-best-practices', label: 'Laravel REST API best practices' },
    ],
  },
  {
    id: 'automation',
    service: { href: '/services/ai-automation', label: 'AI automation services' },
    title: 'Hire for automation & integrations',
    body: 'Connect the tools your team already uses: n8n workflows, webhooks, CRM and email automation, and AI steps that remove repetitive manual work.',
    includes: ['n8n workflows (cloud or self-hosted)', 'Webhooks and third-party API integrations', 'AI-assisted data processing', 'Scheduled jobs and reporting'],
    links: [
      { href: '/blog/n8n-automation-for-developers', label: 'n8n automation for developers' },
      { href: '/blog/n8n-ai-agent-workflow-examples', label: 'n8n AI agent workflow examples' },
    ],
  },
]

const PROCESS = [
  { step: 'Brief', body: 'You share what you want to build, who it is for and any deadline. Email or the contact form is enough.' },
  { step: 'Scope', body: 'We agree on features, milestones and what “done” means for each one before any code is written.' },
  { step: 'Build', body: 'Work ships in small milestones you can review, with regular written progress updates.' },
  { step: 'Launch', body: 'Deployment to your hosting, with the code, credentials and documentation handed over to you.' },
  { step: 'Support', body: 'Fixes and follow-up improvements after launch, agreed as part of the project.' },
]

const STACK = ['Laravel', 'PHP', 'Node.js', 'Express', 'React', 'Next.js', 'MongoDB', 'MySQL', 'PostgreSQL', 'Python', 'FastAPI / Flask', 'OpenAI API', 'LangChain', 'YOLO / OpenCV', 'n8n', 'Docker']

/**
 * Engagement packages. Add a `price` (e.g. 'From $1,500') to show it on the card;
 * without one the card says the quote is fixed after a scoping call.
 */
const PACKAGES: { name: string; price?: string; fit: string; items: string[]; featured?: boolean }[] = [
  {
    name: 'Launch',
    fit: 'A focused MVP, landing site or single feature',
    items: ['Scoping call + written plan', 'Design to deployed product', 'Staging link from week one', '30 days of bug fixes'],
  },
  {
    name: 'Product',
    fit: 'A full web app, SaaS or AI-powered platform',
    items: ['Everything in Launch', 'Admin panel, auth and roles', 'AI / automation integrations', 'Weekly demos and reports', 'Docs and handover'],
    featured: true,
  },
  {
    name: 'Care',
    fit: 'Ongoing work on an app you already run',
    items: ['Monthly block of hours', 'Features, fixes and upgrades', 'Performance and security work', 'Priority response'],
  },
]

const FAQ = [
  {
    q: 'What can I hire you for?',
    a: 'Full-stack web apps (Laravel or MERN), REST APIs and backends, AI features such as chatbots, RAG over your documents and OpenAI integrations, computer vision with YOLO, and n8n workflow automation.',
  },
  {
    q: 'Do you work with clients outside Pakistan?',
    a: 'Yes. I am based in Gujranwala, Pakistan (PKT, UTC+5) and work remotely with clients worldwide, communicating in English over email, chat and video calls.',
  },
  {
    q: 'How is a project priced?',
    a: 'After a short scoping conversation I send a quote based on the agreed features and milestones. For typical market ranges, see my guides on freelance developer rates in Pakistan and AI chatbot development cost.',
  },
  {
    q: 'Can you work on an existing codebase?',
    a: 'Yes. Existing Laravel, Node/React and Python projects are welcome: new features, bug fixes, performance work, API integrations or adding AI features to an app that is already live.',
  },
  {
    q: 'Do you work alone or with a team?',
    a: 'I lead a team of developers, UI/UX designers and QA engineers, so design, development and testing can run in parallel. I stay your main point of contact and technical lead.',
  },
  {
    q: 'How do I start?',
    a: 'Email a short brief with what you want built, your timeline and any links, or use the contact form. I reply with questions or a proposed scope.',
  },
]

export default async function HirePage() {
  const [profile, siteOps, projects] = await Promise.all([getLiveProfile(), getSiteOps(), getLiveProjects()])
  const siteUrl = getSiteUrl()
  const email = profile?.email || 'contact@umarshoaib.com'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(siteUrl, 'Hire', '/hire')) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            hireJsonLd(
              siteUrl,
              SERVICES.map((sv) => ({ name: sv.title, description: sv.body, id: sv.id })),
              FAQ.map((f) => ({ question: f.q, answer: f.a }))
            )
          ),
        }}
      />
      <Navbar name={profile?.name} timezone={profile?.timezone} ianaTimezone={profile?.ianaTimezone} />

      <main id="main-content" style={{ maxWidth: '960px', margin: '0 auto', padding: '140px 40px 80px' }}>
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Hire me' }]} />
        <p
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '12px',
            letterSpacing: '0.12em',
            color: 'var(--accent)',
            marginBottom: '20px',
          }}
        >
          HIRE · FREELANCE · REMOTE WORLDWIDE
        </p>

        <h1
          style={{
            margin: '0 0 24px',
            fontFamily: 'var(--font-display), sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(32px, 8.6vw, 72px)',
            lineHeight: 0.95,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
          }}
        >
          Hire a Full-Stack &amp; AI Developer
          <span style={{ color: 'var(--accent)' }}>.</span>
        </h1>

        <p style={{ fontSize: '18px', lineHeight: 1.7, color: 'var(--ink-80)', maxWidth: '680px', marginBottom: '16px' }}>
          I&apos;m <strong>Umar Shoaib</strong>, a freelance <strong>full-stack developer</strong> and{' '}
          <strong>AI engineer</strong> based in Pakistan and working remotely with clients worldwide. You can
          hire me to build web apps, REST APIs and AI features with Laravel, MERN, Python and OpenAI, from the
          first scope to a deployed, documented product.
        </p>
        <p style={{ fontSize: '16px', lineHeight: 1.7, color: 'var(--ink-72)', maxWidth: '680px', marginBottom: '40px' }}>
          Good fit if you are a founder who needs an MVP, an agency that needs a reliable backend or AI
          developer, or a team adding chatbots, automation or computer vision to an existing product.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginBottom: '64px' }}>
          <a
            href={`mailto:${email}?subject=${encodeURIComponent('Hire inquiry — project brief')}`}
            style={{
              background: 'var(--accent)',
              color: 'var(--accent-ink)',
              padding: '14px 22px',
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '13px',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            EMAIL TO HIRE ↗
          </a>
          <Link
            href="/#contact"
            style={{
              border: '1px solid var(--line-30)',
              color: 'var(--ink)',
              padding: '14px 22px',
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '13px',
              textDecoration: 'none',
            }}
          >
            LEAVE A MESSAGE
          </Link>
          {siteOps.bookingUrl ? (
            <a
              href={siteOps.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                border: '1px solid var(--line-30)',
                color: 'var(--ink)',
                padding: '14px 22px',
                fontFamily: 'var(--font-mono), monospace',
                fontSize: '13px',
                textDecoration: 'none',
              }}
            >
              BOOK A CALL ↗
            </a>
          ) : null}
          {siteOps.cvUrl ? (
            <a
              href={siteOps.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                border: '1px solid var(--line-30)',
                color: 'var(--ink)',
                padding: '14px 22px',
                fontFamily: 'var(--font-mono), monospace',
                fontSize: '13px',
                textDecoration: 'none',
              }}
            >
              DOWNLOAD CV ↗
            </a>
          ) : null}
          <Link
            href="/work"
            style={{
              border: '1px solid var(--line-30)',
              color: 'var(--ink)',
              padding: '14px 22px',
              fontFamily: 'var(--font-mono), monospace',
              fontSize: '13px',
              textDecoration: 'none',
            }}
          >
            SEE WORK
          </Link>
        </div>

        <section className="hire-quiz-wrap" aria-labelledby="quiz">
          <h2 id="quiz">Not sure where to start?</h2>
          <p>Three quick questions, and I&apos;ll point you to the right package with your contact form filled in.</p>
          <HireQuiz />
        </section>

        <div style={{ borderTop: '1px solid var(--line)' }}>
          {SERVICES.map((s) => (
            <article
              key={s.title}
              id={s.id}
              style={{
                padding: '32px 0',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <h2
                style={{
                  margin: '0 0 12px',
                  fontFamily: 'var(--font-display), sans-serif',
                  fontWeight: 800,
                  fontSize: 'clamp(22px, 3vw, 30px)',
                  textTransform: 'uppercase',
                  letterSpacing: '-0.01em',
                }}
              >
                {s.title}
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: '16px', lineHeight: 1.7, color: 'var(--ink-80)', maxWidth: '680px' }}>
                {s.body}
              </p>
              <ul style={{ margin: '0 0 14px', paddingLeft: '20px', color: 'var(--ink-72)', lineHeight: 1.8, fontSize: '15px' }}>
                {s.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-60)', lineHeight: 1.8 }}>
                <Link href={s.service.href} style={{ color: 'var(--ink)', fontWeight: 600 }}>
                  {s.service.label} →
                </Link>
                <br />
                Read more:{' '}
                {s.links.map((l, i) => (
                  <span key={l.href}>
                    {i > 0 ? ' · ' : ''}
                    <Link href={l.href} style={{ color: 'var(--accent)' }}>
                      {l.label}
                    </Link>
                  </span>
                ))}
              </p>
            </article>
          ))}
        </div>

        <section style={{ marginTop: '56px' }}>
          <h2
            style={{
              margin: '0 0 16px',
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: '28px',
              textTransform: 'uppercase',
            }}
          >
            Why clients hire me
          </h2>
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--ink-80)', lineHeight: 1.8, fontSize: '16px' }}>
            <li>A complete team — developers, UI/UX designers and QA engineers, led by me</li>
            <li>Production focus — APIs and AI that hold up after launch</li>
            <li>Clear async communication for UK, US, UAE, and remote teams</li>
            <li>Stack depth: Laravel, Node, React/MERN, Python, OpenAI, YOLO</li>
            <li>Based in Gujranwala, Pakistan · available for freelance worldwide</li>
          </ul>
        </section>

        <section style={{ marginTop: '56px' }} aria-labelledby="process">
          <h2 id="process" style={{
              margin: '0 0 16px',
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: '28px',
              textTransform: 'uppercase',
            }}>
            How a project works
          </h2>
          <ol style={{ margin: 0, paddingLeft: '20px', color: 'var(--ink-80)', lineHeight: 1.7, fontSize: '16px', display: 'grid', gap: '10px' }}>
            {PROCESS.map((p) => (
              <li key={p.step}>
                <strong>{p.step}.</strong> {p.body}
              </li>
            ))}
          </ol>
        </section>

        <section style={{ marginTop: '56px' }} aria-labelledby="stack">
          <h2 id="stack" style={{
              margin: '0 0 16px',
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: '28px',
              textTransform: 'uppercase',
            }}>
            Tech stack
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {STACK.map((t) => (
              <li
                key={t}
                style={{
                  border: '1px solid var(--line-30)',
                  padding: '6px 12px',
                  fontFamily: 'var(--font-mono), monospace',
                  fontSize: '12px',
                  color: 'var(--ink-80)',
                }}
              >
                {t}
              </li>
            ))}
          </ul>
        </section>

        {projects && projects.length > 0 && (
          <section style={{ marginTop: '56px' }} aria-labelledby="work">
            <h2 id="work" style={{
              margin: '0 0 16px',
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: '28px',
              textTransform: 'uppercase',
            }}>
              Selected work
            </h2>
            <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--ink-80)', lineHeight: 1.8, fontSize: '16px' }}>
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/project/${p.slug}`} style={{ color: 'var(--ink)', fontWeight: 600 }}>
                    {p.title}
                  </Link>
                  {p.category ? <span style={{ color: 'var(--ink-60)' }}> — {p.category}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section style={{ marginTop: '56px' }} aria-labelledby="packages">
          <h2 id="packages" style={{
              margin: '0 0 16px',
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: '28px',
              textTransform: 'uppercase',
            }}>
            Ways to work together
          </h2>
          <div className="hire-packages">
            {PACKAGES.map((p, i) => (
              <article key={p.name} className={`hire-package${p.featured ? ' is-featured' : ''}`} data-tilt data-reveal data-reveal-delay={i * 90}>
                {p.featured ? <span className="hire-package-tag">MOST POPULAR</span> : null}
                <h3>{p.name}</h3>
                <p className="hire-package-price">{p.price || 'Fixed quote after a scoping call'}</p>
                <p className="hire-package-fit">{p.fit}</p>
                <ul>
                  {p.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link
                  href={contactHref({ subject: `${p.name} package` })}
                  className={`case-link${p.featured ? ' is-primary' : ''}`}
                  data-track="hire_cta"
                  data-track-source={`package-${p.name.toLowerCase()}`}
                >
                  START A {p.name.toUpperCase()} PROJECT →
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section style={{ marginTop: '56px' }} aria-labelledby="faq">
          <h2 id="faq" style={{
              margin: '0 0 16px',
              fontFamily: 'var(--font-display), sans-serif',
              fontWeight: 800,
              fontSize: '28px',
              textTransform: 'uppercase',
            }}>
            Frequently asked questions
          </h2>
          {FAQ.map((f, i) => (
            <details key={f.q} className="faq-item" open={i === 0}>
              <summary>
                <h3>{f.q}</h3>
                <span className="faq-icon" aria-hidden="true" />
              </summary>
              <div className="faq-body">
                <p>{f.a}</p>
              </div>
            </details>
          ))}
          <p style={{ marginTop: '20px', fontSize: '15px', color: 'var(--ink-60)' }}>
            Pricing guides:{' '}
            <Link href="/blog/freelance-developer-rates-pakistan" style={{ color: 'var(--accent)' }}>
              freelance developer rates in Pakistan
            </Link>{' '}
            ·{' '}
            <Link href="/blog/how-much-does-ai-chatbot-development-cost" style={{ color: 'var(--accent)' }}>
              AI chatbot development cost
            </Link>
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
