import Link from 'next/link'
import { LOCALES, UI, servicePath, type Locale } from '@/lib/i18n'

/** Row of links to the same service page in every language (crawlable, server-rendered). */
export function LanguageLinks({ current, slug }: { current: Locale | 'en'; slug?: string }) {
  const items: { code: Locale | 'en'; label: string }[] = [
    { code: 'en', label: 'English' },
    ...LOCALES.map((l) => ({ code: l, label: UI[l].label })),
  ]
  return (
    <nav
      aria-label="Language"
      dir="ltr"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px 14px',
        fontFamily: 'var(--font-mono), monospace',
        fontSize: '12px',
        marginBottom: '20px',
      }}
    >
      {items.map((it) =>
        it.code === current ? (
          <span key={it.code} aria-current="true" lang={it.code} style={{ color: 'var(--ink)' }}>
            {it.label}
          </span>
        ) : (
          <Link
            key={it.code}
            href={servicePath(it.code, slug)}
            hrefLang={it.code}
            lang={it.code}
            style={{ color: 'var(--ink-60)' }}
          >
            {it.label}
          </Link>
        ),
      )}
    </nav>
  )
}
