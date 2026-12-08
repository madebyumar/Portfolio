import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og-image'
import { SERVICES, getService } from '@/lib/services'

export const alt = 'Software development services by Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const s = getService(slug)
  return renderOgCard({
    eyebrow: 'Services · Freelance · Remote worldwide',
    title: s?.h1 || 'Software Development Services',
    subtitle: s?.summary || 'Web apps, mobile app backends, AI chatbots and automation.',
    chips: s?.ogChips || [],
  })
}
