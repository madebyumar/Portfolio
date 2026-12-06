export function parseUserAgent(ua: string): {
  device: 'mobile' | 'tablet' | 'desktop' | 'unknown'
  browser: string
  os: string
} {
  const value = ua || ''
  const lower = value.toLowerCase()

  let device: 'mobile' | 'tablet' | 'desktop' | 'unknown' = 'desktop'
  if (/ipad|tablet/.test(lower)) device = 'tablet'
  else if (/mobi|iphone|android/.test(lower)) device = 'mobile'
  else if (!value) device = 'unknown'

  let browser = 'Other'
  if (/edg\//i.test(value)) browser = 'Edge'
  else if (/chrome|crios/i.test(value) && !/edg\//i.test(value)) browser = 'Chrome'
  else if (/firefox|fxios/i.test(value)) browser = 'Firefox'
  else if (/safari/i.test(value) && !/chrome|crios|android/i.test(value)) browser = 'Safari'
  else if (/opr\//i.test(value)) browser = 'Opera'

  let os = 'Other'
  if (/windows/i.test(value)) os = 'Windows'
  else if (/android/i.test(value)) os = 'Android'
  else if (/iphone|ipad|ios/i.test(value)) os = 'iOS'
  else if (/mac os|macintosh/i.test(value)) os = 'macOS'
  else if (/linux/i.test(value)) os = 'Linux'

  return { device, browser, os }
}

export function screenBucket(width: number | null | undefined): string | null {
  if (!width || !Number.isFinite(width)) return null
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States',
  GB: 'United Kingdom',
  PK: 'Pakistan',
  IN: 'India',
  AE: 'United Arab Emirates',
  SA: 'Saudi Arabia',
  CA: 'Canada',
  AU: 'Australia',
  DE: 'Germany',
  FR: 'France',
  NL: 'Netherlands',
  SG: 'Singapore',
  MY: 'Malaysia',
  BD: 'Bangladesh',
  TR: 'Turkey',
  BR: 'Brazil',
  JP: 'Japan',
  KR: 'South Korea',
  CN: 'China',
  LO: 'Local / Unknown',
}

export function countryNameFromCode(code: string | null | undefined): string | null {
  if (!code) return null
  const upper = code.toUpperCase()
  return COUNTRY_NAMES[upper] || upper
}
