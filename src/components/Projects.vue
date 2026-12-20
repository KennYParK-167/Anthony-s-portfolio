<script setup>
/**
 * Projects — grid of all projects (data: src/data/projects.js).
 * The card marked `wide: true` spans the full row on tablet/desktop.
 */
import { useI18n } from 'vue-i18n'

import ProjectCard from './ProjectCard.vue'
import SectionHeading from './SectionHeading.vue'
import { projects } from '@/data/projects'

const { t } = useI18n()
</script>

<template>
  <section id="projects" class="section section--subtle projects" aria-labelledby="projects-title">
    <div class="container">
      <div class="projects__header">
        <SectionHeading
          index="02"
          :eyebrow="t('projects.eyebrow')"
          :title="t('projects.title')"
          :lead="t('projects.lead')"
          title-id="projects-title"
        />

        <p v-reveal="{ delay: 120 }" class="projects__count">
          {{ t('projects.count', { count: projects.length }) }}
        </p>
      </div>

      <div class="projects__grid">
        <div
          v-for="(project, index) in projects"
          :key="project.id"
          v-reveal="{ delay: project.wide ? 0 : (index % 2) * 90 }"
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

.projects__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 32px;
  margin-block-end: clamp(2.5rem, 5vw, 4rem);

  :deep(.section-heading) {
    margin-block-end: 0;
  }
}

.projects__count {
  flex: none;
  margin-block-end: 6px;
  padding: 8px 16px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-pill);
  background-color: var(--color-surface);
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.4;
  white-space: nowrap;
}

.projects__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 32px;
  }
}

.projects__item {
  display: flex;
  min-inline-size: 0;
}

// The 5th project (Linux App) spans both columns from tablet upwards.
.projects__item--wide {
  @include respond(md) {
    grid-column: 1 / -1;
  }
}
</style>
