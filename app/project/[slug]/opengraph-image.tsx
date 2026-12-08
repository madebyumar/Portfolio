import { getLiveProjectBySlug } from '@/lib/data/portfolio'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og-image'

export const alt = 'Case study by Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = await getLiveProjectBySlug(slug)
  return renderOgCard({
    eyebrow: project?.category ? `Case study · ${project.category}` : 'Case study',
    title: project?.title || 'Umar Shoaib — Case Study',
    subtitle: project?.blurb,
    chips: project?.tech?.slice(0, 5),
  })
}
