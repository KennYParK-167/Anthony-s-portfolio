<script setup>
/**
 * ProjectFallback — elegant placeholder shown only if a project screenshot
 * fails to load (local WebP missing AND screenshot service unreachable).
 * Never pretends to be a real screenshot: it clearly names the project.
 */
import { Globe, Terminal } from '@lucide/vue'

defineProps({
  /** Project id (used to pick a relevant icon). */
  id: {
    type: String,
    required: true,
  },
  /** Localized project title. */
  name: {
    type: String,
    required: true,
  },
  /** Localized hint, e.g. "Project preview unavailable". */
  hint: {
    type: String,
    required: true,
  },
  /** Localized alt text / accessible label. */
  alt: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div class="project-fallback" role="img" :aria-label="alt">
    <span class="project-fallback__icon">
      <Terminal v-if="id === 'linux-app'" :size="26" :stroke-width="1.7" aria-hidden="true" />
      <Globe v-else :size="26" :stroke-width="1.7" aria-hidden="true" />
    </span>
    <p class="project-fallback__name">{{ name }}</p>
    <p class="project-fallback__hint">{{ hint }}</p>
  </div>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.project-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  inline-size: 100%;
  block-size: 100%;
  padding: 24px;
  background:
    radial-gradient(circle at 20% 15%, var(--color-accent-soft), transparent 55%),
    linear-gradient(135deg, var(--color-surface-muted), var(--color-surface));
  text-align: center;
}

.project-fallback__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 56px;
  block-size: 56px;
  margin-block-end: 4px;
  border-radius: var(--radius-lg);
  background-color: var(--color-accent);
  color: var(--color-accent-contrast);
  box-shadow: var(--shadow-accent);
}

.project-fallback__name {
  color: var(--color-text);
  font-size: 1.25rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.project-fallback__hint {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}
</style>
