import { getLiveBlogs, getLiveProjects } from '@/lib/data/portfolio'
import { getSiteUrl } from '@/lib/env'
import { SEO_DESCRIPTION } from '@/lib/seo/keywords'
import { SERVICES } from '@/lib/services'

// llms.txt (https://llmstxt.org): a plain-Markdown map of the site for AI assistants.
export const revalidate = 3600

const oneLine = (text?: string) => (text || '').replace(/\s+/g, ' ').trim()

export async function GET() {
  const base = getSiteUrl()
  const [blogs, projects] = await Promise.all([getLiveBlogs(), getLiveProjects()])

  const posts = (blogs || [])
    .map((p) => `- [${oneLine(p.title)}](${base}/blog/${p.slug}): ${oneLine(p.excerpt)}`)
    .join('\n')
  const services = SERVICES.map((s) => `- [${s.h1}](${base}/services/${s.slug}): ${s.summary}`).join('\n')
  const work = (projects || [])
    .map((p) => `- [${oneLine(p.title)}](${base}/project/${p.slug}): ${oneLine(p.blurb || p.category)}`)
    .join('\n')

  const body = `# Umar Shoaib

> ${SEO_DESCRIPTION}

Umar Shoaib is a full-stack and AI software engineer based in Gujranwala, Pakistan, who leads a team of developers, UI/UX designers and QA engineers working remotely with clients worldwide. Services: full-stack, frontend and backend development, UI/UX design, software testing and QA, web and app development, AI chatbots, AI automation, Laravel, MERN and computer vision. Main stacks: Laravel, MERN (MongoDB, Express, React, Node.js), Python, OpenAI / LLM integrations, computer vision (YOLO) and n8n automation.

## Key pages

- [Home](${base}/): profile, selected work, services and contact
- [Hire](${base}/hire): how to hire Umar and start a project
- [Services](${base}/services): all services offered
- [Blog](${base}/blog): tutorials on Laravel, AI and full-stack development

## Services

${services}

## Case studies

${work}

## Blog posts

${posts}

## Optional

- [Full content (Markdown)](${base}/llms-full.txt)
- [RSS feed](${base}/rss.xml)
- [Sitemap](${base}/sitemap.xml)
- [GitHub](https://github.com/madebyumar)
- [LinkedIn](https://www.linkedin.com/in/umar-shoaib20)
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
