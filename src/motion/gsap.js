import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Flip from 'gsap/Flip'

// Single registration point for GSAP + free plugins bundled with gsap.
gsap.registerPlugin(ScrollTrigger, Flip)

if (typeof window !== 'undefined') {
  // Mobile browsers resize their viewport when the URL bar hides; ignore that
  // so pinned/scrubbed triggers do not jump.
  ScrollTrigger.config({ ignoreMobileResize: true })

  // Recalculate trigger positions once webfonts and the page have settled.
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
}

/** True when the visitor asked the system to reduce motion. */
export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export { gsap, ScrollTrigger, Flip }
