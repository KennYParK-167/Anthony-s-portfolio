import { onBeforeUnmount, onMounted } from 'vue'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

/**
 * useGsap — scopes a GSAP setup function to a component root.
 *
 * Usage:
 *   const root = ref(null)
 *   useGsap(root, ({ gsap, ScrollTrigger, root }) => {
 *     gsap.from(root.querySelectorAll('.item'), { … })
 *     // optional: return a cleanup function (e.g. for gsap.matchMedia)
 *   })
 *
 * - everything created inside the callback (tweens + ScrollTriggers) is
 *   reverted automatically when the component unmounts
 * - an optional cleanup function returned by the setup runs before the revert
 * - nothing runs when the visitor prefers reduced motion, so the content
 *   simply stays in its natural, fully visible state
 */
export function useGsap(scopeRef, setup) {
  let ctx = null
  let cleanup = null

  onMounted(() => {
    if (!scopeRef.value || prefersReducedMotion()) return
    ctx = gsap.context(() => {
      const result = setup({ gsap, ScrollTrigger, root: scopeRef.value })
      if (typeof result === 'function') cleanup = result
    }, scopeRef.value)
  })

  onBeforeUnmount(() => {
    cleanup?.()
    cleanup = null
    ctx?.revert()
    ctx = null
  })
}
