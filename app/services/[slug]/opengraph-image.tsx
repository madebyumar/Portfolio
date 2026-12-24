import { OG_CONTENT_TYPE, OG_SIZE, loadOgImage, renderOgCard } from '@/lib/seo/og-image'
import { SERVICES, getService, projectsForService } from '@/lib/services'
import { getLiveProjects } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'

export const alt = 'Software development services by Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const s = getService(slug)
  // Show a screenshot of the best-matching case study, so the card previews real work.
  const projects = s ? await getLiveProjects().catch(() => null) : null
  const top = s ? projectsForService(s, projects || [])[0] : undefined
  const image = await loadOgImage(top?.ogImage || top?.img, getSiteUrl())
  return renderOgCard({
    image,
    eyebrow: 'Services · Freelance · Remote worldwide',
    title: s?.h1 || 'Software Development Services',
    subtitle: s?.summary || 'Web apps, mobile app backends, AI chatbots and automation.',
    chips: (s?.ogChips || []).slice(0, image ? 3 : 6),
  })
}
