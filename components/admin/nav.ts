import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Inbox,
  Zap,
  Clock,
  MessageSquareQuote,
  Settings,
  Globe2,
  Layers,
  Bot,
  Palette,
  Image as ImageIcon,
  Users,
  Mail,
  type LucideIcon,
} from 'lucide-react'

export interface AdminNavItem {
  href: string
  label: string
  icon: LucideIcon
  hint: string
}

export interface AdminNavGroup {
  label: string
  items: AdminNavItem[]
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard, hint: 'Dashboard home' },
      { href: '/admin/analytics', label: 'Analytics', icon: Globe2, hint: 'Visitors, sources, conversions' },
      { href: '/admin/messages', label: 'Inquiries', icon: Inbox, hint: 'Contact form messages' },
      { href: '/admin/subscribers', label: 'Subscribers', icon: Mail, hint: 'Newsletter signups' },
    ],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/projects', label: 'Projects', icon: Briefcase, hint: 'Case studies' },
      { href: '/admin/blogs', label: 'Blogs', icon: FileText, hint: 'Articles' },
      { href: '/admin/services', label: 'Services', icon: Layers, hint: 'Service pages' },
      { href: '/admin/skills', label: 'Skills', icon: Zap, hint: 'Tech stack' },
      { href: '/admin/experience', label: 'Experience', icon: Clock, hint: 'Career timeline' },
      { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote, hint: 'Client reviews' },
      { href: '/admin/media', label: 'Media', icon: ImageIcon, hint: 'Image library' },
    ],
  },
  {
    label: 'Site',
    items: [
      { href: '/admin/appearance', label: 'Appearance', icon: Palette, hint: 'Colour palettes' },
      { href: '/admin/chatbot', label: 'Chatbot', icon: Bot, hint: 'Assistant & conversations' },
      { href: '/admin/users', label: 'Users', icon: Users, hint: 'Admin access' },
      { href: '/admin/settings', label: 'Settings', icon: Settings, hint: 'Profile & site ops' },
    ],
  },
]

export const ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap((g) => g.items)

export function isNavActive(pathname: string, href: string) {
  if (href === '/admin') return pathname === '/admin'
  return pathname === href || pathname.startsWith(`${href}/`)
}
