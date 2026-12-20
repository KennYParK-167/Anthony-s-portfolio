<script setup>
/**
 * About — short bio + three key facts (location, studies, self-taught).
 * All copy lives in src/i18n/locales/{fr,en}.json → about.*
 */
import { useI18n } from 'vue-i18n'
import { BookOpenCheck, GraduationCap, MapPin } from '@lucide/vue'

import SectionHeading from './SectionHeading.vue'

const { t } = useI18n()

// Labels and values are translated through about.facts.<id>.*
const facts = [
  { id: 'location', icon: MapPin },
  { id: 'education', icon: GraduationCap },
  { id: 'selfTaught', icon: BookOpenCheck },
]
</script>

<template>
  <section id="about" class="section about" aria-labelledby="about-title">
    <div class="container about__grid">
      <div class="about__content">
        <SectionHeading
          index="01"
          :eyebrow="t('about.eyebrow')"
          :title="t('about.title')"
          title-id="about-title"
        />

        <p v-reveal="{ delay: 80 }" class="about__bio">
          {{ t('about.bio') }}
        </p>
      </div>

      <aside v-reveal="{ delay: 160 }" class="about__facts card" :aria-label="t('about.factsLabel')">
        <h3 class="about__facts-title">{{ t('about.factsLabel') }}</h3>

        <ul class="facts" role="list">
          <li v-for="fact in facts" :key="fact.id" class="fact">
            <span class="fact__icon">
              <component :is="fact.icon" :size="20" :stroke-width="1.8" aria-hidden="true" />
            </span>

            <span class="fact__body">
              <span class="fact__label">{{ t(`about.facts.${fact.id}.label`) }}</span>
              <span class="fact__value">{{ t(`about.facts.${fact.id}.value`) }}</span>
            </span>
          </li>
        </ul>
      </aside>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.about__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 40px;

  @include respond(lg) {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr);
    align-items: start;
    gap: clamp(3rem, 6vw, 5rem);
  }
}

.about__content {
  :deep(.section-heading) {
    margin-block-end: 24px;
  }
}

.about__bio {
  max-inline-size: 60ch;
  color: var(--color-text-muted);
  font-size: clamp(1.0625rem, 1rem + 0.35vw, 1.1875rem);
  line-height: 1.8;
  text-wrap: pretty;
}

.about__facts {
  padding: clamp(24px, 3vw, 32px);

  @include respond(lg) {
    margin-block-start: 8px;
  }
}

.about__facts-title {
  margin-block-end: 8px;
  padding-block-end: 16px;
  border-block-end: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 650;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}

.facts {
  display: flex;
  flex-direction: column;
}

.fact {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding-block: 20px;
  border-block-end: 1px solid var(--color-border);

  &:last-child {
    padding-block-end: 4px;
    border-block-end: 0;
  }
}

.fact__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  inline-size: 44px;
  block-size: 44px;
  border-radius: var(--radius-md);
  background-color: var(--color-accent-soft);
  color: var(--color-accent);
}

.fact__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-inline-size: 0;
  padding-block-start: 1px;
}

.fact__label {
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 650;
  letter-spacing: 0.08em;
  line-height: 1.5;
  text-transform: uppercase;
}

.fact__value {
  color: var(--color-text);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.5;
  text-wrap: pretty;
}
</style>
