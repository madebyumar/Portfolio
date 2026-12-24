import { NextResponse } from 'next/server'
import { getLiveBlogs, getLiveProjects } from '@/lib/data/portfolio'
import { SERVICES } from '@/lib/services'

export const revalidate = 300

/** Titles and links only, for the public Ctrl+K search. */
export async function GET() {
  const [projects, blogs] = await Promise.all([getLiveProjects(), getLiveBlogs()])
  return NextResponse.json({
    projects: (projects || []).map((p) => ({ title: p.title, href: `/project/${p.slug}`, meta: p.category, tags: p.tech || [] })),
    posts: (blogs || []).map((b) => ({ title: b.title, href: `/blog/${b.slug}`, meta: b.tag || 'Article', tags: b.tags || [] })),
    services: SERVICES.map((s) => ({ title: s.name, href: `/services/${s.slug}`, meta: 'Service', tags: [] as string[] })),
  })
}
