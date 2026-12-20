<script setup>
/**
 * LangSwitch — compact FR / EN segmented control.
 * Changes the vue-i18n locale; useLocale() (App.vue) persists it and updates
 * <html lang> + SEO meta tags. French is the default language.
 */
import { useI18n } from 'vue-i18n'

const { locale, t } = useI18n()

const options = [
  { code: 'fr', shortKey: 'lang.frShort', labelKey: 'lang.fr' },
  { code: 'en', shortKey: 'lang.enShort', labelKey: 'lang.en' },
]

function setLocale(code) {
  if (locale.value !== code) locale.value = code
}
</script>

<template>
  <div class="lang-switch" role="group" :aria-label="t('lang.label')">
    <button
      v-for="option in options"
      :key="option.code"
      type="button"
      class="lang-switch__btn"
      :class="{ 'is-active': locale === option.code }"
      :aria-pressed="locale === option.code"
      :aria-label="t(option.labelKey)"
      :title="t(option.labelKey)"
      :lang="option.code"
      @click="setLocale(option.code)"
    >
      {{ t(option.shortKey) }}
    </button>
  </div>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.lang-switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: none;
  block-size: 44px;
  padding: 3px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface);
}

.lang-switch__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 34px;
  block-size: 36px;
  padding-inline: 8px;
  border-radius: var(--radius-xs);
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);

  @include focus-ring(2px);

  @include hover {
    color: var(--color-text);
    background-color: var(--color-surface-muted);
  }

  &.is-active {
    background-color: var(--color-accent);
    color: var(--color-accent-contrast);
  }
}
</style>
