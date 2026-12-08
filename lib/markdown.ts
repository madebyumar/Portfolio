/**
 * Escape HTML, then apply a small, safe markdown subset for blog bodies.
 *
 * Supported: fenced code blocks, inline code, ## / ### / #### headings (a single `#`
 * is demoted to <h2> because the page already renders the post title as <h1>),
 * **bold**, *italic*, links (absolute https or site-relative "/path"), "- " bullet
 * lists, "1. " numbered lists, "> " blockquotes and GFM pipe tables.
 */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function slugify(text: string): string {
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

/** Split a GFM table row on unescaped pipes outside inline code. */
function splitRow(line: string): string[] {
  const cells: string[] = []
  let cur = ''
  let inCode = false
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    if (ch === '\\' && body[i + 1] === '|') {
      cur += '|'
      i++
    } else if (ch === '`') {
      inCode = !inCode
      cur += ch
    } else if (ch === '|' && !inCode) {
      cells.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  cells.push(cur.trim())
  return cells
}

// Delimiter row: "|---|:-:|", "--- | ---", or a single "| --- |" column.
const TABLE_SEP = /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?$|^\|\s*:?-+:?\s*\|$/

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
      if (line.includes('|') && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1].trim())) {
        flushPara()
        const align = splitRow(lines[i + 1]).map((c) =>
          c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : ''
        )
        const cell = (tag: 'th' | 'td', text: string, n: number) =>
          `<${tag}${align[n] ? ` style="text-align:${align[n]}"` : ''}>${inline(text, codes)}</${tag}>`
        const head = splitRow(line).map((c, n) => cell('th', c, n)).join('')
        i += 2
        const rows: string[] = []
        while (i < lines.length && lines[i].trim().includes('|')) {
          rows.push(`<tr>${splitRow(lines[i]).map((c, n) => cell('td', c, n)).join('')}</tr>`)
          i++
        }
        html.push(
          `<div class="md-table"><table><thead><tr>${head}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
        )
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

/** Drop fenced code so heading/FAQ scans never match lines inside code blocks. */
function withoutCode(md: string): string {
  return md.replace(/\r\n/g, '\n').replace(/```[\s\S]*?```/g, '')
}

/** Plain text from inline markdown (links keep their label). */
export function markdownToText(md: string): string {
  return md
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^[-*]\s+|^\d+\.\s+|^>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export interface TocItem {
  id: string
  text: string
}

/** H2 outline for an on-page table of contents. Ids match renderMarkdown's heading ids. */
export function extractToc(md?: string): TocItem[] {
  if (!md) return []
  return withoutCode(md)
    .split('\n')
    .map((l) => l.trim().match(/^#{1,2}\s+(.*)$/))
    .filter((m): m is RegExpMatchArray => Boolean(m))
    .map((m) => ({ id: slugify(escapeHtml(m[1])), text: markdownToText(m[1]) }))
}

export interface FaqItem {
  question: string
  answer: string
}

/**
 * Question/answer pairs from a visible "## FAQ" (or "Frequently asked questions") section:
 * each "### Question" heading followed by the first block of answer text (up to the next
 * blank line), so a closing call-to-action after the FAQ never leaks into the last answer.
 */
export function extractFaq(md?: string): FaqItem[] {
  if (!md) return []
  const lines = withoutCode(md).split('\n')
  const start = lines.findIndex((l) => /^##\s+(faq|faqs|frequently asked questions)\b/i.test(l.trim()))
  if (start < 0) return []

  const items: FaqItem[] = []
  let question = ''
  let answer: string[] = []
  let closed = false
  const push = () => {
    const text = markdownToText(answer.join('\n'))
    if (question && text) items.push({ question: markdownToText(question), answer: text })
  }
  for (const raw of lines.slice(start + 1)) {
    const line = raw.trim()
    if (/^##\s/.test(line)) break
    const q = line.match(/^###\s+(.*)$/)
    if (q) {
      push()
      question = q[1]
      answer = []
      closed = false
    } else if (question && !closed) {
      if (!line) closed = answer.length > 0
      else answer.push(line)
    }
  }
  push()
  return items
}
