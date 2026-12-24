import type { BlogPost, Project } from '@/lib/data/types'
import { extractFaq, type FaqItem } from '@/lib/markdown'
import type { ServiceDef } from '@/lib/services'

/** Serialize JSON-LD safely for a <script> tag (prevents `</script>` breakouts). */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function absolute(siteUrl: string, url?: string): string | undefined {
  if (!url) return undefined
  return /^https?:\/\//.test(url) ? url : `${siteUrl}${url.startsWith('/') ? '' : '/'}${url}`
}

/** Inline author reference: name + url so parsers that don't resolve @id still see who wrote it. */
export function authorRef(siteUrl: string) {
  return { '@type': 'Person', '@id': `${siteUrl}/#person`, name: 'Umar Shoaib', url: siteUrl }
}

/** FAQPage node built from the post's visible FAQ section (answers mirror on-page text). */
export function faqPageNode(faq: FaqItem[], url: string) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

export function blogPostingJsonLd(post: BlogPost, siteUrl: string) {
  const url = `${siteUrl}/blog/${post.slug}`
  const faq = extractFaq(post.content)
  const words = (post.content || '').split(/\s+/).filter(Boolean).length
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': url,
      url,
      name: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      isPartOf: { '@id': `${siteUrl}/#website` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      primaryImageOfPage: { '@id': `${url}#primaryimage` },
      inLanguage: 'en',
    },
    {
      '@type': 'ImageObject',
      '@id': `${url}#primaryimage`,
      url: `${url}/opengraph-image`,
      contentUrl: `${url}/opengraph-image`,
      width: 1200,
      height: 630,
      caption: post.title,
    },
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: post.metaTitle || post.title,
      name: post.title,
      description: post.metaDescription || post.excerpt,
      abstract: post.excerpt,
      image: { '@id': `${url}#primaryimage` },
      thumbnailUrl: absolute(siteUrl, post.img),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt || post.publishedAt,
      author: authorRef(siteUrl),
      publisher: { '@id': `${siteUrl}/#person` },
      mainEntityOfPage: { '@id': url },
      isPartOf: { '@id': `${siteUrl}/blog#page` },
      url,
      wordCount: words || undefined,
      keywords: post.tags?.join(', '),
      articleSection: post.tag,
      about: post.tags?.map((t) => ({ '@type': 'Thing', name: t })),
      inLanguage: 'en',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ]
  if (faq.length) graph.push(faqPageNode(faq, url))
  return { '@context': 'https://schema.org', '@graph': graph }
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

/** Project case study: CreativeWork authored by the site owner + breadcrumb. Uses stored fields only. */
export function projectJsonLd(project: Project, siteUrl: string) {
  const url = `${siteUrl}/project/${project.slug}`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#work`,
        name: project.title,
        headline: project.metaTitle || project.title,
        description: project.metaDescription || project.blurb || project.problem,
        url,
        image: `${url}/opengraph-image`,
        thumbnailUrl: absolute(siteUrl, project.img),
        genre: project.category,
        keywords: project.tech?.join(', '),
        author: authorRef(siteUrl),
        creator: { '@id': `${siteUrl}/#person` },
        about: project.tech?.map((t) => ({ '@type': 'Thing', name: t })),
        isPartOf: { '@id': `${siteUrl}/#website` },
        inLanguage: 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: project.title, item: url },
        ],
      },
    ],
  }
}

/** Static page JSON-LD: homepage ProfilePage, blog CollectionPage, simple breadcrumbs. */
export function profilePageJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${siteUrl}/#profilepage`,
    url: siteUrl,
    name: 'Umar Shoaib — Full-Stack & AI Software Engineer',
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntity: { '@id': `${siteUrl}/#person` },
    inLanguage: 'en',
  }
}

interface ReviewSource {
  quote?: string | null
  author?: string | null
  rating?: number | null
  company?: string | null
}

/**
 * Review + AggregateRating for the person, built only from testimonials stored in the
 * database (never the built-in placeholders). Returns null when nothing is rated, so the
 * page doesn't publish an empty rating. Google doesn't show stars for reviews a business
 * hosts about itself, but the markup still describes the page accurately for other parsers.
 */
export function reviewsJsonLd(siteUrl: string, testimonials: ReviewSource[] | null | undefined) {
  const rated = (testimonials || []).filter(
    (t) => t.quote && t.author && typeof t.rating === 'number' && t.rating >= 1 && t.rating <= 5,
  )
  if (!rated.length) return null
  const avg = rated.reduce((n, t) => n + (t.rating as number), 0) / rated.length
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: 'Umar Shoaib',
    url: siteUrl,
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: Math.round(avg * 10) / 10,
      bestRating: 5,
      worstRating: 1,
      reviewCount: rated.length,
    },
    review: rated.map((t) => ({
      '@type': 'Review',
      reviewBody: t.quote,
      author: { '@type': 'Person', name: t.author },
      reviewRating: { '@type': 'Rating', ratingValue: t.rating, bestRating: 5, worstRating: 1 },
    })),
  }
}

/** BreadcrumbList for deeper pages: Home > ...trail (each item is [name, path]). */
export function breadcrumbTrailJsonLd(siteUrl: string, trail: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', ''] as [string, string], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${siteUrl}${path}`,
    })),
  }
}

export function blogIndexJsonLd(siteUrl: string, posts: BlogPost[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteUrl}/blog#page`,
    url: `${siteUrl}/blog`,
    name: 'Laravel, AI & Full-Stack Development Blog',
    isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@id': `${siteUrl}/#person` },
    inLanguage: 'en',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: posts.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${siteUrl}/blog/${p.slug}`,
        name: p.title,
      })),
    },
  }
}

export function breadcrumbJsonLd(siteUrl: string, name: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name, item: `${siteUrl}${path}` },
    ],
  }
}

/** /hire: WebPage + one Service per offering (no prices) + FAQPage from the visible FAQ. */
export function hireJsonLd(
  siteUrl: string,
  services: { id: string; name: string; description: string }[],
  faq: FaqItem[]
) {
  const url = `${siteUrl}/hire`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: 'Hire a Full-Stack & AI Developer — Umar Shoaib',
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#person` },
        mainEntity: { '@id': `${siteUrl}/#service` },
        inLanguage: 'en',
      },
      ...services.map((s) => ({
        '@type': 'Service',
        '@id': `${url}#${s.id}`,
        name: s.name,
        description: s.description,
        serviceType: s.name.replace(/^Hire (a |an |for )?/i, ''),
        provider: { '@id': `${siteUrl}/#person` },
        areaServed: 'Worldwide',
        url: `${url}#${s.id}`,
      })),
      faqPageNode(faq, url),
    ],
  }
}

/** Posts whose tags/category/title mention the project's technologies or category. */
export function postsForProject(project: Project, posts: BlogPost[], limit = 4): BlogPost[] {
  const terms = [...(project.tech || []), project.category]
    .filter(Boolean)
    .flatMap((t) => String(t).toLowerCase().split(/[\s/·,&+]+/))
    .filter((t) => t.length > 2)
  if (!terms.length) return []
  return posts
    .map((p) => {
      const hay = [p.title, p.tag, ...(p.tags || []), p.content?.includes(`/project/${project.slug}`) ? 'linked' : '']
        .join(' ')
        .toLowerCase()
      let score = terms.filter((t) => hay.includes(t)).length
      if (hay.includes('linked')) score += 3
      return { p, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p)
}

/** /services/[slug]: WebPage + Service (with OfferCatalog of deliverables) + 3-level breadcrumb + FAQPage. */
export interface ServiceLdLocale {
  /** Path prefix, e.g. '/ar'. */
  prefix: string
  lang: string
  home: string
  services: string
  catalog: string
  hubName: string
}

export function serviceJsonLd(siteUrl: string, s: ServiceDef, loc?: ServiceLdLocale) {
  const servicesUrl = `${siteUrl}${loc?.prefix ?? ''}/services`
  const url = `${servicesUrl}/${s.slug}`
  const enImage = `${siteUrl}/services/${s.slug}/opengraph-image`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: `${s.h1} — Umar Shoaib`,
        description: s.metaDescription,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${url}#service` },
        mainEntity: { '@id': `${url}#service` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        primaryImageOfPage: { '@type': 'ImageObject', url: enImage, width: 1200, height: 630 },
        inLanguage: loc?.lang ?? 'en',
      },
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: s.name,
        serviceType: s.primaryKeyword,
        description: s.intro[0],
        url,
        provider: authorRef(siteUrl),
        brand: { '@id': `${siteUrl}/#service` },
        areaServed: [
          { '@type': 'Place', name: 'Worldwide' },
          { '@type': 'Country', name: 'Pakistan' },
          { '@type': 'Country', name: 'United States' },
          { '@type': 'Country', name: 'United Kingdom' },
          { '@type': 'Country', name: 'United Arab Emirates' },
        ],
        availableChannel: {
          '@type': 'ServiceChannel',
          serviceUrl: url,
          availableLanguage: 'English',
        },
        audience: { '@type': 'BusinessAudience', name: s.whoFor.join('; ') },
        keywords: s.keywords.join(', '),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${s.name} services`,
          itemListElement: s.includes.map((inc) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: inc.title, description: inc.body },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: loc?.home ?? 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: loc?.services ?? 'Services', item: servicesUrl },
          { '@type': 'ListItem', position: 3, name: s.name, item: url },
        ],
      },
      faqPageNode(s.faq.map((f) => ({ question: f.q, answer: f.a })), url),
    ],
  }
}

/** /services hub: CollectionPage listing every service + OfferCatalog on the business node. */
export function servicesIndexJsonLd(siteUrl: string, services: ServiceDef[], faq: FaqItem[], loc?: ServiceLdLocale) {
  const url = `${siteUrl}${loc?.prefix ?? ''}/services`
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name: `${loc?.hubName ?? 'Software Development Services'} — Umar Shoaib`,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#service` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        inLanguage: loc?.lang ?? 'en',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: services.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${url}/${s.slug}`,
            name: s.name,
          })),
        },
      },
      {
        '@type': 'OfferCatalog',
        '@id': `${url}#catalog`,
        name: loc?.catalog ?? 'Software development services',
        itemListElement: services.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@id': `${url}/${s.slug}#service`, '@type': 'Service', name: s.name, url: `${url}/${s.slug}` },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: loc?.home ?? 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: loc?.services ?? 'Services', item: url },
        ],
      },
      faqPageNode(faq, url),
    ],
  }
}
