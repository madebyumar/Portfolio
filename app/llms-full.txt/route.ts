import { getLiveBlogs, getLiveProjects } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'
import { SEO_DESCRIPTION } from '@/lib/seo/keywords'
import { SERVICES } from '@/lib/services'

// Full-text companion to /llms.txt: every case study and article as plain Markdown,
// so AI assistants can read and cite the content without parsing HTML.
export const revalidate = 3600

const oneLine = (text?: string) => (text || '').replace(/\s+/g, ' ').trim()

export async function GET() {
  const base = getSiteUrl()
  const [blogs, projects] = await Promise.all([getLiveBlogs(), getLiveProjects()])

  const work = (projects || [])
    .map((p) =>
      [
        `## ${oneLine(p.title)}`,
        `URL: ${base}/project/${p.slug}`,
        p.category ? `Category: ${oneLine(p.category)}` : '',
        p.tech?.length ? `Tech: ${p.tech.join(', ')}` : '',
        p.blurb ? `\n${oneLine(p.blurb)}` : '',
        p.problem ? `\nProblem: ${oneLine(p.problem)}` : '',
        p.solution ? `\nSolution: ${oneLine(p.solution)}` : '',
        p.highlights?.length ? `\n${p.highlights.map((h) => `- ${oneLine(h)}`).join('\n')}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n\n')

  const posts = (blogs || [])
    .map((p) =>
      [
        `## ${oneLine(p.title)}`,
        `URL: ${base}/blog/${p.slug}`,
        `Author: Umar Shoaib`,
        p.publishedAt ? `Published: ${p.publishedAt.slice(0, 10)}` : '',
        p.updatedAt ? `Updated: ${p.updatedAt.slice(0, 10)}` : '',
        p.excerpt ? `Summary: ${oneLine(p.excerpt)}` : '',
        '',
        // Demote the post's own headings one level so each article stays under its H2.
        (p.content || '').replace(/^(#{1,5})\s/gm, '#$1 '),
      ]
        .filter((l) => l !== undefined)
        .join('\n')
    )
    .join('\n\n---\n\n')

  const services = SERVICES.map((s) =>
    [
      `## ${s.h1}`,
      `URL: ${base}/services/${s.slug}`,
      '',
      ...s.intro,
      '',
      '### What is included',
      ...s.includes.map((i) => `- **${i.title}:** ${i.body}`),
      '',
      '### Example projects',
      ...s.useCases.map((u) => `- ${u}`),
      '',
      `Technologies: ${s.stack.join(', ')}`,
      '',
      '### FAQ',
      ...s.faq.flatMap((f) => [`**${f.q}**`, f.a, '']),
    ].join('\n')
  ).join('\n\n---\n\n')

  const body = `# Umar Shoaib — full content

> ${SEO_DESCRIPTION}

Site: ${base} · Hire: ${base}/hire · Services: ${base}/services · Index: ${base}/llms.txt

# Services

${services}

# Case studies

${work}

# Articles

${posts}
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
