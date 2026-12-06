import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getLiveBlogs, getLiveProfile } from '@/lib/data/portfolio'
import { BlogPageClient } from '@/components/portfolio/pages/BlogPageClient'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Laravel, AI & Full-Stack Development Blog',
  description:
    'Practical Laravel, REST API, OpenAI, Python and computer vision tutorials with production code — written by full-stack & AI engineer Umar Shoaib.',
  alternates: {
    canonical: '/blog',
    types: { 'application/rss+xml': [{ url: '/rss.xml', title: 'Umar Shoaib — Blog' }] },
  },
}

export default async function BlogPage() {
  const [liveBlogs, liveProfile] = await Promise.all([getLiveBlogs(), getLiveProfile()])

  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--bg)' }} />}>
      <BlogPageClient blogs={liveBlogs || []} profile={liveProfile || undefined} />
    </Suspense>
  )
}
