'use client'

/** Opens the site-wide search palette (PublicPalette listens for `public:search`). */
export function SearchButton({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('public:search'))}>
      {children}
    </button>
  )
}
