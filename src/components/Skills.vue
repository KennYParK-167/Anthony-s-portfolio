<script setup>
/**
 * Skills — simple badges grouped by category (no percentages, no skill bars).
 * Edit groups/items in src/data/skills.js and labels in both locale files.
 */
import { useI18n } from 'vue-i18n'
import { Plus } from '@lucide/vue'

import BrandIcon from './BrandIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { otherTools, skillGroups } from '@/data/skills'

const { t } = useI18n()
</script>

<template>
  <section id="skills" class="section skills" aria-labelledby="skills-title">
    <div class="container">
      <SectionHeading
        index="03"
        :eyebrow="t('skills.eyebrow')"
        :title="t('skills.title')"
        :lead="t('skills.lead')"
        title-id="skills-title"
      />

      <div class="skills__grid">
        <article
          v-for="(group, groupIndex) in skillGroups"
          :key="group.id"
          v-reveal="{ delay: groupIndex * 90 }"
          class="skill-group card"
        >
          <div class="skill-group__header">
            <span class="skill-group__icon">
              <component :is="group.icon" :size="22" :stroke-width="1.8" aria-hidden="true" />
            </span>

            <div class="skill-group__text">
              <h3 class="skill-group__title">{{ t(`skills.groups.${group.id}.title`) }}</h3>
              <p class="skill-group__description">{{ t(`skills.groups.${group.id}.description`) }}</p>
            </div>
          </div>

          <ul class="skill-group__badges" role="list">
            <li v-for="item in group.items" :key="item.id">
              <span class="badge skill-badge">
                <BrandIcon v-if="item.brand" :icon="item.brand" :size="15" class="badge__icon" />
                <component
                  :is="item.icon"
                  v-else
                  :size="15"
                  :stroke-width="1.9"
                  class="badge__icon"
                  aria-hidden="true"
                />
                {{ t(`skills.items.${item.id}`) }}
              </span>
            </li>
          </ul>
        </article>
      </div>

      <!-- Other tools: add entries to `otherTools` in src/data/skills.js -->
      <aside v-reveal="{ delay: 140 }" class="skill-other" :aria-label="t('skills.other.title')">
        <div class="skill-other__heading">
          <span class="skill-other__icon">
            <Plus :size="18" :stroke-width="2" aria-hidden="true" />
          </span>
          <div>
            <h3 class="skill-other__title">{{ t('skills.other.title') }}</h3>
            <p class="skill-other__description">{{ t('skills.other.description') }}</p>
          </div>
        </div>

        <ul class="skill-other__badges" role="list">
          <li v-for="tool in otherTools" :key="tool">
            <span class="badge skill-badge">{{ tool }}</span>
          </li>
          <li v-if="otherTools.length === 0">
            <span class="badge badge--placeholder">{{ t('skills.other.empty') }}</span>
          </li>
        </ul>
      </aside>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.skills__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px;
  }
}

.skill-group {
  display: flex;
  flex-direction: column;
  padding: 24px;

  @include respond(md) {
    padding: 32px;
  }
}

.skill-group__header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.skill-group__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  inline-size: 48px;
  block-size: 48px;
  border-radius: var(--radius-md);
  background-color: var(--color-accent-soft);
  color: var(--color-accent);
}

.skill-group__text {
  min-inline-size: 0;
}

.skill-group__title {
  font-size: 1.25rem;
  font-weight: 750;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.skill-group__description {
  margin-block-start: 4px;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
  line-height: 1.6;
}

.skill-group__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-block-start: 24px;
}

.skill-badge {
  gap: 8px;
  max-inline-size: 100%;
  min-block-size: 40px;
  padding: 8px 16px;
  border-color: var(--color-border-strong);
  background-color: var(--color-surface);
  color: var(--color-text);
  font-size: 0.9375rem;
  font-weight: 550;
  line-height: 1.35;
  white-space: normal;

  .badge__icon {
    flex: none;
    color: var(--color-accent);
  }
}

// ── "Other tools" strip (dashed = extensible / placeholder) ───────────────────
.skill-other {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
  margin-block-start: 24px;
  padding: 24px;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);

  @include respond(md) {
    margin-block-start: 32px;
    padding: 24px 32px;
  }
}

.skill-other__heading {
  display: flex;
  align-items: center;
  gap: 16px;
  min-inline-size: 0;
}

.skill-other__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  inline-size: 40px;
  block-size: 40px;
  border-radius: var(--radius-md);
  background-color: var(--color-surface-muted);
  color: var(--color-text-muted);
}

.skill-other__title {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.01em;
}

.skill-other__description {
  margin-block-start: 2px;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  line-height: 1.5;
}

.skill-other__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
