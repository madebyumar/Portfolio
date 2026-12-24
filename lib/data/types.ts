export interface ProfileStat {
  value: string
  label: string
}

export interface Profile {
  name?: string
  role?: string
  status?: string
  bio?: string
  headline?: string
  email?: string
  github?: string
  linkedin?: string
  whatsapp?: string
  location?: string
  timezone?: string
  ianaTimezone?: string
  stats?: ProfileStat[]
}

export interface Project {
  slug: string
  title: string
  category: string
  context?: string
  img?: string
  blurb?: string
  tech?: string[]
  stat?: string
  statLabel?: string
  highlights?: string[]
  problem?: string
  solution?: string
  display_order?: number
  is_featured?: boolean
  liveUrl?: string
  githubUrl?: string
  /** Extra screenshots for the case-study gallery. */
  gallery?: string[]
  /** "Before" screenshot; with img it drives a before/after slider. */
  beforeImg?: string
  /** YouTube, Vimeo or direct video link for a demo. */
  videoUrl?: string
  /** Headline results, e.g. { value: '3×', label: 'faster checkout' }. */
  metrics?: { value: string; label: string }[]
  metaTitle?: string
  metaDescription?: string
  ogImage?: string
}

export interface BlogPost {
  slug: string
  title: string
  tag?: string
  date?: string
  excerpt?: string
  img?: string
  read_time?: string
  content?: string
  metaTitle?: string
  metaDescription?: string
  ogImage?: string
  tags?: string[]
  /** ISO timestamp the post was first published. */
  publishedAt?: string
  /** ISO timestamp of the last content change (falls back to publishedAt). */
  updatedAt?: string
}
