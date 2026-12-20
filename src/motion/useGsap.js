import { onBeforeUnmount, onMounted } from 'vue'
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap'

/**
 * useGsap — scopes a GSAP setup function to a component root.
 *
 * Usage:
 *   const root = ref(null)
 *   useGsap(root, ({ gsap, ScrollTrigger, root }) => {
 *     gsap.from(root.querySelectorAll('.item'), { … })
 *   })
 *
 * - everything created inside the callback (tweens + ScrollTriggers) is
 *   reverted automatically when the component unmounts
 * - nothing runs when the visitor prefers reduced motion, so the content
 *   simply stays in its natural, fully visible state
 */
export function useGsap(scopeRef, setup) {
  let ctx = null

  onMounted(() => {
    if (!scopeRef.value || prefersReducedMotion()) return
    ctx = gsap.context(() => setup({ gsap, ScrollTrigger, root: scopeRef.value }), scopeRef.value)
  })

  onBeforeUnmount(() => {
    ctx?.revert()
    ctx = null
  })
}
