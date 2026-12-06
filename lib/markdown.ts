/**
 * Escape HTML, then apply a small, safe markdown subset for blog bodies.
 *
 * Supported: fenced code blocks, inline code, ## / ### / #### headings (a single `#`
 * is demoted to <h2> because the page already renders the post title as <h1>),
 * **bold**, *italic*, links (absolute https or site-relative "/path"), "- " bullet
 * lists, "1. " numbered lists, and "> " blockquotes.
 */

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80)
}

function inline(text: string, codes: string[]): string {
  let out = text.replace(/`([^`]+)`/g, (_m, c: string) => {
    codes.push(`<code>${c}</code>`)
    return `\u0000${codes.length - 1}\u0000`
  })
  out = out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" rel="noopener noreferrer" target="_blank">$1</a>'
  )
  out = out.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '<a href="$2">$1</a>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>')
  return out
}

export function renderMarkdown(md?: string): string {
  if (!md) return ''

  const blocks: string[] = []
  const codes: string[] = []

  // 1. Pull fenced code blocks out first so nothing inside them is transformed.
  const src = escapeHtml(md.replace(/\r\n/g, '\n')).replace(
    /```([\w+-]*)\n?([\s\S]*?)```/g,
    (_m, lang: string, code: string) => {
      const cls = lang ? ` class="language-${lang}"` : ''
      blocks.push(`<pre><code${cls}>${code.replace(/\n$/, '')}</code></pre>`)
      return `\n\n\u0001${blocks.length - 1}\u0001\n\n`
    }
  )

  const html: string[] = []
  const chunks = src.split(/\n\s*\n/)

  for (const raw of chunks) {
    const chunk = raw.trim()
    if (!chunk) continue

    const blockRef = chunk.match(/^\u0001(\d+)\u0001$/)
    if (blockRef) {
      html.push(blocks[Number(blockRef[1])])
      continue
    }

    const lines = chunk.split('\n')
    let i = 0
    let para: string[] = []
    const flushPara = () => {
      if (para.length) html.push(`<p>${inline(para.join('<br />'), codes)}</p>`)
      para = []
    }

    while (i < lines.length) {
      const line = lines[i].trim()
      const heading = line.match(/^(#{1,4})\s+(.*)$/)
      if (heading) {
        flushPara()
        const level = Math.min(Math.max(heading[1].length, 2), 4)
        const text = inline(heading[2], codes)
        html.push(`<h${level} id="${slugify(heading[2])}">${text}</h${level}>`)
        i++
        continue
      }
      if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
        flushPara()
        const ordered = /^\d+\.\s+/.test(line)
        const re = ordered ? /^\d+\.\s+/ : /^[-*]\s+/
        const items: string[] = []
        while (i < lines.length && re.test(lines[i].trim())) {
          items.push(`<li>${inline(lines[i].trim().replace(re, ''), codes)}</li>`)
          i++
        }
        const tag = ordered ? 'ol' : 'ul'
        html.push(`<${tag}>${items.join('')}</${tag}>`)
        continue
      }
      if (/^&gt;\s?/.test(line)) {
        flushPara()
        const quote: string[] = []
        while (i < lines.length && /^&gt;\s?/.test(lines[i].trim())) {
          quote.push(lines[i].trim().replace(/^&gt;\s?/, ''))
          i++
        }
        html.push(`<blockquote><p>${inline(quote.join('<br />'), codes)}</p></blockquote>`)
        continue
      }
      para.push(line)
      i++
    }
    flushPara()
  }

  return html
    .join('\n')
    .replace(/\u0000(\d+)\u0000/g, (_m, n: string) => codes[Number(n)])
}
