import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { clientIp, rateLimit } from '@/lib/rate-limit'

export async function POST(request: Request) {
  try {
    const ip = clientIp(request)
    const limited = rateLimit(`heatmap:${ip}`, 120, 60_000)
    if (!limited.ok) return NextResponse.json({ ok: true, skipped: 'rate_limit' })

    const body: unknown = await request.json().catch(() => null)
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const fields = body as Record<string, unknown>
    const eventType = fields.eventType === 'scroll' ? 'scroll' : fields.eventType === 'click' ? 'click' : null
    const path = typeof fields.path === 'string' ? fields.path.trim().slice(0, 300) : ''
    if (!eventType || !path.startsWith('/') || path.startsWith('/admin')) {
      return NextResponse.json({ ok: true, skipped: 'invalid' })
    }

    const sessionId =
      typeof fields.sessionId === 'string' ? fields.sessionId.trim().slice(0, 80) : null
    const xPct = typeof fields.xPct === 'number' ? Math.min(100, Math.max(0, fields.xPct)) : null
    const yPct = typeof fields.yPct === 'number' ? Math.min(100, Math.max(0, fields.yPct)) : null
    const scrollPct =
      typeof fields.scrollPct === 'number' ? Math.min(100, Math.max(0, fields.scrollPct)) : null
    const viewportW = typeof fields.viewportW === 'number' ? Math.round(fields.viewportW) : null
    const viewportH = typeof fields.viewportH === 'number' ? Math.round(fields.viewportH) : null

    const supabase = await createClient()
    const { error } = await supabase.from('heatmap_events').insert([
      {
        event_type: eventType,
        path,
        session_id: sessionId,
        x_pct: xPct,
        y_pct: yPct,
        scroll_pct: scrollPct,
        viewport_w: viewportW,
        viewport_h: viewportH,
      },
    ])

    if (error) {
      console.error('Heatmap insert failed:', error)
      return NextResponse.json({ error: 'Unable to record' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Heatmap failed:', error)
    return NextResponse.json({ error: 'Unable to process' }, { status: 500 })
  }
}
