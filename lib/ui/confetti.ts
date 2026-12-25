/**
 * A short, light confetti burst for a real success moment (contact form sent).
 * Canvas-based, ~1.6s, removes itself, and does nothing with reduced motion.
 */
export function celebrate() {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10002'
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    canvas.remove()
    return
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const W = window.innerWidth
  const H = window.innerHeight
  canvas.width = W * dpr
  canvas.height = H * dpr
  ctx.scale(dpr, dpr)
  const styles = getComputedStyle(document.documentElement)
  const colors = [styles.getPropertyValue('--accent').trim() || '#d4ff3f', styles.getPropertyValue('--ink').trim() || '#f2f0e8', '#ffffff']
  const pieces = Array.from({ length: 90 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * 120,
    y: H * 0.55,
    vx: (Math.random() - 0.5) * 11,
    vy: -Math.random() * 13 - 6,
    w: 5 + Math.random() * 5,
    h: 8 + Math.random() * 6,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    c: colors[Math.floor(Math.random() * colors.length)],
  }))
  const start = performance.now()
  const frame = (now: number) => {
    const t = now - start
    ctx.clearRect(0, 0, W, H)
    ctx.globalAlpha = Math.max(0, 1 - t / 1600)
    for (const p of pieces) {
      p.vy += 0.38
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.r += p.vr
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.r)
      ctx.fillStyle = p.c
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    }
    if (t < 1600) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
