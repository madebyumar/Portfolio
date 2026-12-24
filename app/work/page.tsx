import type { Metadata } from 'next'
import { getLiveProfile, getLiveProjects } from '@/lib/data/portfolio'
import { WorkPageClient } from '@/components/portfolio/pages/WorkPageClient'
import { breadcrumbJsonLd, jsonLdString } from '@/lib/seo/jsonld'
import { getSiteUrl } from '@/lib/env'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Work & Case Studies',
  description:
    'Case studies of production web apps, AI systems and automation: the problem, the solution and the results.',
  alternates: { canonical: '/work' },
  openGraph: {
    title: 'Work & Case Studies — Umar Shoaib',
    description: 'Case studies of production web apps, AI systems and automation.',
    url: '/work',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Work & Case Studies — Umar Shoaib',
    description: 'Case studies of production web apps, AI systems and automation.',
  },
}

export default async function WorkPage() {
  const [projects, profile] = await Promise.all([getLiveProjects(), getLiveProfile()])
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(getSiteUrl(), 'Work', '/work')) }}
      />
      <WorkPageClient projects={projects || []} profile={profile || undefined} />
    </>
  )
}
