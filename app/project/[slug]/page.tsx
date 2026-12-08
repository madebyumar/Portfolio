import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLiveBlogs, getLiveProjectBySlug, getLiveProjects, getLiveProfile } from '@/lib/data/portfolio'
import { ProjectPageClient } from '@/components/portfolio/pages/ProjectPageClient'
import { getSiteUrl } from '@/lib/env'
import { jsonLdString, postsForProject, projectJsonLd } from '@/lib/seo/jsonld'

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const projects = await getLiveProjects()
  return (projects || []).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const project = await getLiveProjectBySlug(slug)
  if (!project) return { title: 'Case study not found' }

  const description =
    project.metaDescription ||
    project.blurb ||
    project.problem ||
    `${project.title} — full-stack & AI engineering case study by Umar Shoaib.`

  return {
    title: project.metaTitle || project.title,
    description,
    alternates: { canonical: `/project/${project.slug}` },
    openGraph: {
      title: project.metaTitle || `${project.title} — Case Study`,
      description,
      type: 'article',
      url: `/project/${project.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: project.metaTitle || `${project.title} — Case Study`,
      description,
    },
  }
}

export default async function ProjectCasePage({ params }: PageProps) {
  const { slug } = await params
  const [projects, profile, blogs] = await Promise.all([getLiveProjects(), getLiveProfile(), getLiveBlogs()])
  const project = projects?.find((p) => p.slug === slug)

  if (!project || !projects) notFound()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(projectJsonLd(project, getSiteUrl())) }}
      />
      <ProjectPageClient
        projects={projects}
        slug={slug}
        profile={profile || undefined}
        relatedPosts={postsForProject(project, blogs || []).map(({ slug, title, excerpt }) => ({ slug, title, excerpt }))}
      />
    </>
  )
}
