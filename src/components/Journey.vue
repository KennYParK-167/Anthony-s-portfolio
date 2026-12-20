<script setup>
/**
 * Journey — short vertical timeline (studies + self-learning).
 * No invented dates: the status badges only say "Ongoing" / "Continuous".
 * Copy lives in src/i18n/locales/{fr,en}.json → journey.*
 */
import { useI18n } from 'vue-i18n'
import { BookOpenCheck, GraduationCap } from '@lucide/vue'

import SectionHeading from './SectionHeading.vue'

const { t } = useI18n()

const timelineItems = [
  { id: 'degree', icon: GraduationCap },
  { id: 'selfTaught', icon: BookOpenCheck },
]
</script>

<template>
  <section id="journey" class="section journey" aria-labelledby="journey-title">
    <div class="container">
      <SectionHeading
        index="04"
        :eyebrow="t('journey.eyebrow')"
        :title="t('journey.title')"
        :lead="t('journey.lead')"
        title-id="journey-title"
      />

      <ol v-reveal class="timeline" :aria-label="t('journey.timelineLabel')">
        <li v-for="item in timelineItems" :key="item.id" class="timeline__item">
          <span class="timeline__marker">
            <component :is="item.icon" :size="21" :stroke-width="1.8" aria-hidden="true" />
          </span>

          <article class="timeline__card card">
            <p class="timeline__meta">
              <span class="badge badge--accent timeline__status">
                <span class="timeline__status-dot" aria-hidden="true"></span>
                {{ t(`journey.items.${item.id}.status`) }}
              </span>
            </p>

            <h3 class="timeline__title">{{ t(`journey.items.${item.id}.title`) }}</h3>
            <p class="timeline__description">{{ t(`journey.items.${item.id}.description`) }}</p>
          </article>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.timeline {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-inline-size: 52rem;

  // Continuous vertical rail behind the markers.
  &::before {
    content: '';
    position: absolute;
    inset-block: 24px;
    inset-inline-start: 23px;
    inline-size: 1px;
    background: linear-gradient(to bottom, var(--color-border-strong), var(--color-border));
  }
}

.timeline__item {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  align-items: start;
  gap: 16px;

  @include respond(md) {
    gap: 24px;
  }
}

.timeline__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 48px;
  block-size: 48px;
  border: 1px solid var(--color-border-strong);
  border-radius: 50%;
  background-color: var(--color-surface);
  color: var(--color-accent);
  box-shadow: var(--shadow-xs);
}

.timeline__card {
  padding: 24px;

  @include respond(md) {
    padding: 32px;
  }
}

.timeline__meta {
  display: flex;
  margin-block-end: 12px;
}

.timeline__status {
  gap: 8px;
  min-block-size: 28px;
  padding: 4px 12px;
  font-size: 0.75rem;
  font-weight: 650;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.timeline__status-dot {
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background-color: currentColor;
}

.timeline__title {
  font-size: clamp(1.125rem, 1.05rem + 0.4vw, 1.375rem);
  font-weight: 750;
  line-height: 1.35;
  letter-spacing: -0.02em;
}

.timeline__description {
  margin-block-start: 8px;
  color: var(--color-text-muted);
  font-size: 0.9875rem;
  line-height: 1.7;
}
</style>
