import React from 'react'

/**
 * Renders text as masked words that slide up one after another when the parent
 * reveal fires (the element carries data-reveal, so AnimationProvider adds .rv-in).
 * Screen readers get the plain sentence through aria-label.
 */
export function SplitText({
  text,
  as: Tag = 'span',
  className,
  style,
  id,
}: {
  text: string
  as?: 'span' | 'h1' | 'h2' | 'h3'
  className?: string
  style?: React.CSSProperties
  id?: string
}) {
  const words = text.split(/\s+/).filter(Boolean)
  return (
    <Tag id={id} className={`split${className ? ` ${className}` : ''}`} style={style} aria-label={text} data-reveal>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="split-mask" aria-hidden="true">
            <span className="split-word" style={{ '--i': i } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  )
}

/** Just the masked words, for headings that already carry data-reveal (give the heading aria-label). */
export function SplitWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean)
  return (
    <>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span className="split-mask" aria-hidden="true">
            <span className="split-word" style={{ '--i': i } as React.CSSProperties}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  )
}
