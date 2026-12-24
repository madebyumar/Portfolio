'use client'

/** "Scroll" hint under the hero; jumps to the next section. */
export function HeroScrollButton() {
  return (
    <button
      type="button"
      data-magnetic
      className="hero-scroll-btn"
      onClick={() => {
        const target = document.getElementById('about-strip') || document.getElementById('services')
        if (target) target.scrollIntoView({ behavior: 'smooth' })
        else window.scrollTo({ top: window.innerHeight * 0.9, behavior: 'smooth' })
      }}
      title="Scroll down to explore"
      style={{ position: 'absolute', bottom: '28px', left: '40px' }}
    >
      <span>SCROLL</span>
      <span className="scroll-arrow">↓</span>
    </button>
  )
}
