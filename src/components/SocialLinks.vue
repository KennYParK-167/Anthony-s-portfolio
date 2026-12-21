<script setup>
/**
 * SocialLinks — accessible icon links for GitHub, Instagram, WhatsApp,
 * and optionally email. No LinkedIn (not used by Anthony).
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Mail } from '@lucide/vue'

import BrandIcon from './BrandIcon.vue'
import { contactDetails, socials } from '@/data/socials'

const props = defineProps({
  /** Also show the email icon (used in the footer). */
  includeEmail: {
    type: Boolean,
    default: false,
  },
})

const { t } = useI18n()

const items = computed(() => {
  if (!props.includeEmail) return socials

  return [
    ...socials,
    {
      id: 'email',
      href: `mailto:${contactDetails.email}`,
      icon: Mail,
      external: false,
    },
  ]
})
</script>

<template>
  <ul class="social-links" role="list">
    <li v-for="item in items" :key="item.id">
      <a
        class="social-link"
        :class="{ 'social-link--github': item.id === 'github' }"
        :href="item.href"
        :target="item.external ? '_blank' : undefined"
        :rel="item.external ? 'noopener noreferrer' : undefined"
        :title="t(`socials.${item.id}`)"
      >
        <BrandIcon v-if="item.brand" :icon="item.brand" :size="18" />
        <component :is="item.icon" v-else :size="18" :stroke-width="1.75" aria-hidden="true" />

        <span class="sr-only">
          {{ t(`socials.${item.id}`) }}<template v-if="item.external"> — {{ t('a11y.newTab') }}</template>
        </span>
      </a>
    </li>
  </ul>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.social-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  background-color: transparent;
  color: var(--color-text-muted);
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-base);

  @include focus-ring(2px);

  @include hover {
    border-color: var(--color-accent);
    background-color: var(--color-accent-soft);
    color: var(--color-accent);
    transform: translateY(-2px);
  }

  &--github {
    border-color: var(--color-accent);
    background-color: var(--color-accent);
    color: var(--color-accent-contrast);

    @include hover {
      border-color: var(--color-accent-hover);
      background-color: var(--color-accent-hover);
      color: var(--color-accent-contrast);
    }
  }

  @include reduced-motion {
    transition: none;

    &:hover {
      transform: none;
    }
  }
}
</style>
