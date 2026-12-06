import type { MetadataRoute } from 'next'
import { getLiveBlogs, getLiveProjects } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'

// Rebuild hourly so posts published from the admin/SQL appear without a redeploy.
export const revalidate = 3600

function toDate(value?: string): Date | undefined {
  if (!value) return undefined
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? undefined : d
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl()
  const [blogs, projects] = await Promise.all([getLiveBlogs(), getLiveProjects()])

  const blogDates = (blogs || [])
    .map((b) => toDate(b.updatedAt))
    .filter((d): d is Date => Boolean(d))
  const latestBlog = blogDates.length
    ? new Date(Math.max(...blogDates.map((d) => d.getTime())))
    : undefined

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: latestBlog, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/hire`, changeFrequency: 'monthly', priority: 0.95 },
    { url: `${base}/blog`, lastModified: latestBlog, changeFrequency: 'weekly', priority: 0.8 },
  ]

  const blogRoutes: MetadataRoute.Sitemap = (blogs || []).map((b) => ({
    url: `${base}/blog/${b.slug}`,
    lastModified: toDate(b.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const projectRoutes: MetadataRoute.Sitemap = (projects || []).map((p) => ({
    url: `${base}/project/${p.slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...staticRoutes, ...blogRoutes, ...projectRoutes]
}
