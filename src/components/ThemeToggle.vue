<script setup>
/**
 * ThemeToggle — switches between light and dark mode.
 * The icon shows the mode you will switch to; the label is localized.
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Moon, Sun } from '@lucide/vue'

import { useTheme } from '@/composables/useTheme'

const { theme, toggleTheme } = useTheme()
const { t } = useI18n()

const isDark = computed(() => theme.value === 'dark')
const label = computed(() => (isDark.value ? t('theme.toLight') : t('theme.toDark')))
</script>

<template>
  <button
    type="button"
    class="icon-button theme-toggle"
    :aria-label="label"
    :title="label"
    @click="toggleTheme"
  >
    <Transition name="theme-icon" mode="out-in">
      <Sun v-if="isDark" key="sun" :size="19" :stroke-width="1.9" aria-hidden="true" />
      <Moon v-else key="moon" :size="18" :stroke-width="1.9" aria-hidden="true" />
    </Transition>
  </button>
</template>

<style scoped lang="scss">
.theme-icon-enter-active,
.theme-icon-leave-active {
  transition:
    opacity 140ms ease,
    transform 180ms ease;
}

.theme-icon-enter-from {
  opacity: 0;
  transform: rotate(-45deg) scale(0.7);
}

.theme-icon-leave-to {
  opacity: 0;
  transform: rotate(45deg) scale(0.7);
}
</style>
