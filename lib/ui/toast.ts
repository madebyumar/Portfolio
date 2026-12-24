/**
 * One small toast at the bottom of the screen for quick confirmations ("Link copied").
 * A single live region is reused, so screen readers announce each message once.
 */
let timer: number | undefined

export function showToast(message: string, ms = 2000) {
  if (typeof document === 'undefined') return
  let el = document.getElementById('site-toast')
  if (!el) {
    el = document.createElement('div')
    el.id = 'site-toast'
    el.className = 'site-toast'
    el.setAttribute('role', 'status')
    el.setAttribute('aria-live', 'polite')
    document.body.appendChild(el)
  }
  el.textContent = message
  el.classList.remove('is-shown')
  void el.offsetWidth
  el.classList.add('is-shown')
  window.clearTimeout(timer)
  timer = window.setTimeout(() => el?.classList.remove('is-shown'), ms)
}
