/**
 * Attribute-driven micro-interactions for the public site. Server components opt in with
 * data attributes, so none of them need to ship their own client JavaScript:
 *
 *  data-count        count the number in the element's text up from 0 when it scrolls into view
 *  data-tilt         3D tilt toward the pointer, with a spotlight that follows it (--mx / --my)
 *  data-scroll-line  sets --progress (0 to 1) as the element scrolls through the viewport
 *  .case-link, [data-ripple]  ink ripple on touch devices
 *  data-track        send an analytics event on click (data-track-source optional)
 *
 * Plus a custom cursor on fine pointers, a "come back" tab title and a console note.
 * Returns a cleanup function.
 */
export function setupInteractions(): () => void {
  const cleanups: Array<() => void> = []
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  // ── Analytics clicks declared in markup: data-track="event" data-track-source="where" ──
  {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]')
      if (!el?.dataset.track) return
      const name = el.dataset.track
      const source = el.dataset.trackSource
      void import('@/lib/analytics/consent').then(({ trackEvent }) => trackEvent(name, source ? { source } : undefined))
    }
    document.addEventListener('click', onClick)
    cleanups.push(() => document.removeEventListener('click', onClick))
  }

  // ── Count-up ──
  if (!reduced) {
    const counted = new WeakSet<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          io.unobserve(entry.target)
          countUp(entry.target as HTMLElement)
        }
      },
      { threshold: 0.4 }
    )
    const scan = () => {
      document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        if (counted.has(el)) return
        counted.add(el)
        io.observe(el)
      })
    }
    scan()
    let pending = 0
    const mo = new MutationObserver(() => {
      if (!pending) pending = requestAnimationFrame(() => {
        pending = 0
        scan()
      })
    })
    mo.observe(document.body, { childList: true, subtree: true })
    cleanups.push(() => {
      io.disconnect()
      mo.disconnect()
      if (pending) cancelAnimationFrame(pending)
    })
  }

  // ── Tilt + spotlight ──
  if (finePointer && !reduced) {
    let active: HTMLElement | null = null
    const reset = (el: HTMLElement) => {
      el.style.removeProperty('--tilt-x')
      el.style.removeProperty('--tilt-y')
      el.classList.remove('is-tilting')
    }
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-tilt]') || null
      if (active && active !== el) reset(active)
      active = el
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      el.classList.add('is-tilting')
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
      el.style.setProperty('--tilt-x', `${((0.5 - y) * 6).toFixed(2)}deg`)
      el.style.setProperty('--tilt-y', `${((x - 0.5) * 6).toFixed(2)}deg`)
    }
    const onLeave = () => {
      if (active) reset(active)
      active = null
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    cleanups.push(() => {
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    })
  }

  // ── Scroll-linked progress (timeline line) ──
  {
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      // Queried each frame (cheap) so pages reached by client navigation are covered too.
      document.querySelectorAll<HTMLElement>('[data-scroll-line]').forEach((el) => {
        const r = el.getBoundingClientRect()
        const p = (vh * 0.65 - r.top) / Math.max(1, r.height)
        el.style.setProperty('--progress', String(Math.min(1, Math.max(0, p))))
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    cleanups.push(() => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    })
  }

  // ── Ripple on touch ──
  if (!finePointer && !reduced) {
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('.case-link, [data-ripple], .mobile-cta a')
      if (!el) return
      const r = el.getBoundingClientRect()
      const dot = document.createElement('span')
      dot.className = 'ripple-dot'
      const size = Math.max(r.width, r.height) * 2
      dot.style.width = dot.style.height = `${size}px`
      dot.style.left = `${e.clientX - r.left - size / 2}px`
      dot.style.top = `${e.clientY - r.top - size / 2}px`
      el.appendChild(dot)
      dot.addEventListener('animationend', () => dot.remove(), { once: true })
    }
    document.addEventListener('pointerdown', onDown, { passive: true })
    cleanups.push(() => document.removeEventListener('pointerdown', onDown))
  }

  // ── Custom cursor ──
  if (finePointer && !reduced) {
    const dot = document.createElement('div')
    const ring = document.createElement('div')
    dot.className = 'cursor-dot'
    ring.className = 'cursor-ring'
    dot.setAttribute('aria-hidden', 'true')
    ring.setAttribute('aria-hidden', 'true')
    document.body.append(dot, ring)
    document.documentElement.classList.add('has-cursor')
    let x = -100
    let y = -100
    let rx = -100
    let ry = -100
    let raf = 0
    const loop = () => {
      rx += (x - rx) * 0.2
      ry += (y - ry) * 0.2
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(loop) : 0
    }
    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const t = e.target as Element | null
      const interactive = t?.closest('a, button, [role="button"], input, textarea, select, label, [data-tilt]')
      ring.classList.toggle('is-hover', Boolean(interactive))
      document.documentElement.classList.remove('cursor-out')
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const onOut = () => document.documentElement.classList.add('cursor-out')
    const onDown = () => ring.classList.add('is-down')
    const onUp = () => ring.classList.remove('is-down')
    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onOut)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('pointerup', onUp)
    cleanups.push(() => {
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onOut)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerup', onUp)
      if (raf) cancelAnimationFrame(raf)
      dot.remove()
      ring.remove()
      document.documentElement.classList.remove('has-cursor', 'cursor-out')
    })
  }

  // ── "Come back" tab title ──
  {
    let original = document.title
    const onVisibility = () => {
      if (document.hidden) {
        original = document.title
        document.title = '👋 Come back! · Umar Shoaib'
      } else if (document.title.startsWith('👋')) {
        document.title = original
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    cleanups.push(() => {
      document.removeEventListener('visibilitychange', onVisibility)
      if (document.title.startsWith('👋')) document.title = original
    })
  }

  // ── Console note for curious developers (once per page load) ──
  const flagged = window as Window & { __umarHello?: boolean }
  if (!flagged.__umarHello) {
    flagged.__umarHello = true
    console.log(
      '%cHey, developer 👋%c\nLike what you see under the hood? I build things like this for clients.\nSay hi: /hire',
      'font: 700 16px system-ui; color: #a3e635',
      'font: 13px system-ui; color: inherit'
    )
  }

  return () => cleanups.forEach((fn) => fn())
}

/** Animates the first number in the element's text from 0, keeping any prefix/suffix ("$", "+", "%"). */
function countUp(el: HTMLElement) {
  const original = el.textContent || ''
  const match = original.match(/(\d[\d,]*(?:\.\d+)?)/)
  if (!match || match.index === undefined) return
  const raw = match[1]
  const target = Number(raw.replace(/,/g, ''))
  if (!Number.isFinite(target) || target === 0) return
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0
  const before = original.slice(0, match.index)
  const after = original.slice(match.index + raw.length)
  const useCommas = raw.includes(',')
  const duration = Math.min(1800, 700 + target * 8)
  const start = performance.now()
  el.style.fontVariantNumeric = 'tabular-nums'
  // Write into the existing text node so observers watching childList aren't triggered every frame.
  const node = el.childNodes.length === 1 && el.firstChild?.nodeType === Node.TEXT_NODE ? (el.firstChild as Text) : null
  if (!node) return
  const write = (text: string) => {
    node.data = text
  }
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / duration)
    const eased = 1 - Math.pow(1 - t, 3)
    const value = target * eased
    let text = value.toFixed(decimals)
    if (useCommas) text = Number(text).toLocaleString('en-US', { minimumFractionDigits: decimals })
    write(before + text + after)
    if (t < 1) requestAnimationFrame(frame)
    else write(original)
  }
  requestAnimationFrame(frame)
}
