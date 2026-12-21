import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

/**
 * Smooth scrolling (Lenis) wired into GSAP's ticker + ScrollTrigger.
 *
 * - Wheel AND touch scrolling are interpolated (lerp) so the scroll-driven
 *   text/rail/hero effects feel fluid on desktop and mobile alike. Nested
 *   native scrollers (the mobile project carousel, the open mobile menu) opt
 *   out with `data-lenis-prevent-touch` so their swipe/scroll stays native.
 * - Same-page anchor links are driven through Lenis (with the CSS
 *   scroll-padding-top offset) so navigation lands at the exact same position
 *   as native scrolling did; the URL hash is kept in sync.
 * - `prefers-reduced-motion: reduce` skips Lenis entirely: native instant
 *   scrolling, no smoothing loop.
 */

let lenis = null
let initialized = false
let rafCallback = null
let clickHandler = null
let popHandler = null

/** Current Lenis instance (or null when reduced motion / not initialised). */
export function getLenis() {
  return lenis
}

/** True while the Lenis smoothing loop is driving the page. */
export function hasSmoothScroll() {
  return Boolean(lenis)
}

/** Temporarily pause smooth scrolling (used while the mobile menu locks scroll). */
export function stopSmoothScroll() {
  lenis?.stop()
}

/** Resume smooth scrolling after a lock. */
export function startSmoothScroll() {
  lenis?.start()
}

/**
 * Scroll smoothly to a section id or element.
 * Falls back to native scrolling when Lenis is disabled (reduced motion).
 */
export function scrollToSection(target, { immediate = false } = {}) {
  const element = typeof target === 'string' ? document.getElementById(target) : target
  if (!element) return

  if (lenis) {
    // Lenis reads scroll-padding-top from <html>, matching native anchors.
    lenis.scrollTo(element, { duration: 1.15, immediate })
    return
  }

  element.scrollIntoView({
    behavior: prefersReducedMotion() || immediate ? 'auto' : 'smooth',
    block: 'start',
  })
}

function handleAnchorClick(event) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return
  }

  const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
  if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return

  const url = new URL(anchor.href, window.location.href)
  if (
    url.origin !== window.location.origin ||
    url.pathname !== window.location.pathname ||
    !url.hash
  ) {
    return
  }

  const id = decodeURIComponent(url.hash.slice(1))
  const target = document.getElementById(id)
  if (!target) return

  event.preventDefault()

  // The skip link targets <main tabindex="-1">: move focus like native anchors do.
  if (id === 'main-content' && typeof target.focus === 'function') {
    target.focus({ preventScroll: true })
  }

  if (lenis) {
    lenis.scrollTo(target, { duration: 1.15 })
  } else {
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  if (window.location.hash !== url.hash) {
    try {
      window.history.pushState(null, '', url.hash)
    } catch {
      /* history API unavailable: the scroll itself still works */
    }
  }
}

let nativeScrollHandler = null

/**
 * Keep Lenis in sync when the page is scrolled outside its own animation
 * (programmatic `window.scrollTo`, scrollbar drag, browser find, etc.).
 * While a Lenis scroll animation is running, Lenis ignores native scroll
 * events; if the real scroll position has jumped away from the animated one,
 * stop the animation and adopt the new position instead of fighting it.
 */
function handleExternalScroll() {
  if (!lenis) return
  if (
    lenis.isScrolling === 'smooth' &&
    Math.abs(lenis.actualScroll - lenis.animatedScroll) > 1.5
  ) {
    lenis.reset()
  }
}

function handlePopState() {
  const id = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : ''
  if (id) scrollToSection(id)
  else if (lenis) lenis.scrollTo(0, { duration: 1.15 })
}

/**
 * Initialise Lenis once. Returns a cleanup function (or null when the
 * visitor prefers reduced motion, in which case nothing is created).
 */
export function initSmoothScroll() {
  if (initialized || typeof window === 'undefined') return null
  initialized = true

  if (prefersReducedMotion()) return null

  lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    wheelMultiplier: 1,
    // Touch: 1:1 while the finger drags, then smooth inertia on release.
    syncTouch: true,
    syncTouchLerp: 0.1,
    touchInertiaExponent: 1.6,
    touchMultiplier: 1.05,
    autoRaf: false,
    respectReducedMotion: true,
    // Let the browser handle a downward pull at the very top so native
    // pull-to-refresh keeps working on phones.
    virtualScroll: ({ deltaY, event }) => {
      if (
        event.type.includes('touch') &&
        deltaY < 0 &&
        lenis &&
        !lenis.isStopped &&
        !lenis.isLocked &&
        lenis.actualScroll <= 0
      ) {
        return false
      }
    },
  })

  lenis.on('scroll', ScrollTrigger.update)

  rafCallback = (time) => {
    lenis?.raf(time * 1000)
  }
  gsap.ticker.add(rafCallback)
  gsap.ticker.lagSmoothing(0)

  clickHandler = handleAnchorClick
  popHandler = handlePopState
  nativeScrollHandler = handleExternalScroll
  document.addEventListener('click', clickHandler)
  window.addEventListener('popstate', popHandler)
  window.addEventListener('scroll', nativeScrollHandler, { passive: true })

  return () => {
    document.removeEventListener('click', clickHandler)
    window.removeEventListener('popstate', popHandler)
    window.removeEventListener('scroll', nativeScrollHandler)
    if (rafCallback) gsap.ticker.remove(rafCallback)
    gsap.ticker.lagSmoothing(500, 33)
    lenis?.destroy()
    lenis = null
    rafCallback = null
    clickHandler = null
    popHandler = null
    nativeScrollHandler = null
    initialized = false
  }
}
