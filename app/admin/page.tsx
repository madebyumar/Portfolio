import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  Briefcase,
  FileText,
  Inbox,
  ArrowRight,
  PlusCircle,
  PenSquare,
  UserCog,
  Mail,
  Globe2,
  Layers,
  Bot,
  Activity,
  BarChart3,
  Zap,
  MapPin,
  MousePointerClick,
  MessageSquare,
} from 'lucide-react'
import { AdminCard, AdminEmpty, AdminStat } from '@/components/admin/ui'
import { AdminGreeting, OverviewLiveStats, RelativeTime, VisitsChart } from '@/components/admin/overview'
import { AdminDashboard } from '@/components/admin/dashboard'

interface MessageItem {
  id: string
  name: string
  email: string
  subject: string | null
  created_at: string
}

interface FeedItem {
  id: string
  kind: 'visit' | 'event' | 'message'
  title: string
  sub: string
  at: string
}

const QUICK_ACTIONS = [
  { href: '/admin/projects?new=1', icon: PlusCircle, title: 'New Project', sub: 'Add case study' },
  { href: '/admin/blogs?new=1', icon: PenSquare, title: 'Write Blog', sub: 'Publish article' },
  { href: '/admin/analytics', icon: Globe2, title: 'Analytics', sub: 'Countries & sources' },
  { href: '/admin/services', icon: Layers, title: 'Services', sub: 'What I do section' },
  { href: '/admin/settings', icon: UserCog, title: 'Edit Profile', sub: 'Bio & socials' },
  { href: '/admin/messages', icon: Mail, title: 'Inbox', sub: 'Review inquiries' },
  { href: '/admin/chatbot', icon: Bot, title: 'Chatbot', sub: 'Gemini + Groq assistant' },
  { href: '/admin/skills', icon: Zap, title: 'Skills', sub: 'Tech stack' },
]

function prettyEvent(name: string) {
  return name.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const now = new Date().getTime()
  const since24h = new Date(now - 24 * 60 * 60 * 1000).toISOString()
  const since5m = new Date(now - 5 * 60 * 1000).toISOString()
  // 15 days so local-time bucketing on the client always covers the last 14 calendar days.
  const since15d = new Date(now - 15 * 24 * 60 * 60 * 1000).toISOString()

  const [
    { count: projectsCount },
    { count: blogsCount },
    { count: messagesCount },
    { count: unreadMessagesCount },
    { count: visitsCount },
    { count: visitsToday },
    { count: activeNow },
    { count: conversionsToday },
    { data: recentMessages },
    { data: recentVisits },
    { data: recentEvents },
    { data: visitTimes },
    { data: eventTimes },
    { data: profile },
  ] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true }),
    supabase.from('blogs').select('*', { count: 'exact', head: true }),
    supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
    supabase.from('contact_messages').select('*', { count: 'exact', head: true }).eq('is_read', false),
    supabase.from('page_visits').select('*', { count: 'exact', head: true }),
    supabase.from('page_visits').select('*', { count: 'exact', head: true }).gte('created_at', since24h),
    supabase.from('page_visits').select('*', { count: 'exact', head: true }).gte('created_at', since5m),
    supabase.from('analytics_events').select('*', { count: 'exact', head: true }).gte('created_at', since24h),
    supabase.from('contact_messages').select('id, name, email, subject, created_at').order('created_at', { ascending: false }).limit(3),
    supabase
      .from('page_visits')
      .select('id, path, city, country_code, country_name, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase.from('analytics_events').select('id, event_name, path, created_at').order('created_at', { ascending: false }).limit(4),
    supabase.from('page_visits').select('created_at').gte('created_at', since15d).limit(10000),
    supabase.from('analytics_events').select('created_at').gte('created_at', since15d).limit(10000),
    supabase.from('site_settings').select('value').eq('key', 'profile').maybeSingle(),
  ])

  const latestVisit = recentVisits?.[0]
  const latestLine = latestVisit
    ? `${latestVisit.city ? `${latestVisit.city}, ` : ''}${latestVisit.country_name || latestVisit.country_code || 'Unknown'} · ${latestVisit.path} · ${new Date(latestVisit.created_at).toLocaleString()}`
    : 'No visits yet'

  const profileName = (profile?.value as { name?: string } | null)?.name?.trim() || 'Admin'
  const firstName = profileName.split(/\s+/)[0]

  const feed: FeedItem[] = [
    ...(recentVisits ?? []).map((v) => ({
      id: `v-${v.id}`,
      kind: 'visit' as const,
      title: `Visitor from ${v.city ? `${v.city}, ` : ''}${v.country_name || v.country_code || 'somewhere'}`,
      sub: v.path,
      at: v.created_at,
    })),
    ...(recentEvents ?? []).map((e) => ({
      id: `e-${e.id}`,
      kind: 'event' as const,
      title: prettyEvent(e.event_name),
      sub: e.path || 'Conversion event',
      at: e.created_at,
    })),
    ...(recentMessages ?? []).map((m: MessageItem) => ({
      id: `m-${m.id}`,
      kind: 'message' as const,
      title: `New inquiry from ${m.name}`,
      sub: m.subject || m.email,
      at: m.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 8)

  const FEED_ICON = { visit: MapPin, event: MousePointerClick, message: MessageSquare }

  return (
    <div>
      <AdminGreeting
        name={firstName}
        visitsToday={visitsToday ?? 0}
        unread={unreadMessagesCount ?? 0}
        activeNow={activeNow ?? 0}
      />

      <AdminDashboard
        sections={[
          {
            id: 'live',
            title: 'Live stats',
            full: true,
            node: (
              <>
              <OverviewLiveStats
                visitsToday={visitsToday ?? 0}
                activeNow={activeNow ?? 0}
                conversionsToday={conversionsToday ?? 0}
                visitTimestamps={(visitTimes ?? []).map((r) => r.created_at as string)}
                eventTimestamps={(eventTimes ?? []).map((r) => r.created_at as string)}
                latestLine={latestLine}
              />
              </>
            ),
          },
          {
            id: 'totals',
            title: 'Content totals',
            full: true,
            node: (
              <>
              <div className="admin-stat-grid">
                <AdminStat icon={<Briefcase size={16} />} label="Projects" value={projectsCount ?? 0}>
                  <Link href="/admin/projects" className="admin-stat-link">
                    <span>Manage projects</span>
                    <ArrowRight size={12} />
                  </Link>
                </AdminStat>
                <AdminStat icon={<FileText size={16} />} label="Blog articles" value={blogsCount ?? 0}>
                  <Link href="/admin/blogs" className="admin-stat-link">
                    <span>Manage blogs</span>
                    <ArrowRight size={12} />
                  </Link>
                </AdminStat>
                <AdminStat
                  icon={
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {(unreadMessagesCount ?? 0) > 0 ? <span className="admin-tag-new">{unreadMessagesCount} NEW</span> : null}
                      <Inbox size={16} />
                    </span>
                  }
                  label="Inquiries"
                  value={messagesCount ?? 0}
                >
                  <Link href="/admin/messages" className="admin-stat-link">
                    <span>View messages</span>
                    <ArrowRight size={12} />
                  </Link>
                </AdminStat>
                <AdminStat icon={<Globe2 size={16} />} label="Total visits" value={visitsCount ?? 0}>
                  <Link href="/admin/analytics" className="admin-stat-link">
                    <span>Countries &amp; sources</span>
                    <ArrowRight size={12} />
                  </Link>
                </AdminStat>
              </div>
              </>
            ),
          },
          {
            id: 'traffic',
            title: 'Visits chart',
            node: (
              <>
              <AdminCard title="Visits · last 14 days" icon={<BarChart3 size={15} />}>
                <VisitsChart timestamps={(visitTimes ?? []).map((r) => r.created_at as string)} />
              </AdminCard>
              </>
            ),
          },
          {
            id: 'activity',
            title: 'Live activity',
            node: (
              <>
              <AdminCard title="Live activity" icon={<Activity size={15} />}>
                {feed.length === 0 ? (
                  <AdminEmpty icon={<Activity size={22} />}>Nothing yet. Activity shows up here as visitors arrive.</AdminEmpty>
                ) : (
                  <ul className="admin-feed">
                    {feed.map((item) => {
                      const Icon = FEED_ICON[item.kind]
                      return (
                        <li key={item.id}>
                          <span className={`admin-feed-icon is-${item.kind}`}>
                            <Icon size={14} />
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div className="admin-feed-title">{item.title}</div>
                            <div className="admin-feed-sub">{item.sub}</div>
                          </div>
                          <span className="admin-feed-time">
                            <RelativeTime iso={item.at} />
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </AdminCard>
              </>
            ),
          },
          {
            id: 'quick',
            title: 'Quick actions',
            node: (
              <>
              <AdminCard title="Quick actions" icon={<Zap size={15} />}>
                <div className="admin-quick-grid">
                  {QUICK_ACTIONS.map((action) => {
                    const Icon = action.icon
                    return (
                      <Link key={action.title} href={action.href} className="admin-quick admin-spot">
                        <span className="admin-quick-icon">
                          <Icon size={18} />
                        </span>
                        <span>
                          <strong>{action.title}</strong>
                          <small>{action.sub}</small>
                        </span>
                      </Link>
                    )
                  })}
                </div>
              </AdminCard>
              </>
            ),
          },
          {
            id: 'inquiries',
            title: 'Recent inquiries',
            node: (
              <>
              <AdminCard>
                <div className="admin-card-head">
                  <h2 className="admin-card-title">
                    <Inbox size={15} />
                    <span>Recent inquiries</span>
                  </h2>
                  <Link href="/admin/messages" className="admin-stat-link" style={{ marginTop: 0 }}>
                    <span>View all</span>
                    <ArrowRight size={12} />
                  </Link>
                </div>

                {!recentMessages || recentMessages.length === 0 ? (
                  <AdminEmpty
                    icon={<Mail size={22} />}
                    action={
                      <Link href="/" target="_blank" className="admin-btn">
                        Check the contact form
                      </Link>
                    }
                  >
                    No messages received yet.
                  </AdminEmpty>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {recentMessages.map((msg: MessageItem) => (
                      <Link key={msg.id} href={`/admin/messages?id=${msg.id}`} className="admin-inquiry">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                          <strong style={{ fontSize: 13.5, color: 'var(--admin-text)' }}>{msg.name}</strong>
                          <span className="admin-feed-time">
                            <RelativeTime iso={msg.created_at} />
                          </span>
                        </div>
                        <div className="admin-feed-sub" style={{ color: 'var(--admin-accent)' }}>
                          {msg.email} {msg.subject ? `· ${msg.subject}` : ''}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </AdminCard>
              </>
            ),
          },
        ]}
      />
    </div>
  )
}
