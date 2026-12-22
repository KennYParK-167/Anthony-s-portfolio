<script setup>
/**
 * Journey — stacked editorial cards (first code + baccalaureate + studies + self-learning)
 * on the ink background. Cards stick to the top of the viewport and pile up
 * as the next one scrolls over; earlier cards scale back and dim via
 * ScrollTrigger while the visitor scrolls.
 * No invented dates: the status badges only describe the current stage.
 * Copy lives in src/i18n/locales/{fr,en}.json → journey.*
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight, Award, BookOpenCheck, Code2, GraduationCap } from '@lucide/vue'

import ArrowMark from './ArrowMark.vue'
import SectionHeading from './SectionHeading.vue'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

const timelineItems = [
  { id: 'start', icon: Code2 },
  { id: 'baccalaureate', icon: Award },
  { id: 'degree', icon: GraduationCap },
  { id: 'selfTaught', icon: BookOpenCheck },
]

useGsap(root, ({ gsap, root }) => {
  const items = Array.from(root.querySelectorAll('.timeline__item'))
  const cards = items.map((item) => item.querySelector('.timeline__card'))

  // Entrance reveal for each card, triggered at 50% of the viewport.
  cards.forEach((card, index) => {
    const meta = card.querySelector('.timeline__meta')
    const title = card.querySelector('.timeline__title')
    const description = card.querySelector('.timeline__description')
    const arrow = card.querySelector('.timeline__arrow')

    gsap.set(card, { opacity: 0, y: 54, filter: 'brightness(1)' })
    gsap.set(meta, { opacity: 0, y: 16 })
    gsap.set(title, { opacity: 0, y: 22 })
    gsap.set(description, { opacity: 0, y: 16 })
    if (arrow) gsap.set(arrow, { opacity: 0, scale: 0.5, rotate: -35 })

    const entrance = gsap.timeline({
      scrollTrigger: { trigger: items[index], start: 'clamp(top 50%)', once: true },
      defaults: { ease: 'expo.out' },
    })

    entrance
      .to(card, { opacity: 1, y: 0, duration: 0.85 }, 0)
      .to(meta, { opacity: 1, y: 0, duration: 0.55 }, 0.12)
      .to(title, { opacity: 1, y: 0, duration: 0.75 }, 0.18)
      .to(description, { opacity: 1, y: 0, duration: 0.65 }, 0.26)

    if (arrow) {
      entrance.to(
        arrow,
        { opacity: 1, scale: 1, rotate: 0, duration: 0.65, ease: 'back.out(2)' },
        0.3,
      )
    }
  })

  // Stacking: as the next card rises into place, the previous one recedes
  // (scales down and dims), creating the piled-card depth effect.
  cards.forEach((card, index) => {
    if (index === cards.length - 1) return

    const depth = cards.length - 1 - index

    gsap.to(card, {
      scale: 1 - depth * 0.035,
      filter: `brightness(${1 - depth * 0.12})`,
      transformOrigin: '50% 0%',
      ease: 'none',
      scrollTrigger: {
        trigger: items[index + 1],
        start: 'top 92%',
        end: 'top 12%',
        scrub: true,
      },
    })
  })
})
</script>

<template>
  <section
    id="journey"
    ref="root"
    class="section journey"
    data-tone="ink"
    aria-labelledby="journey-title"
  >
    <div class="container">
      <SectionHeading
        :eyebrow="t('journey.eyebrow')"
        :title="t('journey.title')"
        :lead="t('journey.lead')"
        title-id="journey-title"
      />

      <div class="journey__mark" aria-hidden="true">
        <ArrowMark />
      </div>

      <ol class="timeline" :aria-label="t('journey.timelineLabel')">
        <li
          v-for="(item, index) in timelineItems"
          :key="item.id"
          class="timeline__item"
          :style="{ '--stack-index': index }"
        >
          <article class="timeline__card">
            <div class="timeline__meta">
              <span class="timeline__marker" aria-hidden="true">
                <component :is="item.icon" :size="20" :stroke-width="1.8" />
              </span>

              <span class="badge timeline__status">
                <span class="timeline__status-dot" aria-hidden="true"></span>
                {{ t(`journey.items.${item.id}.status`) }}
              </span>
            </div>

            <div class="timeline__body">
              <h3 class="timeline__title">{{ t(`journey.items.${item.id}.title`) }}</h3>
              <p class="timeline__description">
                {{ t(`journey.items.${item.id}.description`) }}
              </p>
            </div>

            <ArrowUpRight
              class="timeline__arrow"
              :size="32"
              :stroke-width="1.4"
              aria-hidden="true"
            />
          </article>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.journey {
  // Journey section. All boxes use the single sky-blue accent with dark text.
  --j-brown: #5b9bd5;
  --j-amber: #5b9bd5;
  --j-cream: #5b9bd5;
  --j-ink: #0a0a0a;
  --j-border: #0a0a0a;

  // Keep focus/selection/accents on the same single sky blue inside the section.
  --color-accent: var(--j-amber);
  --color-accent-soft: rgba(91, 155, 213, 0.16);
  --color-focus: var(--j-cream);
  --color-selection-bg: var(--j-amber);
  --color-selection-text: var(--j-ink);

  background-color: var(--color-bg);
  color: var(--color-text);

  :deep(.section-heading__eyebrow) {
    border-top-color: var(--color-border-strong);
  }

  :deep(.section-heading__label) {
    color: var(--color-accent);
  }
}

.journey__mark {
  display: flex;
  justify-content: flex-end;
  margin-top: clamp(-2rem, -2vw, -1rem);
  margin-bottom: 1.25rem;
  color: var(--j-brown);
}

.timeline {
  --stack-top: calc(var(--header-height) + clamp(0.75rem, 2.4vh, 1.75rem));
  --stack-step: clamp(0.75rem, 1.8vw, 1.5rem);

  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  gap: clamp(1.25rem, 4vh, 2.5rem);
  gap: clamp(1.25rem, calc(var(--app-svh, 100vh) * 0.04), 2.5rem);
  margin: 0;
  padding: 0;
  list-style: none;
  --stack-top: calc(
    var(--header-height) + clamp(0.75rem, calc(var(--app-svh, 100vh) * 0.024), 1.75rem)
  );

  // Scroll room after the last card so all cards can hold their stacked
  // position before the section scrolls away.
  &::after {
    content: '';
    flex: 0 0 auto;
    height: clamp(3rem, 24vh, 12rem);
    height: clamp(3rem, calc(var(--app-svh, 100vh) * 0.24), 12rem);
  }
}

.timeline__item {

  &:nth-child(1) .timeline__card {
    background-color: var(--j-amber);
  }

  &:nth-child(2) .timeline__card {
    background-color: var(--j-cream);
  }

  &:nth-child(3) .timeline__card {
    background-color: var(--j-brown);
  }

  position: sticky;
  top: calc(var(--stack-top) + var(--stack-index, 0) * var(--stack-step));
  z-index: calc(var(--stack-index, 0) + 1);
  will-change: transform;
}

.timeline__card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  gap: clamp(2rem, 8vh, 4.5rem);
  gap: clamp(2rem, calc(var(--app-svh, 100vh) * 0.08), 4.5rem);
  // Plain fallbacks first for browsers without min()/clamp()/svh.
  min-height: 80vh;
  min-height: min(80vh, calc(100vh - var(--header-height) - 4.5rem));
  min-height: min(
    calc(var(--app-vh, 100vh) * 0.8),
    calc(var(--app-vh, 100vh) - var(--header-height) - 4.5rem)
  );
  min-height: min(
    calc(var(--app-svh, 100vh) * 0.8),
    calc(var(--app-svh, 100vh) - var(--header-height) - 4.5rem)
  );
  padding: 1.35rem;
  padding: clamp(1.35rem, 3vw, 2.75rem);
  overflow: hidden;
  background-color: var(--j-amber);
  color: var(--j-ink);
  border: 1px solid var(--j-border);
  border-radius: 0;
  box-shadow: none;
  will-change: transform, filter;
}

.timeline__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.timeline__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.625rem;
  height: 2.625rem;
  background-color: var(--j-ink);
  color: var(--j-amber);
}

.timeline__status {
  gap: 0.5rem;
  min-height: 1.875rem;
  padding: 0.25rem 0.75rem;
  background-color: var(--j-ink);
  border: 1px solid var(--j-ink);
  color: var(--j-amber);
  font-size: 0.6875rem;
  font-weight: 650;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.timeline__status-dot {
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 50%;
  background-color: var(--j-amber);
}

.timeline__body {
  min-width: 0;
  margin-top: auto;
}

.timeline__title {
  max-width: 24ch;
  color: var(--j-ink);
  font-family: var(--font-display);
  font-size: clamp(1.85rem, 1.25rem + 2.4vw, 3.5rem);
  font-weight: 750;
  line-height: 1.02;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

.timeline__description {
  margin-top: clamp(0.75rem, 1.6vw, 1.15rem);
  max-width: 52ch;
  color: var(--j-ink);
  font-size: clamp(1rem, 0.95rem + 0.3vw, 1.1875rem);
  line-height: 1.65;
  text-wrap: pretty;
}

.timeline__arrow {
  display: none;
  position: absolute;
  top: clamp(1.35rem, 3vw, 2.75rem);
  right: clamp(1.35rem, 3vw, 2.75rem);
  color: var(--j-ink);

  @include respond(lg) {
    display: block;
  }
}

@include reduced-motion {
  .timeline {
    gap: clamp(1.25rem, 3vw, 2rem);

    &::after {
      display: none;
    }
  }

  .timeline__item {
    position: static;
  }
}
</style>
