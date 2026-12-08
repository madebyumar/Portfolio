import type { MetadataRoute } from 'next'
import { getLiveBlogs, getLiveProjects } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'
import { SERVICES } from '@/lib/services'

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

  // Google ignores priority/changefreq, so only loc + an honest lastmod are emitted.
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: latestBlog, images: [`${base}/opengraph-image`] },
    { url: `${base}/hire` },
    { url: `${base}/services`, images: [`${base}/services/opengraph-image`] },
    ...SERVICES.map((s) => ({ url: `${base}/services/${s.slug}`, images: [`${base}/services/${s.slug}/opengraph-image`] })),
    { url: `${base}/blog`, lastModified: latestBlog },
    { url: `${base}/privacy` },
    { url: `${base}/terms` },
  ]

  const blogRoutes: MetadataRoute.Sitemap = (blogs || []).map((b) => ({
    url: `${base}/blog/${b.slug}`,
    lastModified: toDate(b.updatedAt),
    images: [`${base}/blog/${b.slug}/opengraph-image`],
  }))

  const projectRoutes: MetadataRoute.Sitemap = (projects || []).map((p) => ({
    url: `${base}/project/${p.slug}`,
    images: [`${base}/project/${p.slug}/opengraph-image`],
  }))

  return [...staticRoutes, ...blogRoutes, ...projectRoutes]
}
