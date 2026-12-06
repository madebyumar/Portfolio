import { createClient as createSupabaseJsClient } from '@supabase/supabase-js'
import { getSupabaseAnonKey, getSupabaseUrl } from '@/lib/env'

export interface SiteOps {
  maintenanceMode: boolean
  gaMeasurementId: string
  plausibleDomain: string
  bookingUrl: string
  analyticsRetentionDays: number
  cvUrl: string
}

export const DEFAULT_SITE_OPS: SiteOps = {
  maintenanceMode: false,
  gaMeasurementId: '',
  plausibleDomain: '',
  bookingUrl: '',
  analyticsRetentionDays: 90,
  cvUrl: '',
}

export function asSiteOps(value: unknown): SiteOps {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULT_SITE_OPS }
  const raw = value as Record<string, unknown>
  return {
    maintenanceMode: raw.maintenanceMode === true,
    gaMeasurementId: typeof raw.gaMeasurementId === 'string' ? raw.gaMeasurementId.trim() : '',
    plausibleDomain: typeof raw.plausibleDomain === 'string' ? raw.plausibleDomain.trim() : '',
    bookingUrl: typeof raw.bookingUrl === 'string' ? raw.bookingUrl.trim() : '',
    analyticsRetentionDays: Math.min(
      365,
      Math.max(7, Number(raw.analyticsRetentionDays) || DEFAULT_SITE_OPS.analyticsRetentionDays)
    ),
    cvUrl: typeof raw.cvUrl === 'string' ? raw.cvUrl.trim() : '',
  }
}

export async function getSiteOps(): Promise<SiteOps> {
  try {
    const supabase = createSupabaseJsClient(getSupabaseUrl(), getSupabaseAnonKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'site_ops')
      .maybeSingle()
    if (error || !data?.value) return { ...DEFAULT_SITE_OPS }
    return asSiteOps(data.value)
  } catch {
    return { ...DEFAULT_SITE_OPS }
  }
}
