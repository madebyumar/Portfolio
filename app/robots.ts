import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/env'

/**
 * Search engines and AI assistants are explicitly welcome: the site wants to be cited in
 * Google AI Overviews, ChatGPT, Claude, Perplexity, Gemini and Copilot. Only private
 * routes are blocked, for every crawler.
 */
const PRIVATE = ['/admin', '/api']

const AI_AND_SEARCH_BOTS = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot',
  'Applebot-Extended',
  'DuckAssistBot',
  'meta-externalagent',
  'CCBot',
]

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl()
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_BOTS, allow: '/', disallow: PRIVATE },
      { userAgent: '*', allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}
