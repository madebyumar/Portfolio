import type { BlogPost } from '@/lib/data/types'

/** Serialize JSON-LD safely for a <script> tag (prevents `</script>` breakouts). */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function absolute(siteUrl: string, url?: string): string | undefined {
  if (!url) return undefined
  return /^https?:\/\//.test(url) ? url : `${siteUrl}${url.startsWith('/') ? '' : '/'}${url}`
}

export function blogPostingJsonLd(post: BlogPost, siteUrl: string) {
  const url = `${siteUrl}/blog/${post.slug}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: post.metaTitle || post.title,
        description: post.metaDescription || post.excerpt,
        image: absolute(siteUrl, post.ogImage || post.img),
        datePublished: post.publishedAt,
        dateModified: post.updatedAt || post.publishedAt,
        author: { '@id': `${siteUrl}/#person` },
        publisher: { '@id': `${siteUrl}/#person` },
        mainEntityOfPage: url,
        url,
        keywords: post.tags?.join(', '),
        articleSection: post.tag,
        inLanguage: 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  }
}

/** Rank other posts by shared tags / category so articles link to their closest siblings. */
export function relatedPosts(post: BlogPost, all: BlogPost[], limit = 3): BlogPost[] {
  const tags = new Set((post.tags || []).map((t) => t.toLowerCase()))
  const family = (post.tag || '').split('·')[0].trim().toLowerCase()
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      let score = (p.tags || []).filter((t) => tags.has(t.toLowerCase())).length * 2
      if (family && (p.tag || '').toLowerCase().startsWith(family)) score += 3
      return { p, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p)
}
