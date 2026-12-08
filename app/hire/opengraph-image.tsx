import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og-image'

export const alt = 'Hire a Full-Stack & AI Developer — Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOgCard({
    eyebrow: 'Available for freelance work',
    title: 'Hire a Full-Stack & AI Developer',
    subtitle: 'Laravel and MERN web apps, REST APIs, LLM chatbots and computer vision, for clients worldwide.',
    chips: ['Web Apps', 'APIs', 'AI Chatbots', 'Automation'],
  })
}
