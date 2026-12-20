<script setup>
/**
 * Journey — editorial rows (studies + self-learning) on the ink background.
 * No invented dates: the status badges only say "Ongoing" / "Continuous".
 * Copy lives in src/i18n/locales/{fr,en}.json → journey.*
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight, BookOpenCheck, GraduationCap } from '@lucide/vue'

import ArrowMark from './ArrowMark.vue'
import SectionHeading from './SectionHeading.vue'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

const timelineItems = [
  { id: 'degree', icon: GraduationCap },
  { id: 'selfTaught', icon: BookOpenCheck },
]

useGsap(root, ({ gsap, root }) => {
  root.querySelectorAll('.timeline__item').forEach((row, rowIndex) => {
    const rule = row.querySelector('.timeline__rule')
    const metaItems = row.querySelectorAll('.timeline__index, .timeline__marker, .timeline__status')
    const title = row.querySelector('.timeline__title')
    const description = row.querySelector('.timeline__description')
    const arrow = row.querySelector('.timeline__arrow')
    const dir = rowIndex % 2 === 0 ? -1 : 1

    if (rule) {
      gsap.fromTo(
        rule,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.15,
          ease: 'expo.out',
          scrollTrigger: { trigger: row, start: 'top 88%', once: true },
        },
      )
    }

    gsap.from(metaItems, {
      y: 20,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.07,
      scrollTrigger: { trigger: row, start: 'top 86%', once: true },
    })

    if (title) {
      gsap.fromTo(
        title,
        { clipPath: 'inset(0 0 100% 0)', y: 26 },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: row, start: 'top 84%', once: true },
        },
      )
    }

    if (description) {
      gsap.from(description, {
        x: dir * 26,
        opacity: 0,
        duration: 0.85,
        delay: 0.14,
        ease: 'power3.out',
        scrollTrigger: { trigger: row, start: 'top 84%', once: true },
      })
    }

    if (arrow) {
      gsap.from(arrow, {
        scale: 0.4,
        rotate: -45,
        opacity: 0,
        duration: 0.7,
        delay: 0.2,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: row, start: 'top 84%', once: true },
      })
    }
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
        index="04"
        :eyebrow="t('journey.eyebrow')"
        :title="t('journey.title')"
        :lead="t('journey.lead')"
        title-id="journey-title"
      />

      <div class="journey__mark" aria-hidden="true">
        <ArrowMark />
      </div>

      <ol class="timeline" :aria-label="t('journey.timelineLabel')">
        <li v-for="(item, index) in timelineItems" :key="item.id" class="timeline__item">
          <span class="timeline__rule" aria-hidden="true"></span>

          <div class="timeline__meta">
            <span class="timeline__index" aria-hidden="true">0{{ index + 1 }}</span>

            <span class="timeline__marker" aria-hidden="true">
              <component :is="item.icon" :size="20" :stroke-width="1.8" />
            </span>

            <span class="badge badge--accent timeline__status">
              <span class="timeline__status-dot" aria-hidden="true"></span>
              {{ t(`journey.items.${item.id}.status`) }}
            </span>
          </div>

          <article class="timeline__card">
            <h3 class="timeline__title">{{ t(`journey.items.${item.id}.title`) }}</h3>
            <p class="timeline__description">{{ t(`journey.items.${item.id}.description`) }}</p>
          </article>

          <ArrowUpRight class="timeline__arrow" :size="30" :stroke-width="1.4" aria-hidden="true" />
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
  display: flex;
  flex-direction: column;
}

.timeline__item {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 20px;
  padding-block: clamp(1.75rem, 3.5vw, 2.75rem) clamp(2rem, 4vw, 3.25rem);

  @include respond(lg) {
    grid-template-columns: minmax(200px, 0.42fr) minmax(0, 1fr) auto;
    align-items: start;
    column-gap: clamp(2rem, 5vw, 5rem);
  }
}

// Top hairline, drawn from left to right on scroll.
.timeline__rule {
  position: absolute;
  inset-inline: 0;
  inset-block-start: 0;
  block-size: 1px;
  background-color: var(--color-border-strong);
  transform-origin: 0 50%;
}

.timeline__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.timeline__index {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.06em;
}

.timeline__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 42px;
  block-size: 42px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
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

.timeline__card {
  min-inline-size: 0;
}

.timeline__title {
  max-inline-size: 22ch;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.625rem, 1.1rem + 2.3vw, 3.125rem);
  font-weight: 750;
  line-height: 1.02;
  letter-spacing: -0.04em;
}

.timeline__description {
  margin-block-start: 12px;
  max-inline-size: 48ch;
  color: var(--color-text-muted);
  font-size: clamp(0.9875rem, 0.95rem + 0.25vw, 1.125rem);
  line-height: 1.65;
}

.timeline__arrow {
  display: none;
  color: var(--color-text-muted);

  @include respond(lg) {
    display: block;
    margin-block-start: 4px;
  }
}
</style>
