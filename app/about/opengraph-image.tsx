import { OG_CONTENT_TYPE, OG_SIZE, loadOgImage, renderOgCard } from '@/lib/seo/og-image'
import { getSiteUrl } from '@/lib/env'

export const alt = 'About Umar Shoaib, full-stack and AI software engineer'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image() {
  const image = await loadOgImage('/uploads/portrait.jpeg', getSiteUrl())
  return renderOgCard({
    image,
    eyebrow: 'About · Story',
    title: 'Umar Shoaib — Full-Stack & AI Engineer',
    subtitle: 'Backend, web apps and AI systems for clients worldwide.',
    chips: ['Laravel', 'Node.js', 'AI'],
  })
}
