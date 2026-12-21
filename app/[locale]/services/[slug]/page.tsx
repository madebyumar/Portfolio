import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { Footer } from '@/components/portfolio/shared/Footer'
import { LanguageLinks } from '@/components/portfolio/shared/LanguageLinks'
import { getLiveProfile } from '@/lib/data/portfolio'
import { getSiteOps } from '@/lib/site-ops'
import { getSiteUrl } from '@/lib/env'
import { jsonLdString, serviceJsonLd } from '@/lib/seo/jsonld'
import { SERVICES } from '@/lib/services'
import {
  LOCALES,
  UI,
  fill,
  getLocalizedService,
  isLocale,
  localizedServices,
  serviceLanguages,
  servicePath,
} from '@/lib/i18n'

export const revalidate = 300
export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SERVICES.map((s) => ({ locale, slug: s.slug })))
}

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const s = getLocalizedService(locale, slug)
  if (!s) return {}
  const path = servicePath(locale, slug)
  const image = `/services/${slug}/opengraph-image`
  return {
    title: { absolute: s.metaTitle },
    description: s.metaDescription,
    keywords: s.keywords,
    alternates: { canonical: path, languages: serviceLanguages(slug) },
    openGraph: {
      type: 'website',
      locale: UI[locale].ogLocale,
      title: `${s.h1} — Umar Shoaib`,
      description: s.metaDescription,
      url: path,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: `${s.h1} — Umar Shoaib`, description: s.metaDescription, images: [image] },
  }
}

const mono = 'var(--font-mono), monospace'
const display = 'var(--font-display), sans-serif'
const section = { marginTop: '64px' }
const body = { fontSize: '16px', lineHeight: 1.8, color: 'var(--ink-80)' }
const btn = {
  border: '1px solid var(--line-30)',
  color: 'var(--ink)',
  padding: '14px 22px',
  fontFamily: mono,
  fontSize: '13px',
  textDecoration: 'none',
}

export default async function LocalizedServicePage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const s = getLocalizedService(locale, slug)
  if (!s) notFound()
  const ui = UI[locale]
  const rtl = ui.dir === 'rtl'

  const [profile, siteOps] = await Promise.all([getLiveProfile(), getSiteOps()])
  const siteUrl = getSiteUrl()
  const email = profile?.email || 'contact@umarshoaib.com'
  const others = localizedServices(locale).filter((o) => o.slug !== s.slug)
  const mailto = `mailto:${email}?subject=${encodeURIComponent(`${s.name} — project brief`)}`

  // Arabic script breaks with negative letter-spacing and has no capitals.
  const h2Style = {
    margin: '0 0 18px',
    fontFamily: rtl ? 'inherit' : display,
    fontWeight: 800,
    fontSize: 'clamp(24px, 3.2vw, 32px)',
    textTransform: rtl ? ('none' as const) : ('uppercase' as const),
    letterSpacing: rtl ? 0 : '-0.01em',
    lineHeight: 1.3,
  }
  const listPad = rtl ? { paddingRight: '20px', paddingLeft: 0 } : { paddingLeft: '20px' }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            serviceJsonLd(siteUrl, s, {
              prefix: `/${locale}`,
              lang: locale,
              home: ui.home,
              services: ui.services,
              catalog: ui.servicesCatalog,
              hubName: ui.hubTitle,
            }),
          ),
        }}
      />
      <Navbar name={profile?.name} timezone={profile?.timezone} ianaTimezone={profile?.ianaTimezone} />

      <main
        id="main-content"
        lang={locale}
        dir={ui.dir}
        style={{ maxWidth: '960px', margin: '0 auto', padding: '140px 40px 80px' }}
      >
        <LanguageLinks current={locale} slug={s.slug} />

        <nav aria-label="Breadcrumb" style={{ fontFamily: mono, fontSize: '12px', color: 'var(--ink-60)', marginBottom: '28px' }}>
          <Link href="/" style={{ color: 'var(--ink-60)' }}>{ui.home}</Link>
          <span aria-hidden="true"> / </span>
          <Link href={servicePath(locale)} style={{ color: 'var(--ink-60)' }}>{ui.services}</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" style={{ color: 'var(--ink)' }}>{s.name}</span>
        </nav>

        <p style={{ fontFamily: mono, fontSize: '12px', letterSpacing: rtl ? 0 : '0.12em', color: 'var(--accent)', marginBottom: '20px' }}>
          {s.stack.slice(0, 5).join(' · ')}
        </p>

        <h1
          style={{
            margin: '0 0 28px',
            fontFamily: rtl ? 'inherit' : display,
            fontWeight: 800,
            fontSize: rtl ? 'clamp(34px, 5.5vw, 56px)' : 'clamp(36px, 6vw, 62px)',
            lineHeight: rtl ? 1.25 : 1.02,
            letterSpacing: rtl ? 0 : '-0.02em',
            textTransform: rtl ? 'none' : 'uppercase',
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
              maxWidth: '720px',
              margin: '0 0 16px',
            }}
          >
            {p}
          </p>
        ))}
        <p style={{ fontSize: '14px', color: 'var(--ink-60)', margin: '0 0 0' }}>{ui.languageNote}</p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', margin: '32px 0 0' }}>
          <a href={mailto} style={{ ...btn, background: 'var(--accent)', color: 'var(--accent-ink)', border: 'none', fontWeight: 600 }}>
            {ui.getQuote}
          </a>
          {siteOps.bookingUrl ? (
            <a href={siteOps.bookingUrl} target="_blank" rel="noopener noreferrer" style={btn}>
              {ui.bookCall}
            </a>
          ) : null}
          <Link href="/#contact" style={btn}>{ui.leaveMessage}</Link>
        </div>

        <section style={section} aria-labelledby="included">
          <h2 id="included" style={h2Style}>{fill(ui.included, s.name)}</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              borderTop: '1px solid var(--line)',
              borderInlineStart: '1px solid var(--line)',
            }}
          >
            {s.includes.map((inc) => (
              <div key={inc.title} style={{ padding: '24px 22px', borderInlineEnd: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
                <h3 style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: 700 }}>{inc.title}</h3>
                <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.75, color: 'var(--ink-72)' }}>{inc.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={section} aria-labelledby="who">
          <h2 id="who" style={h2Style}>{ui.whoFor}</h2>
          <ul style={{ ...body, margin: 0, ...listPad, display: 'grid', gap: '6px' }}>
            {s.whoFor.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </section>

        <section style={section} aria-labelledby="process">
          <h2 id="process" style={h2Style}>{ui.process}</h2>
          <ol style={{ ...body, margin: 0, ...listPad, display: 'grid', gap: '10px' }}>
            {ui.processSteps.map((p) => (
              <li key={p.step}><strong>{p.step}:</strong> {p.body}</li>
            ))}
          </ol>
        </section>

        <section style={section} aria-labelledby="stack">
          <h2 id="stack" style={h2Style}>{ui.stack}</h2>
          <ul dir="ltr" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: rtl ? 'flex-end' : 'flex-start' }}>
            {s.stack.map((t) => (
              <li key={t} style={{ border: '1px solid var(--line-30)', padding: '6px 12px', fontFamily: mono, fontSize: '12px', color: 'var(--ink-80)' }}>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section style={section} aria-labelledby="why">
          <h2 id="why" style={h2Style}>{ui.why}</h2>
          <ul style={{ ...body, margin: 0, ...listPad, display: 'grid', gap: '6px' }}>
            {ui.whyList.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </section>

        <section style={section} aria-labelledby="hire-models">
          <h2 id="hire-models" style={h2Style}>{fill(ui.hireModels, s.name)}</h2>
          <p style={{ ...body, margin: '0 0 14px' }}>{ui.hireModelsIntro}</p>
          <ul style={{ ...body, margin: 0, ...listPad, display: 'grid', gap: '6px' }}>
            {ui.hireModelsList.map((m) => (
              <li key={m.title}><strong>{m.title}:</strong> {m.body}</li>
            ))}
          </ul>
        </section>

        <section style={section} aria-labelledby="faq">
          <h2 id="faq" style={h2Style}>{fill(ui.faq, s.name)}</h2>
          {s.faq.map((f) => (
            <div key={f.q} style={{ padding: '18px 0', borderBottom: '1px solid var(--line)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700 }}>{f.q}</h3>
              <p style={{ margin: 0, ...body }}>{f.a}</p>
            </div>
          ))}
        </section>

        <section style={{ ...section, padding: '36px 32px', border: '1px solid var(--line-30)' }} aria-labelledby="cta">
          <h2 id="cta" style={{ ...h2Style, margin: '0 0 12px' }}>{fill(ui.cta, s.name)}</h2>
          <p style={{ ...body, margin: '0 0 22px', maxWidth: '640px' }}>{ui.ctaBody}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
            <a href={mailto} style={{ ...btn, background: 'var(--accent)', color: 'var(--accent-ink)', border: 'none', fontWeight: 600 }}>
              {ui.emailBrief}
            </a>
            <Link href="/hire" style={btn}>{ui.howHiringWorks}</Link>
            <Link href={servicePath('en', s.slug)} hrefLang="en" lang="en" style={btn}>{ui.englishVersion}</Link>
          </div>
        </section>

        <nav style={section} aria-labelledby="more">
          <h2 id="more" style={{ ...h2Style, fontSize: '20px' }}>{ui.otherServices}</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={servicePath(locale, o.slug)} style={{ ...btn, display: 'inline-block', padding: '10px 16px', fontSize: '12px' }}>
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
