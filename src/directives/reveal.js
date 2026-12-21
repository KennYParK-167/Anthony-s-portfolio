import { gsap, prefersReducedMotion } from '@/motion/gsap'

/**
 * v-reveal — scroll-triggered entrance built on GSAP + ScrollTrigger.
 *
 * Usage:
 *   <div v-reveal>…</div>
 *   <div v-reveal="{ delay: 120 }">…</div>   // delay in milliseconds
 *   <div v-reveal="{ y: 64, scale: 0.94 }">…</div>
 *
 * The CSS class `reveal` is always added; content stays visible by default and
 * is only hidden once GSAP takes over — and never when the visitor prefers
 * reduced motion.
 */
export const reveal = {
  mounted(el, binding) {
    el.classList.add('reveal')

    if (prefersReducedMotion()) {
      el.classList.add('is-visible')
      return
    }

    const { delay = 0, y = 44, scale = 0.985, blur = 5, duration = 0.9 } = binding.value || {}

    const tween = gsap.fromTo(
      el,
      { y, opacity: 0, scale, filter: `blur(${blur}px)` },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        duration,
        delay: delay / 1000,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 50%',
          once: true,
        },
        onComplete() {
          el.classList.add('is-visible')
          el.style.removeProperty('filter')
        },
      },
    )

    el._revealTween = tween
  },

  unmounted(el) {
    el._revealTween?.scrollTrigger?.kill()
    el._revealTween?.kill()
    delete el._revealTween
  },
}
