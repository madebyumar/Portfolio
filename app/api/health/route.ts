import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || ''
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || ''
  const checks: Record<string, boolean | string> = {
    supabaseUrl: Boolean(url),
    supabaseAnonKey: Boolean(anon),
    adminEmails: Boolean(process.env.ADMIN_EMAILS?.trim()),
    siteUrl: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim()),
  }

  let dbOk = false
  if (url && anon) {
    try {
      const supabase = createClient(url, anon, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
      const { error } = await supabase.from('site_settings').select('key').limit(1)
      dbOk = !error
      if (error) checks.dbError = error.message
    } catch (error) {
      checks.dbError = error instanceof Error ? error.message : 'db_failed'
    }
  }
  checks.database = dbOk

  const ok = Boolean(checks.supabaseUrl && checks.supabaseAnonKey && dbOk)
  return NextResponse.json(
    { ok, checks, ts: new Date().toISOString() },
    { status: ok ? 200 : 503 }
  )
}
