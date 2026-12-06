import { getLiveBlogs } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'

export const revalidate = 300

export async function GET() {
  const base = getSiteUrl()
  const blogs = (await getLiveBlogs()) || []

  const items = blogs
    .map((post) => {
      const link = `${base}/blog/${post.slug}`
      return `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description><![CDATA[${post.excerpt || ''}]]></description>
      ${post.date ? `<pubDate>${new Date(post.date).toUTCString()}</pubDate>` : ''}
    </item>`
    })
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Umar Shoaib — Blog</title>
    <link>${base}/blog</link>
    <description>Technical writing on full-stack and AI engineering.</description>
    ${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
    },
  })
}
