import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms',
  description:
    'Terms of use for umarshoaib.com, the portfolio of Umar Shoaib: how site content, the contact form and chat may be used, and how project work is agreed.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '80px 20px', color: 'var(--fg, #f5f5f0)', fontFamily: 'Archivo, system-ui, sans-serif' }}>
      <p style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, opacity: 0.55 }}>
        <Link href="/">← Back home</Link>
      </p>
      <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 40, margin: '12px 0 20px' }}>Terms</h1>
      <div style={{ lineHeight: 1.7, opacity: 0.85, display: 'grid', gap: 14, fontSize: 15 }}>
        <p>This website presents personal portfolio information and contact options.</p>
        <p>Content is provided as-is for informational purposes. Project details may be simplified for presentation.</p>
        <p>Do not misuse the contact form, chat, or APIs (spam, scraping, abuse).</p>
        <p>
          For project work, a separate agreement will define scope, fees, and deliverables.
        </p>
        <p>
          Contact: <a href="mailto:contact@umarshoaib.com">contact@umarshoaib.com</a>
        </p>
      </div>
    </main>
  )
}
