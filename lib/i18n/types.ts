export interface LocalizedService {
  name: string
  /** Full <title>, max ~60 characters. */
  metaTitle: string
  /** Max ~160 characters. */
  metaDescription: string
  h1: string
  summary: string
  intro: string[]
  whoFor: string[]
  includes: { title: string; body: string }[]
  faq: { q: string; a: string }[]
  keywords: string[]
}

export type LocalizedServices = Record<string, LocalizedService>
