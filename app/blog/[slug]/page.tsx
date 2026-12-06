import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLiveBlogBySlug, getLiveBlogs, getLiveProfile } from '@/lib/data/portfolio'
import { BlogArticleClient } from '@/components/portfolio/pages/BlogArticleClient'
import { getSiteUrl } from '@/lib/env'
import { blogPostingJsonLd, jsonLdString, relatedPosts } from '@/lib/seo/jsonld'

export const revalidate = 60

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const blogs = await getLiveBlogs()
  return (blogs || []).map((b) => ({ slug: b.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getLiveBlogBySlug(slug)
  if (!post) return { title: 'Article not found', robots: { index: false } }

  const title = post.metaTitle || post.title
  const description =
    post.metaDescription || post.excerpt || `${post.title} — technical writing by Umar Shoaib.`
  const ogImage = post.ogImage || post.img
  const path = `/blog/${post.slug}`

  return {
    // A hand-written meta title is used verbatim (keyword-first, ≤60 chars); otherwise
    // the post title goes through the layout's "%s — Umar Shoaib" template.
    title: post.metaTitle ? { absolute: post.metaTitle } : post.title,
    description,
    keywords: post.tags,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: 'article',
      url: path,
      siteName: 'Umar Shoaib',
      locale: 'en_US',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: ['Umar Shoaib'],
      tags: post.tags,
      images: ogImage ? [{ url: ogImage, alt: post.title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  }
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params
  const [blogs, profile] = await Promise.all([getLiveBlogs(), getLiveProfile()])
  const post = blogs?.find((b) => b.slug === slug)

  if (!post) notFound()

  const related = relatedPosts(post, blogs || [])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(blogPostingJsonLd(post, getSiteUrl())) }}
      />
      <BlogArticleClient post={post} related={related} profile={profile || undefined} />
    </>
  )
}
