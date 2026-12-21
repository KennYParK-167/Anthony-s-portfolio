<script setup>
/**
 * ArrowMark — decorative hand-drawn style arrow used as a section transition
 * motif (inspired by editorial case-study layouts). The shaft and head are
 * drawn with a GSAP stroke animation when the arrow scrolls into view.
 */
import { ref } from 'vue'
import { useGsap } from '@/motion/useGsap'

const root = ref(null)

useGsap(root, ({ gsap, root }) => {
  const paths = root.querySelectorAll('path')

  paths.forEach((path) => {
    const length = path.getTotalLength()
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
  })

  gsap.to(paths, {
    strokeDashoffset: 0,
    duration: 1.1,
    ease: 'power2.inOut',
    stagger: 0.12,
    scrollTrigger: { trigger: root, start: 'clamp(top 50%)', once: true },
  })

  gsap.fromTo(
    root,
    { x: -18, opacity: 0 },
    {
      x: 0,
      opacity: 1,
      duration: 0.9,
      ease: 'expo.out',
      scrollTrigger: { trigger: root, start: 'clamp(top 50%)', once: true },
    },
  )
})
</script>

<template>
  <svg
    ref="root"
    class="arrow-mark"
    viewBox="0 0 132 64"
    fill="none"
    aria-hidden="true"
    focusable="false"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6 40C34 20 68 48 102 33"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
    />
    <path
      d="M82 14 119 31 85 52"
      stroke="currentColor"
      stroke-width="3"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<style scoped lang="scss">
.arrow-mark {
  display: block;
  inline-size: clamp(4.5rem, 9vw, 8rem);
  block-size: auto;
  overflow: visible;
  color: currentColor;
}
</style>
