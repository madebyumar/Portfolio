import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { clientIp, rateLimit } from '@/lib/rate-limit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const ip = clientIp(request)
    const limited = rateLimit(`newsletter:${ip}`, 5, 60_000)
    if (!limited.ok) {
      return NextResponse.json({ error: 'Too many attempts. Please try again shortly.' }, { status: 429 })
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
    if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })

    // Honeypot: bots fill the hidden field.
    if (typeof body.company === 'string' && body.company.trim()) return NextResponse.json({ ok: true })

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const source = typeof body.source === 'string' ? body.source.trim().slice(0, 60) : 'site'
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
    }

    const supabase = await createClient()
    const { error } = await supabase.from('newsletter_subscribers').insert([{ email, source }])

    if (!error) return NextResponse.json({ ok: true })
    // Already subscribed (unique email) counts as success.
    if (error.code === '23505') return NextResponse.json({ ok: true })

    // Table not created yet: keep the signup by dropping it into the inbox instead.
    if (error.code === '42P01' || error.code === 'PGRST205' || /does not exist|schema cache/i.test(error.message)) {
      const { error: fallbackError } = await supabase.from('contact_messages').insert([
        {
          name: 'Newsletter signup',
          email,
          subject: 'Newsletter subscription',
          message: `Please add ${email} to the newsletter (signed up from: ${source}).`,
          status: 'new',
          is_read: false,
        },
      ])
      if (!fallbackError) return NextResponse.json({ ok: true })
      console.error('Newsletter fallback insert failed:', fallbackError)
    } else {
      console.error('Newsletter insert failed:', error)
    }
    return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 500 })
  } catch (err) {
    console.error('Newsletter request failed:', err)
    return NextResponse.json({ error: 'Could not subscribe right now.' }, { status: 500 })
  }
}
