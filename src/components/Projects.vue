<script setup>
/**
 * Projects — horizontal editorial rail.
 *
 * - Desktop with motion (>= 1024px): the rail is pinned and translated
 *   horizontally by ScrollTrigger while the visitor scrolls vertically; each
 *   card pops in as it enters (containerAnimation triggers) and its screenshot
 *   settles from a light zoom.
 * - Mobile / tablet with motion: the same rail becomes a native horizontal
 *   scroll-snap carousel with previous / next buttons.
 * - Reduced motion or no JavaScript: a plain responsive grid, so every project
 *   stays fully visible with no horizontal scrolling at all.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, ArrowRight } from '@lucide/vue'

import ProjectCard from './ProjectCard.vue'
import SectionHeading from './SectionHeading.vue'
import { projects } from '@/data/projects'
import { prefersReducedMotion } from '@/motion/gsap'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)
const currentEl = ref(null)
const fillEl = ref(null)

const pad = (value) => String(value).padStart(2, '0')

/* ── Rail progress (used by the pinned scroll and the native carousel) ─────── */
let viewportEl = null
let scrollTicking = false

function setProgress(value) {
  const p = Math.min(1, Math.max(0, value))

  if (fillEl.value) {
    fillEl.value.style.transform = `scaleX(${Math.max(0.035, p)})`
  }

  if (currentEl.value) {
    const index = Math.min(projects.length, Math.max(1, Math.round(p * (projects.length - 1)) + 1))
    currentEl.value.textContent = pad(index)
  }
}

function updateFromNativeScroll() {
  if (!viewportEl) return
  const max = viewportEl.scrollWidth - viewportEl.clientWidth
  setProgress(max > 0 ? viewportEl.scrollLeft / max : 0)
}

function handleViewportScroll() {
  if (scrollTicking) return
  scrollTicking = true
  window.requestAnimationFrame(() => {
    updateFromNativeScroll()
    scrollTicking = false
  })
}

// Previous / next controls of the native carousel (mobile + tablet).
function scrollRail(direction) {
  if (!viewportEl) return
  const panel = viewportEl.querySelector('.projects__panel')
  const track = viewportEl.querySelector('.projects__track')
  if (!panel || !track) return

  const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0

  viewportEl.scrollBy({
    left: direction * (panel.getBoundingClientRect().width + gap),
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  })
}

onMounted(() => {
  viewportEl = root.value?.querySelector('.projects__viewport') || null
  viewportEl?.addEventListener('scroll', handleViewportScroll, { passive: true })
  updateFromNativeScroll()
})

onBeforeUnmount(() => {
  viewportEl?.removeEventListener('scroll', handleViewportScroll)
})

/* ── GSAP motion ───────────────────────────────────────────────────────────── */
useGsap(root, ({ gsap, root }) => {
  const pinEl = root.querySelector('.projects__pin')
  const viewport = root.querySelector('.projects__viewport')
  const track = root.querySelector('.projects__track')
  const panels = [...root.querySelectorAll('.projects__panel')]

  if (!pinEl || !viewport || !track || !panels.length) return

  const mm = gsap.matchMedia()

  // Desktop: pin the rail and scrub it horizontally.
  mm.add('(min-width: 1024px)', () => {
    root.classList.add('is-pinned')
    viewport.removeAttribute('tabindex')

    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)

    setProgress(0)

    const horizontal = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pinEl,
        pin: true,
        scrub: 0.8,
        start: 'top top',
        end: () => `+=${distance()}`,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => setProgress(self.progress),
      },
    })

    // Pop-up entrance driven by the horizontal position of each card.
    panels.forEach((panel, index) => {
      const card = panel.querySelector('.project-card')
      const frame = panel.querySelector('.project-card__frame')
      if (!card) return

      const tilt = index % 2 === 0 ? -2 : 2

      gsap.fromTo(
        card,
        { scale: 0.84, y: 42, rotate: tilt, opacity: 0.2 },
        {
          scale: 1,
          y: 0,
          rotate: 0,
          opacity: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: panel,
            containerAnimation: horizontal,
            start: 'left 98%',
            end: 'left 62%',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      )

      if (frame) {
        gsap.fromTo(
          frame,
          { scale: 1.14 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              containerAnimation: horizontal,
              start: 'left 100%',
              end: 'left 52%',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        )
      }
    })

    return () => {
      root.classList.remove('is-pinned')
      setProgress(0)
    }
  })

  // Mobile / tablet: native horizontal swipe + controls, cards pop in on arrival.
  mm.add('(max-width: 1023px)', () => {
    root.classList.add('is-carousel')
    viewport.setAttribute('tabindex', '0')
    // Horizontal swipes inside the carousel stay native (Lenis smooths the
    // vertical page scroll everywhere else). Vertical swipes are handed over
    // to Lenis on the first vertical move so touching the carousel never
    // blocks page scrolling.
    viewport.setAttribute('data-lenis-prevent-touch', '')
    updateFromNativeScroll()

    let touchStart = null
    let restoreTimer = 0

    const onTouchStart = (event) => {
      if (event.touches.length !== 1) {
        touchStart = null
        return
      }
      const touch = event.touches[0]
      touchStart = { x: touch.clientX, y: touch.clientY }
    }

    const onTouchMove = (event) => {
      if (!touchStart || event.touches.length !== 1) return
      const touch = event.touches[0]
      const dx = Math.abs(touch.clientX - touchStart.x)
      const dy = Math.abs(touch.clientY - touchStart.y)
      if (dy > 6 && dy > dx) {
        viewport.removeAttribute('data-lenis-prevent-touch')
        touchStart = null
      }
    }

    const onTouchEnd = () => {
      touchStart = null
      if (viewport.hasAttribute('data-lenis-prevent-touch')) return
      // Restore after the event finishes so Lenis can apply touch inertia.
      window.clearTimeout(restoreTimer)
      restoreTimer = window.setTimeout(() => {
        if (root.classList.contains('is-carousel')) {
          viewport.setAttribute('data-lenis-prevent-touch', '')
        }
      }, 0)
    }

    viewport.addEventListener('touchstart', onTouchStart, { passive: true })
    viewport.addEventListener('touchmove', onTouchMove, { passive: true })
    viewport.addEventListener('touchend', onTouchEnd, { passive: true })
    viewport.addEventListener('touchcancel', onTouchEnd, { passive: true })

    panels.forEach((panel, index) => {
      const card = panel.querySelector('.project-card')
      if (!card) return

      gsap.from(card, {
        y: 54,
        opacity: 0,
        scale: 0.92,
        rotate: index % 2 === 0 ? -1.5 : 1.5,
        duration: 0.85,
        delay: index * 0.06,
        ease: 'back.out(1.5)',
        scrollTrigger: { trigger: track, start: 'top 88%', once: true },
      })
    })

    return () => {
      window.clearTimeout(restoreTimer)
      viewport.removeEventListener('touchstart', onTouchStart)
      viewport.removeEventListener('touchmove', onTouchMove)
      viewport.removeEventListener('touchend', onTouchEnd)
      viewport.removeEventListener('touchcancel', onTouchEnd)
      root.classList.remove('is-carousel')
      viewport.removeAttribute('tabindex')
      viewport.removeAttribute('data-lenis-prevent-touch')
      updateFromNativeScroll()
    }
  })

  return () => mm.revert()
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
    </div>

    <div class="projects__pin">
      <!-- Editorial rail header: index, count, hint + live progress -->
      <div class="container projects__rail-meta">
        <div class="projects__rail-left">
          <span class="projects__rail-label">{{ t('projects.indexLabel') }}</span>
          <span class="projects__rail-count">{{ t('projects.count', { count: projects.length }) }}</span>
        </div>

        <div class="projects__rail-right">
          <span class="projects__rail-hint">{{ t('projects.scrollHint') }}</span>
          <span class="projects__rail-current" aria-hidden="true">
            <span ref="currentEl">01</span>
            <span class="projects__rail-total">/ {{ pad(projects.length) }}</span>
          </span>
        </div>

        <div class="projects__rail-bottom">
          <span class="projects__rail-line" aria-hidden="true">
            <span ref="fillEl" class="projects__rail-fill"></span>
          </span>

          <div class="projects__rail-nav">
            <button
              type="button"
              class="projects__nav-btn"
              :aria-label="t('projects.prev')"
              @click="scrollRail(-1)"
            >
              <ArrowLeft :size="18" :stroke-width="1.8" aria-hidden="true" />
            </button>
            <button
              type="button"
              class="projects__nav-btn"
              :aria-label="t('projects.next')"
              @click="scrollRail(1)"
            >
              <ArrowRight :size="18" :stroke-width="1.8" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <!-- Rail viewport: pinned on desktop, native carousel on mobile, grid as fallback -->
      <div class="projects__viewport" role="region" :aria-label="t('projects.indexAria')">
        <div class="projects__track">
          <div v-for="(project, index) in projects" :key="project.id" class="projects__panel">
            <ProjectCard :project="project" :index="index" />
          </div>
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

  :deep(.section-heading) {
    margin-block-end: clamp(2.5rem, 5vw, 4rem);
  }
}

.projects__pin {
  position: relative;
  background-color: var(--color-bg);
}

// ── Rail meta: index, count, hint + progress line ────────────────────────────
.projects__rail-meta {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px 16px;
  margin-block-end: clamp(1rem, 2vw, 1.5rem);
  color: var(--color-text-muted);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}

.projects__rail-left {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 14px;
  min-inline-size: 0;
}

.projects__rail-label {
  color: var(--color-text);
}

.projects__rail-count {
  padding-inline-start: 14px;
  border-inline-start: 1px solid var(--color-border-strong);
}

// Right-hand meta, progress line and nav are only shown when the rail is
// actually interactive (carousel or pinned); the grid fallback stays calm.
.projects__rail-right,
.projects__rail-bottom,
.projects__rail-nav {
  display: none;
}

.projects__rail-current {
  color: var(--color-text);
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.06em;
  white-space: nowrap;
}

.projects__rail-total {
  color: var(--color-text-muted);
}

.projects__rail-line {
  position: relative;
  flex: 1;
  min-inline-size: 0;
  display: block;
  block-size: 1px;
  overflow: hidden;
  background-color: var(--color-border);
}

.projects__rail-fill {
  position: absolute;
  inset: 0;
  display: block;
  background-color: var(--color-accent);
  transform: scaleX(0.035);
  transform-origin: 0 50%;
  will-change: transform;
}

.projects__nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 44px;
  block-size: 44px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  background-color: transparent;
  color: var(--color-text);
  cursor: pointer;
  touch-action: manipulation;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);

  @include focus-ring(3px);

  @include hover {
    border-color: var(--color-text);
    background-color: var(--color-text);
    color: var(--color-bg);
  }
}

// ── Fallback: responsive grid (reduced motion / no JS) ───────────────────────
.projects__viewport {
  position: relative;
}

.projects__track {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(2.5rem, 5vw, 3.5rem);
  inline-size: min(calc(100% - 2 * var(--gutter)), var(--container-max));
  margin-inline: auto;

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: clamp(1.5rem, 3vw, 2.5rem);
  }
}

.projects__panel {
  min-inline-size: 0;
}

// ── Interactive modes: show meta, progress line and rail controls ────────────
.projects.is-carousel,
.projects.is-pinned {
  .projects__rail-right {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: flex-end;
    gap: 6px 14px;
    min-inline-size: 0;
  }

  .projects__rail-hint {
    display: none;

    @include respond(md) {
      display: inline;
    }
  }

  .projects__rail-bottom {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 12px;
  }
}

// ── Mobile / tablet: native horizontal scroll-snap carousel ──────────────────
.projects.is-carousel {
  .projects__viewport {
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--gutter);
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      display: none;
    }

    @include focus-ring(3px);
  }

  .projects__track {
    display: flex;
    align-items: flex-start;
    gap: clamp(1rem, 3vw, 2rem);
    inline-size: max-content;
    margin-inline: 0;
    padding-inline: var(--gutter);
    padding-block: 6px 14px;
  }

  .projects__panel {
    flex: none;
    inline-size: min(82vw, 34rem);
    scroll-snap-align: center;

    @include respond(md) {
      inline-size: min(62vw, 36rem);
    }
  }

  .projects__rail-nav {
    display: inline-flex;
    flex: none;
    gap: 6px;
  }
}

// ── Desktop: pinned, scroll-scrubbed horizontal rail ─────────────────────────
@include respond(lg) {
  .projects.is-pinned .projects__pin {
    display: flex;
    flex-direction: column;
    block-size: 100svh;
    padding-block: calc(var(--header-height) + 14px) 18px;
  }

  .projects.is-pinned .projects__rail-meta {
    flex: none;
  }

  .projects.is-pinned .projects__viewport {
    display: flex;
    flex: 1;
    align-items: center;
    min-block-size: 0;
    overflow: clip;
  }

  .projects.is-pinned .projects__track {
    display: flex;
    align-items: center;
    block-size: 100%;
    inline-size: max-content;
    margin-inline: 0;
    gap: clamp(2rem, 4vw, 4rem);
    padding-inline: max(var(--gutter), calc((100% - var(--container-max)) / 2));
    padding-block: 0;
  }

  .projects.is-pinned .projects__panel {
    flex: none;
    inline-size: clamp(20rem, min(44vw, 60vh), 36rem);
  }
}

@include reduced-motion {
  .projects__rail-fill {
    will-change: auto;
  }
}
</style>
