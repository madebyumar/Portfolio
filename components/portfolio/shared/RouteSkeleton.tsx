import { Navbar } from './Navbar'

/** Shown by loading.tsx while the next page's data arrives, so a click never looks frozen. */
export function RouteSkeleton({ variant = 'page' }: { variant?: 'page' | 'article' }) {
  return (
    <>
      <Navbar />
      <main className="route-skeleton" aria-busy="true" aria-label="Loading page">
        <span className="sk-kicker" />
        <span className="sk-title" />
        <span className="sk-title short" />
        <span className="sk-line" />
        <span className="sk-line" />
        <span className="sk-line short" />
        {variant === 'page' ? <span className="sk-block" /> : null}
        {variant === 'article' ? (
          <>
            <span className="sk-line" style={{ marginTop: 36 }} />
            <span className="sk-line" />
            <span className="sk-line" />
            <span className="sk-line short" />
          </>
        ) : null}
      </main>
    </>
  )
}
