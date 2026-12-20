<script setup>
/**
 * BrandIcon — renders a Simple Icons brand glyph as an inline SVG.
 * The icon is decorative (aria-hidden); the surrounding link/button carries the label.
 */
defineProps({
  icon: {
    type: Object, // Simple Icons export: { title, path, hex, … }
    required: true,
  },
  size: {
    type: [Number, String],
    default: 18,
  },
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="icon.path" />
  </svg>
</template>
