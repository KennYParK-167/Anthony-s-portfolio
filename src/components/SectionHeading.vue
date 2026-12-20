<script setup>
/**
 * SectionHeading — consistent eyebrow + title + optional lead paragraph.
 * Styles live in src/assets/styles/components/_section-heading.scss.
 */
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
})
</script>

<template>
  <header v-reveal class="section-heading">
    <p class="section-heading__eyebrow">
      <span class="section-heading__index" aria-hidden="true">{{ index }}</span>
      <span class="section-heading__divider" aria-hidden="true"></span>
      <span class="section-heading__label">{{ eyebrow }}</span>
    </p>

    <h2 :id="titleId" class="section-heading__title">{{ title }}</h2>

    <p v-if="lead" class="section-heading__lead">{{ lead }}</p>
  </header>
</template>
