import { ImageResponse } from 'next/og'

/** 1200x630 PNG: the size Facebook, LinkedIn, X and WhatsApp all render. */
export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = 'image/png'

interface OgCardProps {
  /** Small label above the title, e.g. "BLOG · LARAVEL". */
  eyebrow: string
  title: string
  subtitle?: string
  /** Up to 5 short chips shown under the subtitle. */
  chips?: string[]
  /** Optional screenshot (data URL from loadOgImage) shown on the right. */
  image?: string
}

/**
 * Fetches an image for a social card and returns it as a data URL, or undefined when it
 * can't be used (missing, too big, or a format the renderer doesn't support), so the card
 * falls back to text only instead of failing.
 */
export async function loadOgImage(src: string | undefined, siteUrl: string): Promise<string | undefined> {
  if (!src) return undefined
  try {
    const url = new URL(src, siteUrl).toString()
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) })
    if (!res.ok) return undefined
    const type = (res.headers.get('content-type') || '').split(';')[0].trim()
    if (!['image/png', 'image/jpeg', 'image/gif'].includes(type)) return undefined
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.byteLength > 4_000_000) return undefined
    return `data:${type};base64,${buf.toString('base64')}`
  } catch {
    return undefined
  }
}

function clamp(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

/** Shared social-preview card so every page gets a consistent, readable PNG. */
export function renderOgCard({ eyebrow, title, subtitle, chips = [], image }: OgCardProps) {
  const heading = clamp(title, 90)
  const titleSize = image ? (heading.length > 40 ? 46 : 54) : heading.length > 60 ? 58 : 68

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #0B0E14 0%, #121a2a 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 40, height: 4, background: '#C8F560' }} />
          <div style={{ fontSize: 24, letterSpacing: 3, color: '#C8F560', textTransform: 'uppercase' }}>
            {clamp(eyebrow, 48)}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
          <div style={{ fontSize: titleSize, fontWeight: 800, lineHeight: 1.1, letterSpacing: -1 }}>
            {heading}
          </div>
          {subtitle ? (
            <div style={{ fontSize: 30, lineHeight: 1.35, color: '#A3A9B5' }}>{clamp(subtitle, image ? 100 : 140)}</div>
          ) : null}
          {chips.length ? (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {chips.slice(0, image ? 3 : 5).map((chip) => (
                <div
                  key={chip}
                  style={{
                    fontSize: 22,
                    padding: '8px 20px',
                    borderRadius: 999,
                    border: '1px solid #2A3344',
                    background: '#12161F',
                    color: '#C5CAD3',
                  }}
                >
                  {clamp(chip, 24)}
                </div>
              ))}
            </div>
          ) : null}
        </div>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
            <img
              src={image}
              width={460}
              height={300}
              style={{ width: 460, height: 300, objectFit: 'cover', borderRadius: 16, border: '2px solid #2A3344' }}
            />
          ) : null}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #1E2633',
            paddingTop: 28,
            fontSize: 26,
          }}
        >
          <div style={{ display: 'flex', fontWeight: 700 }}>Umar Shoaib</div>
          <div style={{ display: 'flex', color: '#8A8F98' }}>Full-Stack &amp; AI Engineer · umarshoaib.com</div>
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
