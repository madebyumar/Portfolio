import { createClient as createSupabaseJsClient } from '@supabase/supabase-js'
import { getSupabaseAnonKey, getSupabaseUrl } from '@/lib/env'

export interface SiteOps {
  maintenanceMode: boolean
  gaMeasurementId: string
  plausibleDomain: string
  bookingUrl: string
  analyticsRetentionDays: number
  cvUrl: string
  /** Short line shown as a badge in the hero, e.g. "Booking projects from February". Empty hides it. */
  availability: string
  /** One client per line: "Name" or "Name | https://logo-url". */
  clients: string
}

export interface ClientLogo {
  name: string
  logo?: string
}

/** Parses the admin "clients" textarea into names and optional logo URLs. */
export function parseClients(value: string): ClientLogo[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 24)
    .map((line) => {
      const [name, logo] = line.split('|').map((part) => part.trim())
      return { name, logo: logo && /^https?:\/\//.test(logo) ? logo : undefined }
    })
    .filter((c) => c.name)
}

export const DEFAULT_SITE_OPS: SiteOps = {
  maintenanceMode: false,
  gaMeasurementId: '',
  plausibleDomain: '',
  bookingUrl: '',
  analyticsRetentionDays: 90,
  cvUrl: '',
  availability: '',
  clients: '',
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
    availability: typeof raw.availability === 'string' ? raw.availability.trim().slice(0, 80) : '',
    clients: typeof raw.clients === 'string' ? raw.clients.slice(0, 4000) : '',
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
