<script setup>
/**
 * Footer — wordmark, tagline, social links (GitHub, Instagram, WhatsApp, email),
 * dynamic copyright year and a "back to top" link.
 */
import { useI18n } from 'vue-i18n'
import { ArrowUp } from '@lucide/vue'

import SocialLinks from './SocialLinks.vue'

const { t } = useI18n()

// Always shows the current year, e.g. "© 2026 RINDRANIRINA Anthony Stephano".
const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <a href="#home" class="site-footer__logo" :aria-label="t('nav.logoLabel')">
            <span>Anthony</span>&nbsp;<span class="site-footer__logo-accent">S.</span>
          </a>
          <p class="site-footer__tagline">{{ t('footer.tagline') }}</p>
        </div>

        <div class="site-footer__socials">
          <p class="site-footer__socials-label">{{ t('socials.label') }}</p>
          <SocialLinks include-email />
        </div>
      </div>

      <div class="site-footer__bottom">
        <div class="site-footer__legal">
          <p class="site-footer__copyright">© {{ year }} RINDRANIRINA Anthony Stephano</p>
          <p class="site-footer__rights">{{ t('footer.rights') }} · {{ t('footer.builtWith') }}</p>
        </div>

        <a class="site-footer__top-link" href="#home">
          {{ t('footer.backToTop') }}
          <ArrowUp :size="16" :stroke-width="2" aria-hidden="true" />
        </a>
      </div>
    </div>
  </footer>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.site-footer {
  padding-block: 48px 32px;
  border-block-start: 1px solid var(--color-border);
  background-color: var(--color-bg-subtle);
  color: var(--color-text-muted);
}

.site-footer__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 32px;
  padding-block-end: 32px;
  border-block-end: 1px solid var(--color-border);
}

.site-footer__brand {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-inline-size: 30rem;
}

.site-footer__logo {
  align-self: flex-start;
  border-radius: 4px;
  color: var(--color-text);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.2;

  @include focus-ring(4px);
}

.site-footer__logo-accent {
  color: var(--color-accent);
}

.site-footer__tagline {
  color: var(--color-text-muted);
  font-size: 0.9375rem;
  line-height: 1.6;
}

.site-footer__socials {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.site-footer__socials-label {
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 650;
  letter-spacing: 0.1em;
  line-height: 1.4;
  text-transform: uppercase;
}

.site-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
  padding-block-start: 24px;
}

.site-footer__legal {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.site-footer__copyright {
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 550;
  line-height: 1.6;
}

.site-footer__rights {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  line-height: 1.6;
}

.site-footer__top-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-block-size: 44px;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);

  @include focus-ring(2px);

  svg {
    transition: transform var(--transition-base);
  }

  @include hover {
    background-color: var(--color-accent-soft);
    color: var(--color-accent);

    svg {
      transform: translateY(-2px);
    }
  }

  @include reduced-motion {
    transition: none;

    &:hover svg {
      transform: none;
    }
  }
}
</style>
