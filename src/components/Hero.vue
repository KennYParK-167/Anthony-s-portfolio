<script setup>
/**
 * Hero — editorial opening slide: meta row, greeting, oversized name revealed
 * word by word, role, tagline, two calls to action, location + socials and the
 * original SVG illustration in a cream card that zooms in on load.
 *
 * Motion: GSAP timeline on mount (zoom-in + rise) and a scrubbed parallax /
 * zoom-out while the hero scrolls away. Skipped for prefers-reduced-motion.
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDown, ArrowRight, Mail, MapPin } from '@lucide/vue'

import HeroIllustration from './HeroIllustration.vue'
import SocialLinks from './SocialLinks.vue'
import SplitText from './SplitText.vue'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const year = new Date().getFullYear()
const root = ref(null)

useGsap(root, ({ gsap, root }) => {
  const topbar = root.querySelector('.hero__topbar')
  const greeting = root.querySelector('.hero__greeting')
  const intro = root.querySelectorAll('.hero__intro > *, .hero__meta')
  const visual = root.querySelector('.hero__visual-frame')
  const illustration = root.querySelector('.hero__illustration-wrap')
  const cue = root.querySelector('.hero__scroll')

  gsap.set([topbar, greeting, ...intro, cue], { opacity: 0, y: 26 })
  gsap.set(visual, {
    opacity: 0,
    scale: 1.22,
    rotate: 2.5,
    clipPath: 'inset(12% round 72px)',
  })

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.12 })

  tl.to(topbar, { opacity: 1, y: 0, duration: 0.9 })
    .to(greeting, { opacity: 1, y: 0, duration: 0.9 }, 0.12)
    .to(visual, {
      opacity: 1,
      scale: 1,
      rotate: 0,
      clipPath: 'inset(0% round 32px)',
      duration: 1.55,
    }, 0.18)
    .to(intro, { opacity: 1, y: 0, duration: 0.95, stagger: 0.09 }, 0.42)
    .to(cue, { opacity: 1, y: 0, duration: 0.8 }, 0.95)

  // Scroll away: the visual zooms out gently while the illustration drifts.
  gsap.to(illustration, {
    yPercent: -9,
    ease: 'none',
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
  })
  gsap.to(visual, {
    scale: 0.93,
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
          <div class="hero__visual-frame" data-tone="cream">
            <!--
              ────────────────────────────────────────────────────────────────────
              PROFILE PHOTO — placeholder (no photo provided yet)
              ────────────────────────────────────────────────────────────────────
              An original SVG illustration is shown for now. To swap in a photo:
                1. Add your image to /public/images/ (e.g. anthony.webp, ~1000×1000px)
                2. Replace the <div class="hero__illustration-wrap">…</div> block below with:

                <img
                  class="hero__photo"
                  src="/images/anthony.webp"
                  :alt="t('hero.photoAlt')"
                  width="1000"
                  height="1000"
                  fetchpriority="high"
                />

                3. Add a `photoAlt` key to `hero` in both locale files.
                4. Add this rule to the style block below:
                   .hero__photo {
                     inline-size: 100%;
                     block-size: auto;
                     aspect-ratio: 1;
                     object-fit: cover;
                   }
            -->
            <div class="hero__illustration-wrap">
              <HeroIllustration :label="t('hero.illustrationAlt')" />
            </div>
          </div>

          <a class="hero__scroll" href="#about">
            <span class="hero__scroll-label">{{ t('hero.scroll') }}</span>
            <span class="hero__scroll-line" aria-hidden="true"></span>
            <ArrowDown class="hero__scroll-icon" :size="16" :stroke-width="2" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.hero {
  position: relative;
  overflow: clip;
  padding-block: clamp(1.5rem, 3vw, 2.25rem) clamp(4.5rem, 9vw, 7.5rem);
  background-color: var(--color-bg);
  color: var(--color-text);

  @include respond(lg) {
    padding-block: clamp(2rem, 3vw, 2.75rem) clamp(4.5rem, 7vw, 6.5rem);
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
    border-radius: 2px;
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
  font-size: clamp(3.25rem, 16.2vw, 14.5rem);
  font-weight: 800;
  line-height: 0.84;
  letter-spacing: -0.058em;
}

// ── Lower row: intro + visual ────────────────────────────────────────────────
.hero__lower {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(2.5rem, 5vw, 3.5rem);
  margin-block-start: clamp(2rem, 4vw, 3.5rem);

  @include respond(lg) {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    align-items: end;
    column-gap: clamp(2.5rem, 5vw, 5rem);
  }
}

.hero__role {
  max-inline-size: 26ch;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 1rem + 1.15vw, 2.125rem);
  font-weight: 650;
  line-height: 1.1;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.hero__tagline {
  margin-block-start: 16px;
  max-inline-size: 34ch;
  color: var(--color-text-muted);
  font-size: clamp(1rem, 0.96rem + 0.3vw, 1.1875rem);
  line-height: 1.55;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  margin-block-start: 28px;

  @include respond-below(sm) {
    .btn {
      inline-size: 100%;
    }
  }
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  margin-block-start: 28px;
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

// ── Visual: cream card + original illustration ───────────────────────────────
.hero__visual {
  position: relative;
  inline-size: 100%;
  min-inline-size: 0;
}

.hero__visual-frame {
  position: relative;
  inline-size: 100%;
  max-inline-size: 480px;
  margin-inline: auto;
  padding: clamp(12px, 1.8vw, 22px);
  border-radius: var(--radius-2xl);
  background-color: var(--color-bg);
  box-shadow: 0 40px 80px -48px rgba(0, 0, 0, 0.8);
  transform-origin: 60% 40%;

  @include respond(lg) {
    margin-inline: 0 auto;
  }

  // Cream card keeps the light "paper" palette from the theme tokens.
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 1px solid rgba(13, 13, 12, 0.08);
    border-radius: inherit;
    pointer-events: none;
  }
}

.hero__illustration-wrap {
  overflow: hidden;
  border-radius: calc(var(--radius-2xl) - 8px);
  aspect-ratio: 1 / 1;
}

.hero__illustration-wrap :deep(.hero-illustration) {
  inline-size: 100%;
  block-size: 100%;
}

.hero__scroll {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-block-start: 20px;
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

  @include respond(lg) {
    display: flex;
    justify-content: flex-end;
    margin-inline-start: auto;
    max-inline-size: 480px;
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

  .hero__visual-frame {
    box-shadow: none;
  }
}
</style>
