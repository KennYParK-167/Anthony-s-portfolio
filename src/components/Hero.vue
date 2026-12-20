<script setup>
/**
 * Hero — purely typographic editorial opening: meta row, greeting, oversized
 * name revealed word by word, role, tagline, two calls to action, location +
 * socials and a scroll cue. No image: the layout is driven by type, hairlines
 * and asymmetric columns.
 *
 * Motion: staggered GSAP timeline on mount (with a pop on the CTAs) and a
 * gentle scrubbed drift of the title/lower block while scrolling away.
 * Skipped for prefers-reduced-motion.
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDown, ArrowRight, Mail, MapPin } from '@lucide/vue'

import SocialLinks from './SocialLinks.vue'
import SplitText from './SplitText.vue'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const year = new Date().getFullYear()
const root = ref(null)

useGsap(root, ({ gsap, root }) => {
  const topbar = root.querySelector('.hero__topbar')
  const greeting = root.querySelector('.hero__greeting')
  const surname = root.querySelector('.hero__surname')
  const title = root.querySelector('.hero__title')
  const lower = root.querySelector('.hero__lower')
  const role = root.querySelector('.hero__role')
  const tagline = root.querySelector('.hero__tagline')
  const actions = root.querySelectorAll('.hero__actions .btn')
  const metaItems = root.querySelectorAll('.hero__meta > *, .hero__scroll')

  gsap.set([topbar, greeting], { opacity: 0, y: 18 })
  gsap.set(surname, { opacity: 0, letterSpacing: '0.5em' })
  gsap.set(role, { opacity: 0, y: 24 })
  gsap.set(tagline, { opacity: 0, x: 22 })
  gsap.set(actions, { opacity: 0, y: 16, scale: 0.86 })
  gsap.set(metaItems, { opacity: 0, y: 12 })

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 })

  tl.to(topbar, { opacity: 1, y: 0, duration: 0.8 })
    .to(greeting, { opacity: 1, y: 0, duration: 0.8 }, 0.12)
    .to(surname, { opacity: 1, letterSpacing: '0.24em', duration: 1.15 }, 0.2)
    .to(role, { opacity: 1, y: 0, duration: 0.9 }, 0.38)
    .to(tagline, { opacity: 1, x: 0, duration: 0.9 }, 0.46)
    .to(
      actions,
      { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.8)', stagger: 0.09 },
      0.54,
    )
    .to(metaItems, { opacity: 1, y: 0, duration: 0.65, stagger: 0.05 }, 0.68)

  // Scroll away: the name drifts up slightly faster than the lower block.
  gsap.to(title, {
    yPercent: -9,
    ease: 'none',
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
  })
  gsap.to(lower, {
    y: -26,
    ease: 'none',
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
  })
})
</script>

<template>
  <section id="home" ref="root" class="hero" data-tone="ink" aria-labelledby="hero-title">
    <div class="container hero__inner">
      <div class="hero__topbar">
        <p class="hero__topbar-label">
          <span class="hero__dot" aria-hidden="true"></span>
          {{ t('hero.presentation') }}
        </p>
        <p class="hero__topbar-year">{{ year }}</p>
      </div>

      <div class="hero__content">
        <p class="hero__greeting">{{ t('hero.greeting') }}</p>

        <h1 id="hero-title" class="hero__title">
          <span class="hero__surname">{{ t('hero.surname') }}</span>
          <SplitText
            class="hero__name"
            tag="span"
            mode="mount"
            :text="t('hero.name')"
            :delay="0.12"
            :stagger="0.09"
            :duration="1.25"
          />
        </h1>
      </div>

      <div class="hero__lower">
        <div class="hero__intro">
          <p class="hero__role">{{ t('hero.role') }}</p>
          <p class="hero__tagline">{{ t('hero.tagline') }}</p>
        </div>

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

            <a class="btn btn--secondary" href="/cv/anthony-s-cv.pdf" download>
              {{ t('hero.ctaCv') }}
            </a>
          -->
        </div>
      </div>

      <div class="hero__meta-row">
        <div class="hero__meta">
          <p class="hero__location">
            <MapPin :size="16" :stroke-width="2" aria-hidden="true" />
            <span>{{ t('hero.location') }}</span>
          </p>

          <span class="hero__meta-divider" aria-hidden="true"></span>

          <SocialLinks />
        </div>

        <a class="hero__scroll" href="#about">
          <span class="hero__scroll-label">{{ t('hero.scroll') }}</span>
          <span class="hero__scroll-line" aria-hidden="true"></span>
          <ArrowDown class="hero__scroll-icon" :size="16" :stroke-width="2" aria-hidden="true" />
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.hero {
  position: relative;
  overflow: clip;
  padding-block: clamp(1.5rem, 3vw, 2.25rem) clamp(3.5rem, 7vw, 6rem);
  background-color: var(--color-bg);
  color: var(--color-text);

  @include respond(lg) {
    padding-block: clamp(2rem, 3vw, 2.75rem) clamp(4rem, 6vw, 5.5rem);
  }
}

.hero__inner {
  display: flex;
  flex-direction: column;
}

// ── Top meta row ─────────────────────────────────────────────────────────────
.hero__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-block: 14px 18px;
  border-block-end: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
}

.hero__topbar-label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text);
}

.hero__dot {
  inline-size: 7px;
  block-size: 7px;
  border-radius: 50%;
  background-color: var(--color-accent);
}

.hero__topbar-year {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.06em;
}

// ── Greeting + name ──────────────────────────────────────────────────────────
.hero__content {
  padding-block-start: clamp(1.5rem, 3vw, 2.5rem);
}

.hero__greeting {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-block-end: clamp(0.75rem, 1.5vw, 1.25rem);
  color: var(--color-accent);
  font-size: 0.8125rem;
  font-weight: 650;
  letter-spacing: 0.18em;
  line-height: 1.4;
  text-transform: uppercase;

  &::before {
    content: '';
    inline-size: 28px;
    block-size: 2px;
    background-color: currentColor;
  }
}

.hero__title {
  margin: 0;
}

.hero__surname {
  display: block;
  margin-block-end: clamp(0.5rem, 1vw, 0.85rem);
  color: var(--color-text-muted);
  font-family: var(--font-sans);
  font-size: clamp(0.75rem, 0.7rem + 0.2vw, 0.875rem);
  font-weight: 600;
  letter-spacing: 0.24em;
  line-height: 1.4;
  text-transform: uppercase;
}

// Oversized editorial name: "Anthony" / "Stephano" stack almost edge to edge.
.hero__name {
  display: block;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 17.6vw, 16rem);
  font-weight: 800;
  line-height: 0.84;
  letter-spacing: -0.06em;
}

// ── Lower block: role + tagline on the left, CTAs on the right ───────────────
.hero__lower {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  margin-block-start: clamp(2rem, 4vw, 3.25rem);
  padding-block-start: clamp(1.25rem, 2.5vw, 2rem);
  border-block-start: 1px solid var(--color-border);

  @include respond(lg) {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    column-gap: clamp(2.5rem, 6vw, 6rem);
  }
}

.hero__intro {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px 32px;

  @include respond(md) {
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
    align-items: end;
  }
}

.hero__role {
  max-inline-size: 22ch;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 1rem + 1.15vw, 2.125rem);
  font-weight: 650;
  line-height: 1.1;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.hero__tagline {
  max-inline-size: 34ch;
  color: var(--color-text-muted);
  font-size: clamp(1rem, 0.96rem + 0.3vw, 1.1875rem);
  line-height: 1.55;
  text-wrap: pretty;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 14px;

  @include respond-below(sm) {
    .btn {
      inline-size: 100%;
    }
  }
}

// ── Bottom meta row: location + socials, scroll cue ──────────────────────────
.hero__meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
  margin-block-start: clamp(1.75rem, 3vw, 2.5rem);
  padding-block-start: 20px;
  border-block-start: 1px solid var(--color-border);
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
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

.hero__scroll {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-block-size: 44px;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
  transition: color var(--transition-fast);

  @include focus-ring(4px);

  @include hover {
    color: var(--color-text);
  }
}

.hero__scroll-line {
  inline-size: clamp(28px, 5vw, 64px);
  block-size: 1px;
  background-color: var(--color-border-strong);
}

.hero__scroll-icon {
  flex: none;
  color: var(--color-accent);
}

@include motion-safe {
  .hero__scroll-icon {
    animation: hero-scroll-bob 1.8s ease-in-out infinite;
  }
}

@keyframes hero-scroll-bob {
  0%,
  100% {
    transform: translateY(-2px);
  }

  50% {
    transform: translateY(3px);
  }
}

@include reduced-motion {
  .hero__scroll-icon {
    animation: none;
  }
}
</style>
