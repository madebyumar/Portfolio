/** Project types offered by the contact form (keep in sync with ContactSection). */
export const PROJECT_TYPES = ['Web app', 'API / backend', 'AI integration', 'Website', 'Fix / improve', 'Other'] as const
export type ProjectType = (typeof PROJECT_TYPES)[number]

/** Best-guess contact-form project type from a category, title or tech list. */
export function guessProjectType(text: string): ProjectType {
  const t = text.toLowerCase()
  if (/\b(ai|ml|vision|chatbot|llm|openai|gpt|yolo|rag|nlp|automation|n8n)\b/.test(t)) return 'AI integration'
  if (/\b(api|backend|back-end|server|integration)\b/.test(t)) return 'API / backend'
  if (/\b(website|landing|marketing|cms|wordpress)\b/.test(t)) return 'Website'
  return 'Web app'
}

export interface ContactPrefill {
  type?: string
  subject?: string
  budget?: string
  timeline?: string
  message?: string
}

/** Link to the homepage contact form with fields pre-filled (ContactSection reads these params). */
export function contactHref(prefill: ContactPrefill): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(prefill)) if (value) params.set(key, value.slice(0, 300))
  const qs = params.toString()
  return `/${qs ? `?${qs}` : ''}#contact`
}

/** wa.me link with a ready-to-send first message. */
export function whatsappWithText(url: string, text: string): string {
  try {
    const u = new URL(url)
    if (!/wa\.me$|whatsapp\.com$/.test(u.hostname)) return url
    u.searchParams.set('text', text)
    return u.toString()
  } catch {
    return url
  }
}
