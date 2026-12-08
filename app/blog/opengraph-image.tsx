import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og-image'

export const alt = 'Laravel, AI & Full-Stack Development Blog — Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOgCard({
    eyebrow: 'Blog',
    title: 'Laravel, AI & Full-Stack Development Blog',
    subtitle: 'Practical tutorials on Laravel APIs, LLM chatbots, computer vision and automation.',
    chips: ['Laravel', 'AI', 'Python', 'MERN', 'n8n'],
  })
}
