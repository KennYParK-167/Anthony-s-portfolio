<script setup>
/**
 * SplitText — splits a string into words and reveals them from behind a mask
 * with GSAP (and ScrollTrigger when `mode="scroll"`).
 *
 * - words are real text nodes, so selection, screen readers and SEO still work
 * - without JavaScript or with prefers-reduced-motion the text is simply shown
 * - re-splits cleanly when the locale changes (the `text` prop updates)
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { gsap, prefersReducedMotion } from '@/motion/gsap'

const props = defineProps({
  /** Text to split into words. */
  text: {
    type: String,
    required: true,
  },
  /** Wrapper tag (span by default, so it can live inside any heading). */
  tag: {
    type: String,
    default: 'span',
  },
  /** "scroll" reveals when scrolled into view, "mount" plays right away. */
  mode: {
    type: String,
    default: 'scroll',
  },
  /** Delay before the first word moves (seconds). */
  delay: {
    type: Number,
    default: 0,
  },
  /** Delay between words (seconds). */
  stagger: {
    type: Number,
    default: 0.06,
  },
  /** Duration of each word reveal (seconds). */
  duration: {
    type: Number,
    default: 1.05,
  },
  /** ScrollTrigger start position for mode="scroll". */
  start: {
    type: String,
    default: 'top 50%',
  },
})

const root = ref(null)

// Split on whitespace but keep the exact words (including punctuation).
// Include the full text in each key: when the locale changes, words that happen
// to be identical at the same index (e.g. "stacks" in FR and EN) must still be
// recreated so GSAP never stacks a new transform on a reused node.
const words = computed(() =>
  props.text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => ({
      text: word,
      key: `${props.text}|${index}|${word}`,
    })),
)

let ctx = null

function revert() {
  ctx?.revert()
  ctx = null
}

function play() {
  revert()
  if (!root.value || prefersReducedMotion()) return

  const inner = root.value.querySelectorAll('.split-text__inner')
  if (!inner.length) return

  ctx = gsap.context(() => {
    // The mask has extra padding around the word, so start far enough below
    // that no glyph sliver peeks out before the reveal.
    gsap.set(inner, { yPercent: 130, rotate: 4 })

    const tween = {
      yPercent: 0,
      rotate: 0,
      duration: props.duration,
      delay: props.delay,
      ease: 'expo.out',
      stagger: props.stagger,
    }

    if (props.mode === 'mount') {
      gsap.to(inner, tween)
    } else {
      gsap.to(inner, {
        ...tween,
        scrollTrigger: {
          trigger: root.value,
          // clamp() keeps the reveal reachable on very tall viewports, where a
          // percentage start can sit past the maximum scroll position.
          start: props.start.startsWith('clamp(') ? props.start : `clamp(${props.start})`,
          once: true,
        },
      })
    }
  }, root.value)
}

onMounted(play)

// The text changes when the visitor switches language: re-run the reveal.
watch(
  () => props.text,
  async () => {
    revert()
    await nextTick()
    play()
  },
)

onBeforeUnmount(revert)
</script>

<template>
  <component :is="tag" ref="root" class="split-text">
    <template v-for="word in words" :key="word.key">
      <span class="split-text__word"><span class="split-text__inner">{{ word.text }}</span></span>{{ ' ' }}
    </template>
  </component>
</template>
