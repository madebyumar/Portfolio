import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseAnonKey, getSupabaseUrl } from '@/lib/env'
import type { BlogPost, Profile, Project } from '@/lib/data/types'

let cached: SupabaseClient | null = null

function getPublicClient(): SupabaseClient {
  if (cached) return cached
  cached = createClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return cached
}

function asProfile(value: unknown): Profile | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Profile
}

export async function getLiveProjects(): Promise<Project[] | null> {
  try {
    const { data, error } = await getPublicClient()
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })

    if (error || !data || data.length === 0) return null

    return data
      .filter((p) => !p.deleted_at)
      .map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      context: p.context,
      img: p.img,
      blurb: p.blurb,
      tech: p.tech || [],
      stat: p.stat,
      statLabel: p.stat_label,
      highlights: p.highlights || [],
      problem: p.problem,
      solution: p.solution,
      display_order: p.display_order,
      is_featured: p.is_featured,
      liveUrl: p.live_url || undefined,
      githubUrl: p.github_url || undefined,
      gallery: Array.isArray(p.gallery) ? p.gallery.filter((g: unknown) => typeof g === 'string' && g) : undefined,
      beforeImg: p.before_img || undefined,
      videoUrl: p.video_url || undefined,
      metrics: Array.isArray(p.metrics)
        ? p.metrics.filter((m: { value?: unknown; label?: unknown }) => m && m.value && m.label).slice(0, 6)
        : undefined,
      metaTitle: p.meta_title || undefined,
      metaDescription: p.meta_description || undefined,
      ogImage: p.og_image || undefined,
    }))
  } catch {
    return null
  }
}

export async function getLiveProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getLiveProjects()
  return projects?.find((p) => p.slug === slug) ?? null
}

export async function getLiveBlogs(): Promise<BlogPost[] | null> {
  try {
    const { data, error } = await getPublicClient()
      .from('blogs')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })

    if (error || !data || data.length === 0) return null

    return data
      .filter((b) => !b.deleted_at)
      .map((b) => ({
      slug: b.slug,
      title: b.title,
      tag: b.category,
      date: b.date,
      excerpt: b.excerpt,
      img: b.cover_img,
      read_time: b.read_time,
      content: b.content,
      metaTitle: b.meta_title || undefined,
      metaDescription: b.meta_description || undefined,
      ogImage: b.og_image || undefined,
      tags: Array.isArray(b.tags) ? b.tags : undefined,
      publishedAt: b.published_at || b.created_at || undefined,
      updatedAt: b.updated_at || b.published_at || b.created_at || undefined,
    }))
  } catch {
    return null
  }
}

export async function getLiveBlogBySlug(slug: string): Promise<BlogPost | null> {
  const blogs = await getLiveBlogs()
  return blogs?.find((b) => b.slug === slug) ?? null
}

export async function getLiveProfile(): Promise<Profile | null> {
  try {
    const { data, error } = await getPublicClient()
      .from('site_settings')
      .select('value')
      .eq('key', 'profile')
      .single()

    if (error || !data?.value) return null
    return asProfile(data.value)
  } catch {
    return null
  }
}

export async function getLiveThemePaletteId(): Promise<string> {
  try {
    const { data, error } = await getPublicClient()
      .from('site_settings')
      .select('value')
      .eq('key', 'theme')
      .single()

    if (error || !data?.value || typeof data.value !== 'object') return 'volt'
    const value = data.value as { paletteId?: unknown }
    return typeof value.paletteId === 'string' && value.paletteId ? value.paletteId : 'volt'
  } catch {
    return 'volt'
  }
}

export async function getLiveSkills() {
  try {
    const { data, error } = await getPublicClient()
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true })

    if (error || !data || data.length === 0) return null
    return data
  } catch {
    return null
  }
}

export async function getLiveExperiences() {
  try {
    const { data, error } = await getPublicClient()
      .from('experiences')
      .select('*')
      .order('display_order', { ascending: true })

    if (error || !data || data.length === 0) return null
    return data
  } catch {
    return null
  }
}

export async function getLiveTestimonials() {
  try {
    const { data, error } = await getPublicClient()
      .from('testimonials')
      .select('*')
      .order('display_order', { ascending: true })

    if (error || !data || data.length === 0) return null
    return data
  } catch {
    return null
  }
}

export async function getLiveServices() {
  try {
    const { data, error } = await getPublicClient()
      .from('services')
      .select('*')
      .eq('is_published', true)
      .order('display_order', { ascending: true })

    if (error || !data || data.length === 0) return null
    return data.map((s) => ({
      num: s.num,
      tag: s.tag,
      title: s.title,
      desc: s.description,
    }))
  } catch {
    return null
  }
}

/** Blog posts without their full markdown body, for lists and cards sent to the browser. */
export function blogCards(list: BlogPost[] | null | undefined): BlogPost[] {
  return (list || []).map((post) => ({ ...post, content: undefined }))
}
