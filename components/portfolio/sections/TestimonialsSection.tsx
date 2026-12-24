import React from 'react'
import { SplitWords } from '../shared/SplitText'
import { TestimonialCarousel } from './TestimonialCarousel'

export interface TestimonialItem {
  id?: string
  quote: string
  author: string
  role_title: string
  company?: string
  initials?: string
  is_featured?: boolean
  photo_url?: string | null
  rating?: number | null
}

interface TestimonialsSectionProps {
  testimonials?: TestimonialItem[]
}

const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    is_featured: true,
    quote:
      'We came to Umar with a half-finished Laravel backend and a hard deadline. He refactored the mess instead of rewriting it, got the API stable, and flagged two security issues we had not noticed. Not the cheapest quote we got — worth it.',
    author: 'S. Mitchell',
    role_title: 'E-commerce',
    company: 'London',
    initials: 'SM',
  },
  {
    is_featured: false,
    quote:
      'Second project with Umar. Async communication was the selling point for us — clear written updates, honest about what would slip and why. The dashboard itself just works.',
    author: 'J. Torres',
    role_title: 'SaaS',
    company: 'Austin, TX',
    initials: 'JT',
  },
  {
    is_featured: false,
    quote:
      'He pushed back on our original chatbot spec and scoped it to what the content could support — the result is better for it.',
    author: 'A. Al-Rashid',
    role_title: 'Services firm',
    company: 'Dubai',
    initials: 'AR',
  },
]

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const items = testimonials && testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS
  // Featured quote leads the carousel.
  const sorted = [...items].sort((a, b) => Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)))

  return (
    <section
      id="testimonials"
      data-screen-label="Testimonials"
      style={{
        padding: '130px 40px 0',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '24px',
          marginBottom: '16px',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '13px',
            color: 'var(--accent)',
          }}
        >
          (05)
        </span>
        <h2
          data-reveal
          className="split"
          aria-label="Client words"
          style={{
            margin: 0,
            fontFamily: 'var(--font-display), sans-serif',
            fontWeight: 800,
            fontSize: 'clamp(44px, 6vw, 84px)',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          <SplitWords text="Client words" />
        </h2>
      </div>
      <p
        style={{
          margin: '0 0 60px',
          fontFamily: 'var(--font-mono), monospace',
          fontSize: '12.5px',
          color: 'var(--ink-55)',
          letterSpacing: '0.06em',
        }}
      >
        FREELANCE PROJECTS · DELIVERED INDEPENDENTLY, WORLDWIDE
      </p>

      <TestimonialCarousel items={sorted} />
    </section>
  )
}
