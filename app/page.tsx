import type { Metadata } from 'next'
import {
  getLiveProjects,
  getLiveBlogs,
  getLiveProfile,
  getLiveSkills,
  getLiveExperiences,
  getLiveTestimonials,
  getLiveServices,
  blogCards,
} from '@/lib/data/portfolio'
import { getSiteOps, parseClients } from '@/lib/site-ops'
import { ClientsRow } from '@/components/portfolio/sections/ClientsRow'
import { ProcessSection } from '@/components/portfolio/sections/ProcessSection'
import { Navbar } from '@/components/portfolio/shared/Navbar'
import { Hero } from '@/components/portfolio/sections/Hero'
import { StatsStrip } from '@/components/portfolio/sections/StatsStrip'
import { AboutStrip } from '@/components/portfolio/sections/AboutStrip'
import { ServicesSection } from '@/components/portfolio/sections/ServicesSection'
import { SelectedWork } from '@/components/portfolio/sections/SelectedWork'
import { CapabilitiesSection } from '@/components/portfolio/sections/CapabilitiesSection'
import { ExperienceSection } from '@/components/portfolio/sections/ExperienceSection'
import { TestimonialsSection } from '@/components/portfolio/sections/TestimonialsSection'
import { WritingSection } from '@/components/portfolio/sections/WritingSection'
import { ContactSection } from '@/components/portfolio/sections/ContactSection'
import { SeoHireStrip } from '@/components/portfolio/sections/SeoHireStrip'
import { Footer } from '@/components/portfolio/shared/Footer'
import { SEO_DESCRIPTION, SEO_KEYWORDS, SEO_TITLE } from '@/lib/seo/keywords'
import { getSiteUrl } from '@/lib/env'
import { jsonLdString, profilePageJsonLd, reviewsJsonLd } from '@/lib/seo/jsonld'

export const revalidate = 60

export const metadata: Metadata = {
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  keywords: [...SEO_KEYWORDS],
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': [{ url: '/rss.xml', title: 'Umar Shoaib — Blog' }] },
  },
}

export default async function HomePage() {
  const [
    liveProjects,
    liveBlogs,
    liveProfile,
    liveSkills,
    liveExperiences,
    liveTestimonials,
    liveServices,
    siteOps,
  ] = await Promise.all([
    getLiveProjects(),
    getLiveBlogs(),
    getLiveProfile(),
    getLiveSkills(),
    getLiveExperiences(),
    getLiveTestimonials(),
    getLiveServices(),
    getSiteOps(),
  ])
  const reviewLd = reviewsJsonLd(getSiteUrl(), liveTestimonials)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(profilePageJsonLd(getSiteUrl())) }}
      />
      {reviewLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(reviewLd) }} />
      )}
      <Navbar name={liveProfile?.name} timezone={liveProfile?.timezone} ianaTimezone={liveProfile?.ianaTimezone} />
      <main id="main-content">
        <Hero
          name={liveProfile?.name}
          role={liveProfile?.role}
          status={liveProfile?.status}
          bio={liveProfile?.bio}
          email={liveProfile?.email}
          github={liveProfile?.github}
          linkedin={liveProfile?.linkedin}
          availability={siteOps.availability}
        />
        <ClientsRow clients={parseClients(siteOps.clients)} />
        <StatsStrip stats={liveProfile?.stats} />
        <AboutStrip
          headline={liveProfile?.headline}
          bio={liveProfile?.bio}
          timezone={liveProfile?.timezone}
          location={liveProfile?.location}
          status={liveProfile?.status}
        />
        <ServicesSection services={liveServices || undefined} />
        <SelectedWork projects={liveProjects || []} />
        <CapabilitiesSection skills={liveSkills || undefined} />
        <ExperienceSection experiences={liveExperiences || undefined} />
        <ProcessSection />
        <TestimonialsSection testimonials={liveTestimonials || undefined} />
        <WritingSection blogs={blogCards(liveBlogs)} />
        <SeoHireStrip />
        <ContactSection
          email={liveProfile?.email}
          whatsapp={liveProfile?.whatsapp}
          bookingUrl={siteOps.bookingUrl}
          cvUrl={siteOps.cvUrl}
        />
      </main>
      <Footer
        name={liveProfile?.name}
        bio={liveProfile?.bio}
        status={liveProfile?.status}
        email={liveProfile?.email}
        github={liveProfile?.github}
        linkedin={liveProfile?.linkedin}
        whatsapp={liveProfile?.whatsapp}
        location={liveProfile?.location}
        timezone={liveProfile?.timezone}
        ianaTimezone={liveProfile?.ianaTimezone}
      />
    </div>
  )
}
