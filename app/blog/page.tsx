import type { Metadata } from 'next'
import { Suspense } from 'react'
import { blogCards, getLiveBlogs, getLiveProfile } from '@/lib/data/portfolio'
import { BlogPageClient } from '@/components/portfolio/pages/BlogPageClient'
import { getSiteUrl } from '@/lib/env'
import { blogIndexJsonLd, breadcrumbJsonLd, jsonLdString } from '@/lib/seo/jsonld'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Laravel, AI & Full-Stack Development Blog',
  description:
    'Practical Laravel, REST API, OpenAI, Python and computer vision tutorials with production code, from a working full-stack and AI engineer.',
  openGraph: {
    title: 'Laravel, AI & Full-Stack Development Blog — Umar Shoaib',
    description:
      'Practical Laravel, REST API, OpenAI, Python and computer vision tutorials with production code.',
    url: '/blog',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Laravel, AI & Full-Stack Development Blog — Umar Shoaib',
    description:
      'Practical Laravel, REST API, OpenAI, Python and computer vision tutorials with production code.',
  },
  alternates: {
    canonical: '/blog',
    types: { 'application/rss+xml': [{ url: '/rss.xml', title: 'Umar Shoaib — Blog' }] },
  },
}

export default async function BlogPage() {
  const [liveBlogs, liveProfile] = await Promise.all([getLiveBlogs(), getLiveProfile()])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(blogIndexJsonLd(getSiteUrl(), liveBlogs || [])) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(getSiteUrl(), 'Blog', '/blog')) }}
      />
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--bg)' }} />}>
      <BlogPageClient blogs={blogCards(liveBlogs)} profile={liveProfile || undefined} />
    </Suspense>
    </>
  )
}
