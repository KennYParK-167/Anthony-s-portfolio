<script setup>
/**
 * SectionHeading — editorial meta row + oversized display title + optional lead.
 * The title is rendered through <SplitText> so its words rise into view on scroll.
 * Styles live in src/assets/styles/components/_section-heading.scss.
 */
import SplitText from './SplitText.vue'

defineProps({
  /** Two-digit section number, e.g. "01" (decorative). */
  index: {
    type: String,
    required: true,
  },
  /** Short uppercase label, e.g. "About". */
  eyebrow: {
    type: String,
    required: true,
  },
  /** Main section heading. */
  title: {
    type: String,
    required: true,
  },
  /** id placed on the <h2>, referenced by the section's aria-labelledby. */
  titleId: {
    type: String,
    required: true,
  },
  /** Optional introductory sentence. */
  lead: {
    type: String,
    default: '',
  },
  /** Total number of sections shown in the meta row ("01 / 05"). */
  total: {
    type: String,
    default: '05',
  },
})
</script>

<template>
  <header class="section-heading">
    <p class="section-heading__eyebrow">
      <span class="section-heading__label">{{ eyebrow }}</span>
      <span class="section-heading__index" aria-hidden="true">{{ index }} / {{ total }}</span>
    </p>

    <h2 :id="titleId" class="section-heading__title">
      <SplitText :text="title" :stagger="0.055" />
    </h2>

    <p v-if="lead" v-reveal="{ delay: 120, y: 28 }" class="section-heading__lead">{{ lead }}</p>
  </header>
</template>
