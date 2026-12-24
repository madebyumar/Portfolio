import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Archivo, IBM_Plex_Mono, Syne } from 'next/font/google'
import './globals.css'
import { PortfolioScripts } from '@/components/portfolio/effects/PortfolioScripts'
import { AnimationProvider } from '@/components/portfolio/effects/AnimationProvider'
import { VisitTracker } from '@/components/portfolio/effects/VisitTracker'
import { ConsentBanner } from '@/components/portfolio/effects/ConsentBanner'
import { HeatmapTracker } from '@/components/portfolio/effects/HeatmapTracker'
import { AnalyticsScripts } from '@/components/portfolio/effects/AnalyticsScripts'
import { MaintenanceWrapper } from '@/components/portfolio/effects/MaintenanceWrapper'
import { ChatWidgetLazy } from '@/components/portfolio/chat/ChatWidgetLazy'
import { getSiteUrl } from '@/lib/env'
import { getSiteOps } from '@/lib/site-ops'
import { SEO_DESCRIPTION, SEO_KEYWORDS, SEO_TITLE } from '@/lib/seo/keywords'
import { SERVICE_LINKS } from '@/lib/service-links'
import { getLiveThemePaletteId } from '@/lib/data/portfolio'
import { buildPaletteCSS, getPalette } from '@/lib/theme/palettes'

export const revalidate = 60

const syne = Syne({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-display',
  display: 'swap',
})

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
  // Mono is only used for small labels; skip the preload so headline/body fonts load first.
  preload: false,
})

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SEO_TITLE,
    template: '%s — Umar Shoaib',
  },
  description: SEO_DESCRIPTION,
  keywords: [...SEO_KEYWORDS],
  authors: [{ name: 'Umar Shoaib', url: siteUrl }],
  creator: 'Umar Shoaib',
  publisher: 'Umar Shoaib',
  category: 'technology',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
    type: 'website',
    url: siteUrl,
    siteName: 'Umar Shoaib',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_TITLE,
    description: SEO_DESCRIPTION,
  },
  // No site-wide canonical: each page sets its own, otherwise subpages would all
  // declare the homepage as canonical.
  alternates: {
    types: { 'application/rss+xml': [{ url: '/rss.xml', title: 'Umar Shoaib — Blog' }] },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e0e0c',
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: 'Umar Shoaib',
      description: SEO_DESCRIPTION,
      publisher: { '@id': `${siteUrl}/#person` },
      inLanguage: 'en',
    },
    {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      name: 'Umar Shoaib',
      url: siteUrl,
      image: `${siteUrl}/uploads/portrait.jpeg`,
      jobTitle: 'Software Engineer · Full-Stack & AI',
      description: SEO_DESCRIPTION,
      email: 'mailto:contact@umarshoaib.com',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Gujranwala',
        addressCountry: 'PK',
      },
      sameAs: [
        'https://github.com/madebyumar',
        'https://www.linkedin.com/in/umar-shoaib20',
      ],
      knowsAbout: [
        'Full-stack development',
        'Web development',
        'App development',
        'Laravel',
        'MERN stack',
        'Python',
        'OpenAI',
        'Computer vision',
        'API development',
        'AI engineering',
      ],
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${siteUrl}/#service`,
      name: 'Umar Shoaib — Freelance Software Engineering',
      url: `${siteUrl}/hire`,
      image: `${siteUrl}/uploads/portrait.jpeg`,
      description:
        'Full-stack and AI software development led by Umar Shoaib with a team of developers, UI/UX designers and QA engineers: web and app development, frontend, backend, testing, AI chatbots and automation.',
      provider: { '@id': `${siteUrl}/#person` },
      areaServed: ['Worldwide', 'Pakistan', 'United Kingdom', 'United States', 'UAE'],
      serviceType: [
        'Hire full stack developer',
        'Hire AI engineer',
        'Hire Laravel developer',
        'Hire web developer',
        'Hire app developer',
        'Full stack development services',
        'Frontend development services',
        'Backend development services',
        'UI/UX design services',
        'Software testing and QA services',
        'Freelance software engineer',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Software development services',
        url: `${siteUrl}/services`,
        itemListElement: SERVICE_LINKS.map((sv) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            '@id': `${siteUrl}/services/${sv.slug}#service`,
            name: sv.name,
            url: `${siteUrl}/services/${sv.slug}`,
          },
        })),
      },
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: `${siteUrl}/hire`,
        availableLanguage: ['English'],
      },
    },
  ],
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [paletteId, siteOps] = await Promise.all([getLiveThemePaletteId(), getSiteOps()])
  const palette = getPalette(paletteId)
  const paletteCss = buildPaletteCSS(palette)

  return (
    <html
      lang="en"
      data-palette={palette.id}
      suppressHydrationWarning
      className={`${syne.variable} ${archivo.variable} ${plexMono.variable}`}
    >
      <body suppressHydrationWarning>
        <style
          id="umar-theme-engine-styles"
          dangerouslySetInnerHTML={{ __html: paletteCss }}
        />
        {/* Only needed to silence dev-mode hydration badges caused by browser extensions. */}
        {process.env.NODE_ENV === 'development' ? (
          <Script id="clean-extensions" src="/scripts/clean-extensions.js" strategy="beforeInteractive" />
        ) : null}
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <PortfolioScripts />
        <AnalyticsScripts
          gaMeasurementId={siteOps.gaMeasurementId}
          plausibleDomain={siteOps.plausibleDomain}
        />
        <VisitTracker />
        <HeatmapTracker />
        <ConsentBanner />
        <MaintenanceWrapper enabled={siteOps.maintenanceMode}>
          <AnimationProvider bookingUrl={siteOps.bookingUrl}>{children}</AnimationProvider>
          <ChatWidgetLazy />
        </MaintenanceWrapper>
      </body>
    </html>
  )
}
