<script setup>
/**
 * Journey — stacked editorial cards (baccalaureate + studies + self-learning)
 * on the ink background. Cards stick to the top of the viewport and pile up
 * as the next one scrolls over; earlier cards scale back and dim via
 * ScrollTrigger while the visitor scrolls.
 * No invented dates: the status badges only say "Completed" / "Ongoing" / "Continuous".
 * Copy lives in src/i18n/locales/{fr,en}.json → journey.*
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight, Award, BookOpenCheck, GraduationCap } from '@lucide/vue'

import ArrowMark from './ArrowMark.vue'
import SectionHeading from './SectionHeading.vue'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

const timelineItems = [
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
      scrollTrigger: { trigger: items[index], start: 'top 50%', once: true },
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
        start: 'top 38%',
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

              <span class="badge badge--accent timeline__status">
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
  background-color: var(--color-bg);
  color: var(--color-text);
}

.journey__mark {
  display: flex;
  justify-content: flex-end;
  margin-block: clamp(-2rem, -2vw, -1rem) 1.25rem;
  color: var(--color-text);
}

.timeline {
  --stack-top: calc(var(--header-height) + clamp(0.75rem, 2.4svh, 1.75rem));
  --stack-step: clamp(12px, 1.8vw, 24px);

  display: flex;
  flex-direction: column;
  gap: clamp(2.5rem, 12vh, 7rem);
  margin: 0;
  padding: 0;
  list-style: none;

  // Scroll room after the last card so all three can hold their stacked
  // position before the section scrolls away.
  &::after {
    content: '';
    flex: 0 0 auto;
    block-size: clamp(4rem, 36vh, 14rem);
  }
}

.timeline__item {
  position: sticky;
  inset-block-start: calc(var(--stack-top) + var(--stack-index, 0) * var(--stack-step));
  z-index: calc(var(--stack-index, 0) + 1);
  will-change: transform;
}

.timeline__card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(1.1rem, 2.2vw, 1.75rem);
  padding: clamp(1.35rem, 3vw, 2.5rem);
  overflow: hidden;
  background-color: var(--color-surface);
  background-image: radial-gradient(
    120% 150% at 100% 0%,
    rgba(94, 234, 212, 0.09),
    transparent 46%
  );
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-card);
  will-change: transform, filter;

  @include respond(lg) {
    grid-template-columns: minmax(180px, 0.3fr) minmax(0, 1fr) auto;
    align-items: start;
    gap: clamp(1.5rem, 3.5vw, 3.5rem);
  }
}

.timeline__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;

  @include respond(lg) {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}

.timeline__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 42px;
  block-size: 42px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-accent);
}

.timeline__status {
  gap: 8px;
  min-block-size: 30px;
  padding: 4px 13px;
  font-size: 0.6875rem;
  font-weight: 650;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.timeline__status-dot {
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background-color: currentColor;
}

.timeline__body {
  min-inline-size: 0;
}

.timeline__title {
  max-inline-size: 24ch;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 1rem + 2.1vw, 3rem);
  font-weight: 750;
  line-height: 1.04;
  letter-spacing: -0.04em;
  text-wrap: balance;
}

.timeline__description {
  margin-block-start: clamp(0.65rem, 1.4vw, 0.95rem);
  max-inline-size: 52ch;
  color: var(--color-text-muted);
  font-size: clamp(0.9875rem, 0.95rem + 0.25vw, 1.125rem);
  line-height: 1.65;
  text-wrap: pretty;
}

.timeline__arrow {
  display: none;
  color: var(--color-text-muted);

  @include respond(lg) {
    display: block;
    margin-block-start: 4px;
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
