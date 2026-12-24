import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { clientIp, rateLimit } from '@/lib/rate-limit'
import { parseUserAgent } from '@/lib/analytics/ua'

const ALLOWED = new Set([
  'hire_cta',
  'contact_submit',
  'chat_open',
  'whatsapp_click',
  'email_click',
  'cv_download',
  'github_click',
  'linkedin_click',
  'booking_click',
  'share_click',
  'newsletter_signup',
  'post_feedback',
])

export async function POST(request: Request) {
  try {
    const ip = clientIp(request)
    const limited = rateLimit(`event:${ip}`, 60, 60_000)
    if (!limited.ok) return NextResponse.json({ ok: true, skipped: 'rate_limit' })

    const body: unknown = await request.json().catch(() => null)
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const fields = body as Record<string, unknown>
    const eventName = typeof fields.eventName === 'string' ? fields.eventName.trim() : ''
    if (!ALLOWED.has(eventName)) {
      return NextResponse.json({ error: 'Unknown event' }, { status: 400 })
    }

    const path = typeof fields.path === 'string' ? fields.path.trim().slice(0, 300) : null
    const sessionId =
      typeof fields.sessionId === 'string' ? fields.sessionId.trim().slice(0, 80) : null
    const meta =
      fields.meta && typeof fields.meta === 'object' && !Array.isArray(fields.meta)
        ? fields.meta
        : {}
    const ua = parseUserAgent(request.headers.get('user-agent') || '')

    const supabase = await createClient()
    const { error } = await supabase.from('analytics_events').insert([
      {
        event_name: eventName,
        path,
        session_id: sessionId,
        meta,
        device: ua.device,
      },
    ])

    if (error) {
      console.error('Event insert failed:', error)
      return NextResponse.json({ error: 'Unable to record event' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Event tracking failed:', error)
    return NextResponse.json({ error: 'Unable to process event' }, { status: 500 })
  }
}
