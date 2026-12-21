import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { Footer } from '@/components/portfolio/shared/Footer'
import { LanguageLinks } from '@/components/portfolio/shared/LanguageLinks'
import { getLiveProfile } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'
import { jsonLdString, servicesIndexJsonLd } from '@/lib/seo/jsonld'
import { LOCALES, UI, isLocale, localizedServices, serviceLanguages, servicePath } from '@/lib/i18n'

export const revalidate = 300
export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const ui = UI[locale]
  const path = servicePath(locale)
  return {
    title: { absolute: ui.hubMetaTitle },
    description: ui.hubMetaDescription,
    alternates: { canonical: path, languages: serviceLanguages() },
    openGraph: {
      type: 'website',
      locale: ui.ogLocale,
      title: `${ui.hubTitle} — Umar Shoaib`,
      description: ui.hubMetaDescription,
      url: path,
      images: ['/services/opengraph-image'],
    },
    twitter: { card: 'summary_large_image', title: `${ui.hubTitle} — Umar Shoaib`, description: ui.hubMetaDescription, images: ['/services/opengraph-image'] },
  }
}

const mono = 'var(--font-mono), monospace'
const display = 'var(--font-display), sans-serif'

export default async function LocalizedServicesHub({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const ui = UI[locale]
  const rtl = ui.dir === 'rtl'
  const services = localizedServices(locale)
  const profile = await getLiveProfile()
  const siteUrl = getSiteUrl()
  const faq = ui.hubFaqItems.map((f) => ({ question: f.q, answer: f.a }))

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            servicesIndexJsonLd(siteUrl, services, faq, {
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

      <main id="main-content" lang={locale} dir={ui.dir} style={{ maxWidth: '1040px', margin: '0 auto', padding: '140px 40px 80px' }}>
        <LanguageLinks current={locale} />

        <nav aria-label="Breadcrumb" style={{ fontFamily: mono, fontSize: '12px', color: 'var(--ink-60)', marginBottom: '28px' }}>
          <Link href="/" style={{ color: 'var(--ink-60)' }}>{ui.home}</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page" style={{ color: 'var(--ink)' }}>{ui.services}</span>
        </nav>

        <p style={{ fontFamily: mono, fontSize: '12px', letterSpacing: rtl ? 0 : '0.12em', color: 'var(--accent)', marginBottom: '20px' }}>
          {ui.hubEyebrow}
        </p>
        <h1
          style={{
            margin: '0 0 28px',
            fontFamily: rtl ? 'inherit' : display,
            fontWeight: 800,
            fontSize: rtl ? 'clamp(34px, 5.5vw, 60px)' : 'clamp(36px, 6vw, 66px)',
            lineHeight: rtl ? 1.25 : 1.02,
            letterSpacing: rtl ? 0 : '-0.02em',
            textTransform: rtl ? 'none' : 'uppercase',
          }}
        >
          {ui.hubTitle}<span style={{ color: 'var(--accent)' }}>.</span>
        </h1>
        <p style={{ fontSize: '18px', lineHeight: 1.8, color: 'var(--ink-80)', maxWidth: '740px', margin: '0 0 16px' }}>{ui.hubIntro}</p>
        <p style={{ fontSize: '16px', lineHeight: 1.8, color: 'var(--ink-72)', maxWidth: '740px', margin: '0 0 12px' }}>{ui.hubIntro2}</p>
        <p style={{ fontSize: '14px', color: 'var(--ink-60)', margin: '0 0 48px' }}>{ui.languageNote}</p>

        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            borderTop: '1px solid var(--line)',
            borderInlineStart: '1px solid var(--line)',
          }}
        >
          {services.map((s, i) => (
            <li key={s.slug} style={{ borderInlineEnd: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
              <Link
                href={servicePath(locale, s.slug)}
                data-hover-bg
                style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '30px 26px 32px', color: 'var(--ink)', textDecoration: 'none', boxSizing: 'border-box' }}
              >
                <span style={{ fontFamily: mono, fontSize: '12px', opacity: 0.55, marginBottom: '22px' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2
                  style={{
                    margin: '0 0 12px',
                    fontFamily: rtl ? 'inherit' : display,
                    fontWeight: 800,
                    fontSize: '22px',
                    textTransform: rtl ? 'none' : 'uppercase',
                    letterSpacing: rtl ? 0 : '-0.01em',
                  }}
                >
                  {s.name}
                </h2>
                <p style={{ margin: '0 0 18px', fontSize: '15px', lineHeight: 1.75, color: 'var(--ink-72)', flex: 1 }}>{s.summary}</p>
                <span style={{ fontFamily: mono, fontSize: '12px', color: 'var(--accent)' }}>{ui.viewService}</span>
              </Link>
            </li>
          ))}
        </ul>

        <section style={{ marginTop: '64px', maxWidth: '820px' }} aria-labelledby="faq">
          <h2
            id="faq"
            style={{
              margin: '0 0 16px',
              fontFamily: rtl ? 'inherit' : display,
              fontWeight: 800,
              fontSize: '28px',
              textTransform: rtl ? 'none' : 'uppercase',
            }}
          >
            {ui.hubFaq}
          </h2>
          {ui.hubFaqItems.map((f) => (
            <div key={f.q} style={{ padding: '18px 0', borderBottom: '1px solid var(--line)' }}>
              <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700 }}>{f.q}</h3>
              <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.75, color: 'var(--ink-80)' }}>{f.a}</p>
            </div>
          ))}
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
