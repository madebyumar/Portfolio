'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Bold, Code, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, SquareCode } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { adminToast } from './feedback'
import { AdminMediaPicker, mediaDisplayName, uploadToMedia } from './media-picker'

type Edit = { text: string; selStart: number; selEnd: number }

function applyWrap(value: string, start: number, end: number, before: string, after = before, fallback = 'text'): Edit {
  const selected = value.slice(start, end) || fallback
  const text = value.slice(0, start) + before + selected + after + value.slice(end)
  return { text, selStart: start + before.length, selEnd: start + before.length + selected.length }
}

function applyLinePrefix(value: string, start: number, end: number, prefix: (i: number) => string): Edit {
  const lineStart = value.lastIndexOf('\n', start - 1) + 1
  const lineEndIdx = value.indexOf('\n', end)
  const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx
  const block = value.slice(lineStart, lineEnd)
  const lines = block.split('\n')
  const allPrefixed = lines.every((l, i) => l.startsWith(prefix(i)))
  const next = lines.map((l, i) => (allPrefixed ? l.slice(prefix(i).length) : prefix(i) + l)).join('\n')
  const text = value.slice(0, lineStart) + next + value.slice(lineEnd)
  return { text, selStart: lineStart, selEnd: lineStart + next.length }
}

function insertAt(value: string, start: number, end: number, snippet: string): Edit {
  const text = value.slice(0, start) + snippet + value.slice(end)
  return { text, selStart: start + snippet.length, selEnd: start + snippet.length }
}

/**
 * Formatting toolbar for a markdown textarea, plus Ctrl+B / I / K shortcuts
 * and paste/drop image upload. Spread `textareaProps` onto the textarea.
 */
export function useMarkdownEditor(
  textareaRef: React.RefObject<HTMLTextAreaElement | null>,
  value: string,
  onChange: (next: string) => void
) {
  const supabase = useMemo(() => createClient(), [])
  const [pickerOpen, setPickerOpen] = useState(false)
  const [uploads, setUploads] = useState(0)
  const valueRef = useRef(value)
  useEffect(() => {
    valueRef.current = value
  })

  const commit = (edit: Edit) => {
    onChange(edit.text)
    requestAnimationFrame(() => {
      const el = textareaRef.current
      if (!el) return
      el.focus()
      el.setSelectionRange(edit.selStart, edit.selEnd)
    })
  }

  const sel = () => {
    const el = textareaRef.current
    return { start: el?.selectionStart ?? value.length, end: el?.selectionEnd ?? value.length }
  }

  const actions = {
    bold: () => {
      const { start, end } = sel()
      commit(applyWrap(value, start, end, '**', '**', 'bold text'))
    },
    italic: () => {
      const { start, end } = sel()
      commit(applyWrap(value, start, end, '_', '_', 'italic text'))
    },
    code: () => {
      const { start, end } = sel()
      commit(applyWrap(value, start, end, '`', '`', 'code'))
    },
    codeBlock: () => {
      const { start, end } = sel()
      commit(applyWrap(value, start, end, '\n```ts\n', '\n```\n', '// code'))
    },
    link: () => {
      const { start, end } = sel()
      const label = value.slice(start, end) || 'link text'
      const snippet = `[${label}](https://)`
      const text = value.slice(0, start) + snippet + value.slice(end)
      const urlStart = start + label.length + 3
      commit({ text, selStart: urlStart, selEnd: urlStart + 8 })
    },
    h2: () => {
      const { start, end } = sel()
      commit(applyLinePrefix(value, start, end, () => '## '))
    },
    h3: () => {
      const { start, end } = sel()
      commit(applyLinePrefix(value, start, end, () => '### '))
    },
    quote: () => {
      const { start, end } = sel()
      commit(applyLinePrefix(value, start, end, () => '> '))
    },
    ul: () => {
      const { start, end } = sel()
      commit(applyLinePrefix(value, start, end, () => '- '))
    },
    ol: () => {
      const { start, end } = sel()
      commit(applyLinePrefix(value, start, end, (i) => `${i + 1}. `))
    },
    hr: () => {
      const { start, end } = sel()
      commit(insertAt(value, start, end, '\n\n---\n\n'))
    },
    image: () => setPickerOpen(true),
  }

  const insertImage = (url: string, alt: string) => {
    const { start, end } = sel()
    commit(insertAt(value, start, end, `![${alt}](${url})`))
  }

  const uploadFiles = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith('image/'))
    if (!images.length) return false
    setUploads((n) => n + images.length)
    // Insert placeholders right away so the writer sees something happen.
    let current = value
    const { start, end } = sel()
    const tokens = images.map((f, i) => `![Uploading ${f.name || 'image'}…](uploading-${Date.now()}-${i})`)
    current = current.slice(0, start) + tokens.join('\n') + current.slice(end)
    onChange(current)
    const results = await Promise.all(images.map((f) => uploadToMedia(supabase, f)))
    setUploads((n) => n - images.length)
    // The writer may have kept typing while uploads ran: patch the latest text.
    current = valueRef.current.includes(tokens[0]) ? valueRef.current : current
    results.forEach((res, i) => {
      const alt = (images[i].name || 'image').replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ')
      current = current.replace(tokens[i], res.url ? `![${alt}](${res.url})` : '')
      if (res.error) adminToast(res.error, 'err')
    })
    onChange(current)
    if (results.some((r) => r.url)) adminToast('Image uploaded and inserted')
    return true
  }

  const textareaProps = {
    onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (!(e.ctrlKey || e.metaKey)) return
      const key = e.key.toLowerCase()
      if (key === 'b') {
        e.preventDefault()
        actions.bold()
      } else if (key === 'i') {
        e.preventDefault()
        actions.italic()
      } else if (key === 'k') {
        e.preventDefault()
        e.stopPropagation()
        actions.link()
      }
    },
    onPaste: (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const files = Array.from(e.clipboardData.files || [])
      if (files.some((f) => f.type.startsWith('image/'))) {
        e.preventDefault()
        void uploadFiles(files)
      }
    },
    onDrop: (e: React.DragEvent<HTMLTextAreaElement>) => {
      const files = Array.from(e.dataTransfer.files || [])
      if (files.some((f) => f.type.startsWith('image/'))) {
        e.preventDefault()
        void uploadFiles(files)
      }
    },
  }

  const toolbar = (
    <div className="admin-md-toolbar" role="toolbar" aria-label="Formatting">
      <ToolButton label="Heading (H2)" onClick={actions.h2}>
        <Heading2 size={15} />
      </ToolButton>
      <ToolButton label="Subheading (H3)" onClick={actions.h3}>
        <Heading3 size={15} />
      </ToolButton>
      <span className="admin-md-sep" />
      <ToolButton label="Bold (Ctrl+B)" onClick={actions.bold}>
        <Bold size={15} />
      </ToolButton>
      <ToolButton label="Italic (Ctrl+I)" onClick={actions.italic}>
        <Italic size={15} />
      </ToolButton>
      <ToolButton label="Link (Ctrl+K)" onClick={actions.link}>
        <Link2 size={15} />
      </ToolButton>
      <span className="admin-md-sep" />
      <ToolButton label="Bulleted list" onClick={actions.ul}>
        <List size={15} />
      </ToolButton>
      <ToolButton label="Numbered list" onClick={actions.ol}>
        <ListOrdered size={15} />
      </ToolButton>
      <ToolButton label="Quote" onClick={actions.quote}>
        <Quote size={15} />
      </ToolButton>
      <span className="admin-md-sep" />
      <ToolButton label="Inline code" onClick={actions.code}>
        <Code size={15} />
      </ToolButton>
      <ToolButton label="Code block" onClick={actions.codeBlock}>
        <SquareCode size={15} />
      </ToolButton>
      <ToolButton label="Divider" onClick={actions.hr}>
        <Minus size={15} />
      </ToolButton>
      <ToolButton label="Insert image" onClick={actions.image}>
        <ImagePlus size={15} />
      </ToolButton>
      <span className="admin-md-hint">{uploads ? `Uploading ${uploads} image${uploads > 1 ? 's' : ''}…` : 'Paste or drop images to upload'}</span>
      <AdminMediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(f) => insertImage(f.url, mediaDisplayName(f.name).replace(/\.[a-z0-9]+$/i, ''))}
      />
    </div>
  )

  return { toolbar, textareaProps }
}

function ToolButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="admin-md-btn"
      title={label}
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
