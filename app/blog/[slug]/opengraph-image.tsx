import { getLiveBlogBySlug } from '@/lib/data/portfolio'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og-image'

export const alt = 'Blog post by Umar Shoaib'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getLiveBlogBySlug(slug)
  return renderOgCard({
    eyebrow: post?.tag ? `Blog · ${post.tag}` : 'Blog',
    title: post?.title || 'Umar Shoaib — Blog',
    subtitle: post?.read_time ? `${post.read_time} · ${post.date || ''}`.replace(/ · $/, '') : undefined,
    chips: post?.tags?.slice(0, 5),
  })
}
