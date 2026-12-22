<script setup>
/**
 * ProjectCard — one project: framed screenshot, title, description,
 * editable tech badges, "Demo" button (when a demo exists) and "Code" button.
 *
 * Screenshot loading strategy (never a fake screenshot):
 *   1. local optimized WebP from /public/projects/<id>.webp
 *   2. if that file fails and a demo exists → live screenshot service (thum.io)
 *   3. if both fail → elegant ProjectFallback placeholder
 * Refresh local screenshots with `npm run capture`.
 */
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ExternalLink } from '@lucide/vue'
import { siGithub } from 'simple-icons'

import BrandIcon from './BrandIcon.vue'
import ProjectFallback from './ProjectFallback.vue'

const props = defineProps({
  /** Project entry from src/data/projects.js */
  project: {
    type: Object,
    required: true,
  },
})

const { t } = useI18n()

const itemKey = computed(() => `projects.items.${props.project.id}`)
const title = computed(() => t(`${itemKey.value}.title`))
const description = computed(() => t(`${itemKey.value}.description`))
const alt = computed(() => t(`${itemKey.value}.alt`))

// Screenshot fallback chain: local file → thum.io (only if there is a demo) → placeholder.
const imageStage = ref('local') // 'local' | 'remote' | 'fallback'
const imageLoaded = ref(false)

const remoteScreenshot = computed(() => {
  if (!props.project.demo) return null
  return `https://image.thum.io/get/width/1200/crop/750/noanimate/${props.project.demo}`
})

const imageSrc = computed(() => {
  if (imageStage.value === 'local') return props.project.image
  if (imageStage.value === 'remote') return remoteScreenshot.value
  return null
})

function handleImageError() {
  if (imageStage.value === 'local' && remoteScreenshot.value) {
    imageStage.value = 'remote'
    imageLoaded.value = false
    return
  }
  imageStage.value = 'fallback'
}

// Reset the chain if the project changes (e.g. when the list is reordered live).
watch(
  () => props.project.id,
  () => {
    imageStage.value = 'local'
    imageLoaded.value = false
  },
)
</script>

<template>
  <article
    :id="`project-${project.id}`"
    class="project-card"
    :class="{ 'project-card--wide': project.wide }"
  >
    <!-- Screenshot / fallback -->
    <div class="project-card__media">
      <div class="project-card__frame">
        <img
          v-if="imageSrc"
          :key="imageStage"
          class="project-card__image"
          :class="{ 'is-loaded': imageLoaded }"
          :src="imageSrc"
          :alt="alt"
          width="1200"
          height="750"
          loading="lazy"
          decoding="async"
          @load="imageLoaded = true"
          @error="handleImageError"
        />

        <ProjectFallback
          v-else
          :id="project.id"
          :name="title"
          :hint="t('projects.fallbackLabel')"
          :alt="`${title} - ${t('projects.fallbackLabel')}`"
        />
      </div>
    </div>

    <!-- Text content -->
    <div class="project-card__body">
      <div class="project-card__heading">
        <h3 class="project-card__title">{{ title }}</h3>
      </div>

      <p class="project-card__description">{{ description }}</p>

      <!-- Tech badges: edit `tech` in src/data/projects.js -->
      <ul
        v-if="project.tech?.length"
        class="project-card__tech"
        role="list"
        :aria-label="t('projects.techLabel')"
      >
        <li v-for="tech in project.tech" :key="tech">
          <span class="badge badge--tech">{{ tech }}</span>
        </li>
      </ul>
      <p v-else class="project-card__tech">
        <span class="badge badge--tech badge--placeholder">{{ t('projects.techPlaceholder') }}</span>
      </p>

      <!-- Actions: Demo only when project.demo exists; Code always -->
      <div class="project-card__actions">
        <a
          v-if="project.demo"
          class="btn btn--primary btn--sm"
          :href="project.demo"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="t('projects.demoAria', { project: title })"
        >
          {{ t('projects.demo') }}
          <ExternalLink class="btn__icon" :size="16" :stroke-width="2" aria-hidden="true" />
        </a>

        <a
          class="btn btn--sm"
          :class="project.demo ? 'btn--secondary' : 'btn--primary'"
          :href="project.code"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="t('projects.codeAria', { project: title })"
        >
          <BrandIcon :icon="siGithub" :size="16" />
          {{ t('projects.code') }}
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.project-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  scroll-margin-top: calc(var(--header-height) + 1.5rem);

  @include hover {
    .project-card__image {
      transform: scale(1.045);
    }

    .project-card__title {
      color: var(--color-accent);
    }
  }
}

// ── Media: framed screenshot with crisp hairline corners ─────────────────────
.project-card__media {
  position: relative;
  flex: none;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-muted);
}

// Browsers without aspect-ratio (Chrome < 88, older WebViews) keep the same
// 16:10 preview box using the classic padding-ratio trick.
@supports not (aspect-ratio: 16 / 10) {
  .project-card__media::before {
    content: '';
    display: block;
    padding-top: 62.5%;
  }

  .project-card__frame {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
}

.project-card__frame {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: 50% 50%;
  will-change: transform;
}

.project-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
  opacity: 0;
  transition:
    opacity 480ms ease,
    transform 900ms var(--ease-out);

  &.is-loaded {
    opacity: 1;
  }
}

// ── Body ─────────────────────────────────────────────────────────────────────
.project-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding-top: clamp(1.125rem, 2.4vw, 1.75rem);
}

.project-card__title {
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.625rem, 1.25rem + 1.2vw, 2.5rem);
  font-weight: 750;
  line-height: 1.02;
  letter-spacing: -0.035em;
  transition: color var(--transition-fast);
}

.project-card__description {
  margin-top: 0.625rem;
  max-width: 46ch;
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.65;
}

.project-card__tech {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.project-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  margin-top: 1.5rem;
}

@include reduced-motion {
  .project-card {
    .project-card__image {
      transition: opacity 300ms ease;
    }

    &:hover .project-card__image {
      transform: none;
    }
  }

  .project-card__frame {
    will-change: auto;
  }
}
</style>
