import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isAllowedAdminEmail } from '@/lib/auth/admin'
import { getSiteOps } from '@/lib/site-ops'

export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user || !isAllowedAdminEmail(user.email)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const ops = await getSiteOps()
  const cutoff = new Date(Date.now() - ops.analyticsRetentionDays * 24 * 60 * 60 * 1000).toISOString()

  const [visits, events, heats] = await Promise.all([
    supabase.from('page_visits').delete().lt('created_at', cutoff),
    supabase.from('analytics_events').delete().lt('created_at', cutoff),
    supabase.from('heatmap_events').delete().lt('created_at', cutoff),
  ])

  if (visits.error || events.error || heats.error) {
    return NextResponse.json(
      { error: visits.error?.message || events.error?.message || heats.error?.message },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true, cutoff, retentionDays: ops.analyticsRetentionDays })
}
