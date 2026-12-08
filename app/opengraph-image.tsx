import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og-image'

export const alt = 'Hire a Full-Stack & AI Software Engineer — Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOgCard({
    eyebrow: 'Software Engineer · Full-Stack & AI',
    title: 'Hire a Full-Stack & AI Software Engineer',
    subtitle: 'Web apps, APIs and AI systems built with Laravel, MERN, Python and OpenAI.',
    chips: ['Laravel', 'MERN', 'Python', 'OpenAI', 'Computer Vision'],
  })
}
