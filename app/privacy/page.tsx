import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy policy for umarshoaib.com: what analytics, contact-form and chat data is collected with your consent, how it is used, and how to contact me.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '80px 20px', color: 'var(--fg, #f5f5f0)', fontFamily: 'Archivo, system-ui, sans-serif' }}>
      <p style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, opacity: 0.55 }}>
        <Link href="/">← Back home</Link>
      </p>
      <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 40, margin: '12px 0 20px' }}>Privacy Policy</h1>
      <div style={{ lineHeight: 1.7, opacity: 0.85, display: 'grid', gap: 14, fontSize: 15 }}>
        <p>This site is a personal portfolio operated by Umar Shoaib.</p>
        <p>
          <strong>Analytics.</strong> With your consent, we collect privacy-friendly visit data such as page path,
          approximate city/region/country, device/browser, referrer, and optional campaign parameters. We do not sell
          this data or use it for advertising.
        </p>
        <p>
          <strong>Contact.</strong> If you submit the contact form, we store your name, email, and message to respond
          to your inquiry.
        </p>
        <p>
          <strong>Chat.</strong> Chat messages may be stored to improve responses and review conversations.
        </p>
        <p>
          <strong>Cookies.</strong> A consent preference is stored in your browser. You can decline analytics and still
          use the site.
        </p>
        <p>
          Questions: <a href="mailto:contact@umarshoaib.com">contact@umarshoaib.com</a>
        </p>
      </div>
    </main>
  )
}
