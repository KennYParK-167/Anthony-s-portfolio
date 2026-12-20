<script setup>
/**
 * Projects — editorial index (numbered hairline rows) + a staggered grid of
 * large rounded media cards. Screenshots zoom out from 1.28 → 1 while they
 * scroll through the viewport (GSAP ScrollTrigger scrub).
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight } from '@lucide/vue'

import ProjectCard from './ProjectCard.vue'
import SectionHeading from './SectionHeading.vue'
import { projects } from '@/data/projects'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

useGsap(root, ({ gsap, root }) => {
  // Index rows rise one after another.
  const rows = root.querySelectorAll('.projects__index-row')
  gsap.from(rows, {
    y: 28,
    opacity: 0,
    duration: 0.8,
    ease: 'expo.out',
    stagger: 0.06,
    scrollTrigger: {
      trigger: root.querySelector('.projects__index'),
      start: 'top 86%',
      once: true,
    },
  })

  // Each screenshot zooms out as its card travels up the viewport.
  root.querySelectorAll('.project-card__frame').forEach((frame) => {
    const media = frame.closest('.project-card__media')
    if (!media) return

    gsap.fromTo(
      frame,
      { scale: 1.28 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: media,
          start: 'top bottom',
          end: 'center 42%',
          scrub: true,
        },
      },
    )
  })
})
</script>

<template>
  <section
    id="projects"
    ref="root"
    class="section projects"
    data-tone="ink"
    aria-labelledby="projects-title"
  >
    <div class="container">
      <SectionHeading
        index="02"
        :eyebrow="t('projects.eyebrow')"
        :title="t('projects.title')"
        :lead="t('projects.lead')"
        title-id="projects-title"
      />

      <!-- Numbered index: number left, project name right, hairline underline -->
      <div class="projects__index">
        <div class="projects__index-head">
          <span class="projects__index-label">{{ t('projects.indexLabel') }}</span>
          <span class="projects__count">{{ t('projects.count', { count: projects.length }) }}</span>
        </div>

        <ol class="projects__index-list" role="list" :aria-label="t('projects.indexAria')">
          <li v-for="(project, index) in projects" :key="project.id" class="projects__index-row">
            <a
              class="projects__index-link"
              :href="`#project-${project.id}`"
              :aria-label="t('projects.goTo', { project: t(`projects.items.${project.id}.title`) })"
            >
              <span class="projects__index-num" aria-hidden="true">
                {{ String(index + 1).padStart(2, '0') }}
              </span>
              <span class="projects__index-name">{{ t(`projects.items.${project.id}.title`) }}</span>
              <ArrowUpRight class="projects__index-arrow" :size="22" :stroke-width="1.7" aria-hidden="true" />
            </a>
          </li>
        </ol>
      </div>

      <!-- Media cards -->
      <div class="projects__grid">
        <div
          v-for="(project, index) in projects"
          :key="project.id"
          v-reveal="{ delay: project.wide ? 0 : (index % 2) * 90, y: 60 }"
          class="projects__item"
          :class="{ 'projects__item--wide': project.wide }"
        >
          <ProjectCard :project="project" :index="index" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.projects {
  background-color: var(--color-bg);
  color: var(--color-text);
}

// ── Index ────────────────────────────────────────────────────────────────────
.projects__index {
  margin-block-end: clamp(3.5rem, 8vw, 7rem);
  max-inline-size: 62rem;
}

.projects__index-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding-block-end: 12px;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
}

.projects__count {
  flex: none;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

.projects__index-list {
  border-block-start: 1px solid var(--color-border);
}

.projects__index-row {
  border-block-end: 1px solid var(--color-border);
}

.projects__index-link {
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  min-block-size: 56px;
  padding-block: 10px;
  border-radius: 4px;
  color: var(--color-text);
  transition: color var(--transition-fast);

  @include focus-ring(3px);

  @include hover {
    color: var(--color-accent);

    .projects__index-arrow {
      color: var(--color-accent);
      transform: translate(3px, -3px);
    }
  }
}

.projects__index-num {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.06em;
}

.projects__index-name {
  font-family: var(--font-display);
  font-size: clamp(1.125rem, 0.95rem + 0.75vw, 1.875rem);
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.projects__index-arrow {
  flex: none;
  color: var(--color-text-muted);
  transition:
    color var(--transition-fast),
    transform var(--transition-base);
}

// ── Grid ─────────────────────────────────────────────────────────────────────
.projects__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  row-gap: clamp(3.5rem, 7vw, 6rem);

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: clamp(1.5rem, 3vw, 2.5rem);
  }
}

.projects__item {
  display: flex;
  min-inline-size: 0;
}

// Alternating vertical offset for an editorial, hand-placed rhythm.
@include respond(lg) {
  .projects__item:nth-child(even):not(.projects__item--wide) {
    margin-block-start: clamp(2.5rem, 5vw, 5rem);
  }
}

// The 5th project (Linux App) spans both columns from tablet upwards.
.projects__item--wide {
  @include respond(md) {
    grid-column: 1 / -1;
  }
}
</style>
