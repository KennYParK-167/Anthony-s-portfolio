<script setup>
/**
 * SectionHeading — oversized display title + optional lead.
 * The title is rendered through <SplitText> so its words rise into view on scroll.
 * Styles live in src/assets/styles/components/_section-heading.scss.
 */
import SplitText from './SplitText.vue'

defineProps({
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
})
</script>

<template>
  <header class="section-heading">
    <h2 :id="titleId" class="section-heading__title">
      <SplitText :text="title" :stagger="0.055" />
    </h2>

    <p v-if="lead" v-reveal="{ delay: 120, y: 28 }" class="section-heading__lead">{{ lead }}</p>
  </header>
</template>
