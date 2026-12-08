import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og-image'

export const alt = 'Software Development Services — Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOgCard({
    eyebrow: 'Services · Freelance · Remote worldwide',
    title: 'Software Development Services',
    subtitle: 'Full-stack, frontend and backend development, UI/UX design, QA testing, AI chatbots and automation.',
    chips: ['Full-Stack', 'UI/UX', 'QA', 'AI'],
  })
}
