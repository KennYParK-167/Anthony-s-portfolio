<script setup>
/**
 * Skills — editorial toolkit rows: oversized group titles, simple badges
 * (no percentages, no skill bars) that pop in with a soft stagger on scroll.
 * Edit groups/items in src/data/skills.js and labels in both locale files.
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus } from '@lucide/vue'

import BrandIcon from './BrandIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { otherTools, skillGroups } from '@/data/skills'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

useGsap(root, ({ gsap, root }) => {
  const blocks = root.querySelectorAll('.skill-group, .skill-other')

  blocks.forEach((block) => {
    gsap.from(block, {
      y: 46,
      opacity: 0,
      duration: 0.95,
      ease: 'expo.out',
      scrollTrigger: { trigger: block, start: 'top 86%', once: true },
    })
  })

  root.querySelectorAll('.skill-group').forEach((group) => {
    gsap.from(group.querySelectorAll('.skill-badge'), {
      y: 20,
      opacity: 0,
      scale: 0.9,
      duration: 0.65,
      ease: 'back.out(1.6)',
      stagger: 0.07,
      scrollTrigger: { trigger: group, start: 'top 78%', once: true },
    })
  })
})
</script>

<template>
  <section id="skills" ref="root" class="section skills" aria-labelledby="skills-title">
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
          class="skill-group"
        >
          <div class="skill-group__header">
            <span class="skill-group__index" aria-hidden="true">0{{ groupIndex + 1 }}</span>

            <div class="skill-group__text">
              <h3 class="skill-group__title">
                <span class="skill-group__icon">
                  <component :is="group.icon" :size="22" :stroke-width="1.8" aria-hidden="true" />
                </span>
                {{ t(`skills.groups.${group.id}.title`) }}
              </h3>
              <p class="skill-group__description">{{ t(`skills.groups.${group.id}.description`) }}</p>
            </div>
          </div>

          <ul class="skill-group__badges" role="list">
            <li v-for="item in group.items" :key="item.id">
              <span class="badge skill-badge">
                <BrandIcon v-if="item.brand" :icon="item.brand" :size="20" class="badge__icon" />
                <component
                  :is="item.icon"
                  v-else
                  :size="20"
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
      <aside class="skill-other" :aria-label="t('skills.other.title')">
        <div class="skill-other__heading">
          <span class="skill-other__icon" aria-hidden="true">
            <Plus :size="18" :stroke-width="2" />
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

.skills {
  background-color: var(--color-bg);
  color: var(--color-text);
}

.skills__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  column-gap: clamp(2rem, 5vw, 5rem);

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.skill-group {
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
  padding-block: 22px clamp(2.25rem, 4vw, 3.25rem);
  border-block-start: 1px solid var(--color-border-strong);
}

.skill-group__header {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 14px;

  @include respond(md) {
    gap: 20px;
  }
}

.skill-group__index {
  padding-block-start: 8px;
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  line-height: 1.6;
}

.skill-group__text {
  min-inline-size: 0;
}

.skill-group__title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.875rem, 1.4rem + 1.5vw, 2.875rem);
  font-weight: 750;
  line-height: 1;
  letter-spacing: -0.04em;
}

.skill-group__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  inline-size: 46px;
  block-size: 46px;
  border: 1px solid var(--color-border-strong);
  border-radius: 50%;
  color: var(--color-accent);
}

.skill-group__description {
  margin-block-start: 14px;
  max-inline-size: 36ch;
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.6;
}

.skill-group__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-block-start: clamp(1.5rem, 3vw, 2.25rem);
}

.skill-badge {
  gap: 10px;
  max-inline-size: 100%;
  min-block-size: 48px;
  padding: 10px 20px;
  border-color: var(--color-border-strong);
  background-color: transparent;
  color: var(--color-text);
  font-size: clamp(0.9375rem, 0.9rem + 0.2vw, 1.0625rem);
  font-weight: 550;
  line-height: 1.3;
  white-space: normal;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-base);

  .badge__icon {
    flex: none;
    inline-size: 19px;
    block-size: 19px;
    color: var(--color-accent);
    transition: color var(--transition-fast);
  }

  @include hover {
    border-color: var(--color-text);
    background-color: var(--color-text);
    color: var(--color-bg);
    transform: translateY(-2px);

    .badge__icon {
      color: var(--color-bg);
    }
  }
}

// ── "Other tools" strip (dashed = extensible / placeholder) ───────────────────
.skill-other {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px 28px;
  margin-block-start: clamp(0.5rem, 2vw, 1.5rem);
  padding: clamp(20px, 3vw, 28px);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-xl);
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
  inline-size: 44px;
  block-size: 44px;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  color: var(--color-text-muted);
}

.skill-other__title {
  font-family: var(--font-display);
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.skill-other__description {
  margin-block-start: 4px;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  line-height: 1.5;
}

.skill-other__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@include reduced-motion {
  .skill-badge {
    transition: none;

    &:hover {
      transform: none;
    }
  }
}
</style>
