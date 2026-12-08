import Link from 'next/link'

/** Crawlable hire-intent copy with contextual internal links: visible, natural, not keyword lists. */
export function SeoHireStrip() {
  return (
    <section
      id="hire-seo"
      aria-label="Hire Umar Shoaib"
      style={{
        padding: '72px 40px 0',
        boxSizing: 'border-box',
        maxWidth: '1100px',
        margin: '0 auto',
      }}
    >
      <h2
        style={{
          margin: '0 0 18px',
          fontFamily: 'var(--font-display), sans-serif',
          fontWeight: 800,
          fontSize: 'clamp(28px, 4vw, 44px)',
          letterSpacing: '-0.02em',
          textTransform: 'uppercase',
        }}
      >
        Hire a full-stack &amp; AI software engineer
      </h2>
      <p
        style={{
          margin: '0 0 16px',
          fontSize: '16px',
          lineHeight: 1.75,
          color: 'var(--ink-80)',
          maxWidth: '720px',
        }}
      >
        Looking to <strong>hire a developer</strong> for web development, app backends, or AI features?
        I&apos;m <strong>Umar Shoaib</strong> — a freelance <strong>full stack developer</strong> and{' '}
        <strong>AI engineer</strong> available for remote projects worldwide. Stacks I ship with:
        Laravel, MERN, Python, OpenAI, and computer vision.
      </p>
      <p
        style={{
          margin: '0 0 28px',
          fontSize: '15px',
          lineHeight: 1.7,
          color: 'var(--ink-72)',
          maxWidth: '720px',
        }}
      >
        With my team of developers, designers and QA engineers I offer{' '}
        <Link href="/services/full-stack-development">full-stack development</Link>,{' '}
        <Link href="/services/frontend-development">frontend</Link> and{' '}
        <Link href="/services/backend-development">backend development</Link>,{' '}
        <Link href="/services/ui-ux-design">UI/UX design</Link>,{' '}
        <Link href="/services/software-testing-qa">software testing</Link>,{' '}
        <Link href="/services/web-development">web development</Link>,{' '}
        <Link href="/services/app-development">app development</Link>,{' '}
        <Link href="/services/ai-chatbot-development">AI chatbot development</Link>,{' '}
        <Link href="/services/ai-automation">AI automation</Link>,{' '}
        <Link href="/services/laravel-development">Laravel development</Link>,{' '}
        <Link href="/services/mern-stack-development">MERN stack development</Link> and{' '}
        <Link href="/services/computer-vision-development">computer vision</Link>. Hiring for the first
        time? Read <Link href="/blog/how-to-hire-an-ai-engineer">how to hire an AI engineer</Link>.
      </p>
      <Link
        href="/services"
        style={{
          display: 'inline-block',
          background: 'var(--accent)',
          color: 'var(--accent-ink)',
          padding: '12px 22px',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '13px',
          letterSpacing: '0.06em',
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        VIEW ALL SERVICES ↗
      </Link>
    </section>
  )
}
