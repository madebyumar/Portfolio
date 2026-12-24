import { getLiveProjectBySlug } from '@/lib/data/portfolio'
import { OG_CONTENT_TYPE, OG_SIZE, loadOgImage, renderOgCard } from '@/lib/seo/og-image'
import { getSiteUrl } from '@/lib/env'

export const alt = 'Case study by Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = await getLiveProjectBySlug(slug)
  const image = await loadOgImage(project?.ogImage || project?.img, getSiteUrl())
  return renderOgCard({
    image,
    eyebrow: project?.category ? `Case study · ${project.category}` : 'Case study',
    title: project?.title || 'Umar Shoaib — Case Study',
    subtitle: project?.blurb,
    chips: project?.tech?.slice(0, 5),
  })
}
