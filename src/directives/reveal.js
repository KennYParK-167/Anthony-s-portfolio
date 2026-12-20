/**
 * v-reveal — subtle fade-up when an element enters the viewport.
 *
 * Usage:
 *   <div v-reveal>…</div>
 *   <div v-reveal="{ delay: 120 }">…</div>   // delay in milliseconds
 *
 * Uses one shared IntersectionObserver. When the visitor prefers reduced
 * motion, elements are shown immediately without any observation.
 */
let observer = null

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          instance.unobserve(entry.target)
        })
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -6% 0px',
      },
    )
  }

  return observer
}

export const reveal = {
  mounted(el, binding) {
    el.classList.add('reveal')

    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      el.classList.add('is-visible')
      return
    }

    const { delay = 0 } = binding.value || {}
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`)

    getObserver().observe(el)
  },

  unmounted(el) {
    observer?.unobserve(el)
  },
}
