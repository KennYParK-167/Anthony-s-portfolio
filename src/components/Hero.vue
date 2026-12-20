<script setup>
/**
 * Hero — name, role, tagline, primary calls to action, social links
 * and the original SVG illustration (photo-ready, see commented block below).
 */
import { useI18n } from 'vue-i18n'
import { ArrowRight, Mail, MapPin } from '@lucide/vue'

import HeroIllustration from './HeroIllustration.vue'
import SocialLinks from './SocialLinks.vue'

const { t } = useI18n()
</script>

<template>
  <section id="home" class="hero" aria-labelledby="hero-title">
    <div class="container hero__inner">
      <div class="hero__content">
        <p class="hero__greeting">{{ t('hero.greeting') }}</p>

        <h1 id="hero-title" class="hero__title">
          <span class="hero__surname">{{ t('hero.surname') }}</span>
          <span class="hero__name">{{ t('hero.name') }}</span>
        </h1>

        <p class="hero__role">{{ t('hero.role') }}</p>
        <p class="hero__tagline">{{ t('hero.tagline') }}</p>

        <div class="hero__actions">
          <a class="btn btn--primary" href="#projects">
            {{ t('hero.ctaProjects') }}
            <ArrowRight class="btn__icon btn__icon--shift" :size="18" :stroke-width="2" aria-hidden="true" />
          </a>

          <a class="btn btn--secondary" href="#contact">
            {{ t('hero.ctaContact') }}
            <Mail class="btn__icon" :size="18" :stroke-width="1.9" aria-hidden="true" />
          </a>

          <!--
            ──────────────────────────────────────────────────────────────────
            CV / RÉSUMÉ — commented placeholder (no résumé exists yet)
            ──────────────────────────────────────────────────────────────────
            No "Download CV" button is displayed for now. When your PDF is ready:
              1. Save it as /public/cv/anthony-s-cv.pdf
              2. Add a `ctaCv` key to `hero` in both locale files, e.g.
                 FR: "Télécharger mon CV" — EN: "Download my CV"
              3. Uncomment the link below:

            <a class="btn btn--ghost" href="/cv/anthony-s-cv.pdf" download>
              {{ t('hero.ctaCv') }}
            </a>
          -->
        </div>

        <div class="hero__meta">
          <p class="hero__location">
            <MapPin :size="16" :stroke-width="2" aria-hidden="true" />
            <span>{{ t('hero.location') }}</span>
          </p>

          <span class="hero__meta-divider" aria-hidden="true"></span>

          <SocialLinks />
        </div>
      </div>

      <div class="hero__visual">
        <!--
          ────────────────────────────────────────────────────────────────────
          PROFILE PHOTO — placeholder (no photo provided yet)
          ────────────────────────────────────────────────────────────────────
          An original SVG illustration is shown for now. To swap in a photo:
            1. Add your image to /public/images/ (e.g. anthony.webp, ~800×800px)
            2. Replace <HeroIllustration … /> below with:

            <img
              class="hero__photo"
              src="/images/anthony.webp"
              :alt="t('hero.photoAlt')"
              width="800"
              height="800"
              fetchpriority="high"
            />

            3. Add a `photoAlt` key to `hero` in both locale files.
            4. Add this rule to the style block below:
               .hero__photo {
                 inline-size: 100%;
                 block-size: auto;
                 aspect-ratio: 1;
                 object-fit: cover;
                 border: 1px solid var(--color-border);
                 border-radius: var(--radius-xl);
                 box-shadow: var(--shadow-card);
               }
        -->
        <HeroIllustration :label="t('hero.illustrationAlt')" />
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.hero {
  position: relative;
  overflow: clip;
  padding-block: clamp(2.5rem, 6vw, 4.5rem) clamp(4rem, 8vw, 6.5rem);
  background:
    radial-gradient(56% 58% at 88% 24%, var(--color-accent-soft) 0%, transparent 70%);

  @include respond(lg) {
    display: flex;
    align-items: center;
    min-block-size: calc(100svh - var(--header-height));
    padding-block: clamp(2.5rem, 5vw, 4rem);
  }
}

.hero__inner {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: clamp(2.5rem, 6vw, 4rem);

  @include respond(lg) {
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
    gap: clamp(2rem, 4vw, 4.5rem);
  }
}

// ── Left column: text ────────────────────────────────────────────────────────
.hero__greeting {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-block-end: 16px;
  color: var(--color-accent);
  font-size: 0.8125rem;
  font-weight: 650;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;

  &::before {
    content: '';
    inline-size: 24px;
    block-size: 2px;
    border-radius: 2px;
    background-color: currentColor;
  }
}

.hero__surname {
  display: block;
  margin-block-end: 8px;
  color: var(--color-text-muted);
  font-size: clamp(0.8125rem, 0.76rem + 0.25vw, 0.9375rem);
  font-weight: 650;
  letter-spacing: 0.2em;
  line-height: 1.4;
}

.hero__name {
  display: block;
  font-size: clamp(2.75rem, 1.6rem + 4.8vw, 4.75rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.04em;
}

.hero__role {
  margin-block-start: 24px;
  color: var(--color-text);
  font-size: clamp(1.125rem, 0.95rem + 0.75vw, 1.4375rem);
  font-weight: 650;
  line-height: 1.35;
  letter-spacing: -0.015em;
}

.hero__tagline {
  margin-block-start: 16px;
  padding-inline-start: 16px;
  border-inline-start: 3px solid var(--color-accent);
  max-inline-size: 32ch;
  color: var(--color-text-muted);
  font-size: clamp(1.0625rem, 0.98rem + 0.4vw, 1.25rem);
  font-weight: 450;
  line-height: 1.55;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-block-start: 32px;

  // Full-width stacked buttons on the smallest phones.
  .btn {
    @include respond-below(sm) {
      inline-size: 100%;
    }
  }
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-block-start: 32px;
}

.hero__location {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.4;

  svg {
    flex: none;
    color: var(--color-accent);
  }
}

.hero__meta-divider {
  inline-size: 1px;
  block-size: 24px;
  background-color: var(--color-border-strong);
}

// ── Right column: illustration ───────────────────────────────────────────────
.hero__visual {
  inline-size: 100%;
  max-inline-size: 440px;
  margin-inline: auto;

  @include respond(sm) {
    max-inline-size: 500px;
  }

  @include respond(lg) {
    max-inline-size: 560px;
    justify-self: end;
  }
}

// ── Entrance animation (content is fully visible without motion) ─────────────
@include motion-safe {
  .hero__content > * {
    animation: fade-up 720ms var(--ease-out) both;
  }

  .hero__greeting {
    animation-delay: 60ms;
  }

  .hero__title {
    animation-delay: 120ms;
  }

  .hero__role {
    animation-delay: 200ms;
  }

  .hero__tagline {
    animation-delay: 260ms;
  }

  .hero__actions {
    animation-delay: 340ms;
  }

  .hero__meta {
    animation-delay: 420ms;
  }

  .hero__visual {
    animation: fade-up 900ms var(--ease-out) 280ms both;
  }
}
</style>
