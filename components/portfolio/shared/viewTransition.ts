type Router = { push: (href: string) => void }
type VTDocument = Document & { startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> } }
type VTWindow = Window & { __projectMorph?: boolean }

/** True while a card-to-cover morph is running, so the case-study cover skips its own wipe-in. */
export function isProjectMorphing(): boolean {
  return typeof window !== 'undefined' && Boolean((window as VTWindow).__projectMorph)
}

/**
 * Navigates to a case study, morphing the clicked card image into the cover image.
 * Falls back to a normal navigation without View Transitions, with modifier keys or reduced motion.
 */
export function morphToProject(
  e: React.MouseEvent<HTMLAnchorElement>,
  router: Router,
  href: string,
  slug: string,
  source: HTMLElement | null,
  title?: HTMLElement | null
) {
  const doc = document as VTDocument
  if (
    !doc.startViewTransition ||
    !source ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    e.button !== 0 ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return
  }
  e.preventDefault()
  const name = `project-${slug}`
  source.style.viewTransitionName = name
  if (title) title.style.viewTransitionName = `project-title-${slug}`
  const win = window as VTWindow
  win.__projectMorph = true

  const transition = doc.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        router.push(href)
        const started = performance.now()
        const check = () => {
          const cover = document.querySelector<HTMLElement>('.case-cover')
          if ((cover && window.location.pathname === href) || performance.now() - started > 2500) {
            source.style.viewTransitionName = ''
            if (title) title.style.viewTransitionName = ''
            window.scrollTo(0, 0)
            resolve()
          } else {
            requestAnimationFrame(check)
          }
        }
        requestAnimationFrame(check)
      })
  )
  transition.finished.finally(() => {
    win.__projectMorph = false
  })
}
