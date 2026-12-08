import { getLiveBlogs, getLiveProjects } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'
import { SERVICES } from '@/lib/services'

/**
 * IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam and Naver which URLs
 * changed, so new posts are crawled in minutes instead of days. Bing's index also feeds
 * ChatGPT search and Copilot. The key is public by design and is served at /<key>.txt.
 */
export const INDEXNOW_KEY = 'f095877d0baa339a8d2324800f46e509'

export async function allPublicUrls(): Promise<string[]> {
  const base = getSiteUrl()
  const [blogs, projects] = await Promise.all([getLiveBlogs(), getLiveProjects()])
  return [
    base,
    `${base}/hire`,
    `${base}/services`,
    ...SERVICES.map((s) => `${base}/services/${s.slug}`),
    `${base}/blog`,
    ...(blogs || []).map((b) => `${base}/blog/${b.slug}`),
    ...(projects || []).map((p) => `${base}/project/${p.slug}`),
  ]
}

/** Submit URLs to IndexNow. No-op outside production hosts; never throws. */
export async function submitIndexNow(urls: string[]): Promise<{ ok: boolean; status?: number }> {
  const base = getSiteUrl()
  const host = new URL(base).host
  if (!urls.length || /localhost|127\.0\.0\.1|vercel\.app$/.test(host)) return { ok: false }
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${base}/${INDEXNOW_KEY}.txt`,
        urlList: urls.slice(0, 10000),
      }),
      signal: AbortSignal.timeout(8000),
    })
    return { ok: res.ok, status: res.status }
  } catch (err) {
    console.error('IndexNow submit failed:', err)
    return { ok: false }
  }
}
