import type { MetadataRoute } from 'next'
import { getLiveBlogs, getLiveProjects } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'
import { SERVICES } from '@/lib/services'
import { LOCALES, serviceLanguages } from '@/lib/i18n'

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

  const abs = (m: Record<string, string>) =>
    Object.fromEntries(Object.entries(m).filter(([k]) => k !== 'x-default').map(([k, v]) => [k, `${base}${v}`]))
  // Every language version of the hub and each service, each listing all its alternates.
  const serviceRoutes: MetadataRoute.Sitemap = [undefined, ...SERVICES.map((s) => s.slug)].flatMap((slug) => {
    const langs = serviceLanguages(slug)
    const alternates = { languages: abs(langs) }
    const img = `${base}/services${slug ? `/${slug}` : ''}/opengraph-image`
    return (['en', ...LOCALES] as const).map((l) => ({ url: `${base}${langs[l]}`, alternates, images: [img] }))
  })

  // Google ignores priority/changefreq, so only loc + an honest lastmod are emitted.
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: latestBlog, images: [`${base}/opengraph-image`] },
    { url: `${base}/hire` },
    { url: `${base}/work` },
    { url: `${base}/about` },
    ...serviceRoutes,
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
