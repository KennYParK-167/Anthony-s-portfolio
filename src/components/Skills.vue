<script setup>
/**
 * Skills — framed skill cards: oversized group titles, simple badges
 * (no percentages, no skill bars) arranged in crisp frames.
 *
 * With motion allowed, each frame reveals with a springy bounce and its skill
 * tiles first appear in a shuffled order, then rearrange into their natural
 * order through GSAP Flip (elastic overshoot). Hover / press on a tile adds a
 * small bouncy lift. Under reduced motion or without JS everything stays in
 * its natural order and is fully visible.
 *
 * Edit groups/items in src/data/skills.js and labels in both locale files.
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus } from '@lucide/vue'

import BrandIcon from './BrandIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { otherTools, skillGroups } from '@/data/skills'
import { Flip, ScrollTrigger } from '@/motion/gsap'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

useGsap(root, ({ gsap, root }) => {
  const cleanups = []

  root.querySelectorAll('.skill-group').forEach((group) => {
    const index = group.querySelector('.skill-group__index')
    const icon = group.querySelector('.skill-group__icon')
    const title = group.querySelector('.skill-group__title')
    const description = group.querySelector('.skill-group__description')
    const badgesList = group.querySelector('.skill-group__badges')
    const items = badgesList ? [...badgesList.children] : []
    // Fade the tile faces, not their <li> wrappers: Flip restores the wrapper
    // inline styles on completion, so wrappers must keep their natural opacity.
    const tiles = items.map((item) => item.querySelector('.skill-badge')).filter(Boolean)

    // Visually shuffle the tiles until they scroll into view (DOM order and
    // reading order are untouched) and give them a slight scatter; Flip then
    // springs them into their natural, upright layout.
    const shuffled = items.length > 1
    if (shuffled) {
      items.forEach((item, i) => {
        item.style.order = String(items.length - 1 - i)
        gsap.set(item, {
          rotate: i % 2 === 0 ? -3 : 3,
          y: i % 2 === 0 ? 9 : -7,
        })
      })
      cleanups.push(() => items.forEach((item) => item.style.removeProperty('order')))
    }

    // Initial states (only reached when motion is allowed).
    gsap.set(group, { opacity: 0, y: 34 })
    if (index) gsap.set(index, { opacity: 0, x: -16 })
    if (icon) gsap.set(icon, { opacity: 0, scale: 0.35, rotate: -90 })
    if (title) gsap.set(title, { opacity: 0, y: 22, clipPath: 'inset(0 0 100% 0)' })
    if (description) gsap.set(description, { opacity: 0, y: 16 })
    if (tiles.length) gsap.set(tiles, { opacity: 0 })

    // Frame + header: bouncy reveal when the card enters the viewport.
    const headerTl = gsap.timeline({
      scrollTrigger: { trigger: group, start: 'top 84%', once: true },
      defaults: { ease: 'back.out(1.9)' },
    })
    headerTl.to(group, { opacity: 1, y: 0, duration: 0.9, ease: 'back.out(1.35)' }, 0)
    if (index) headerTl.to(index, { opacity: 1, x: 0, duration: 0.55, ease: 'power3.out' }, 0.06)
    if (icon) headerTl.to(icon, { opacity: 1, scale: 1, rotate: 0, duration: 0.8, ease: 'back.out(2.4)' }, 0.08)
    if (title) {
      headerTl.to(
        title,
        { opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)', duration: 0.85, ease: 'expo.out' },
        0.12,
      )
    }
    if (description) {
      headerTl.to(description, { opacity: 1, y: 0, duration: 0.65, ease: 'back.out(1.6)' }, 0.2)
    }

    // Skill tiles: shuffled order → natural order with a springy bounce.
    if (items.length) {
      let flipTween = null
      cleanups.push(() => flipTween?.kill())

      const revealBadges = () => {
        const state = shuffled ? Flip.getState(items) : null
        if (shuffled) {
          items.forEach((item) => item.style.removeProperty('order'))
          gsap.set(items, { rotate: 0, y: 0 })
        }

        gsap.to(tiles, { opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' })

        if (state) {
          flipTween = Flip.from(state, {
            duration: 1.05,
            ease: 'elastic.out(1, 0.6)',
            stagger: 0.07,
            // Tiles own their fade separately; Flip only animates layout.
            fade: false,
          })
        }
      }

      // Created inside gsap.context() so it is reverted on unmount.
      ScrollTrigger.create({
        trigger: badgesList,
        start: 'top 90%',
        once: true,
        onEnter: revealBadges,
      })
    }
  })

  // "Other tools" frame: heading + icon bounce in, placeholder badge pops.
  const other = root.querySelector('.skill-other')
  if (other) {
    const heading = other.querySelector('.skill-other__heading')
    const icon = other.querySelector('.skill-other__icon')
    const badges = other.querySelectorAll('.badge')

    gsap.set(other, { opacity: 0 })
    if (heading) gsap.set(heading, { opacity: 0, y: 18 })
    if (icon) gsap.set(icon, { opacity: 0, scale: 0.35, rotate: -90 })
    if (badges.length) gsap.set(badges, { opacity: 0, scale: 0.6, y: 12 })

    const otherTl = gsap.timeline({
      scrollTrigger: { trigger: other, start: 'top 88%', once: true },
      defaults: { ease: 'back.out(2)' },
    })
    otherTl.to(other, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0)
    if (heading) otherTl.to(heading, { opacity: 1, y: 0, duration: 0.7, ease: 'back.out(1.8)' }, 0.06)
    if (icon) otherTl.to(icon, { opacity: 1, scale: 1, rotate: 0, duration: 0.75, ease: 'back.out(2.5)' }, 0.09)
    if (badges.length) {
      otherTl.to(badges, { opacity: 1, scale: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.16)
    }
  }

  return () => cleanups.forEach((cleanup) => cleanup())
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
  gap: clamp(1rem, 2.5vw, 1.75rem);
  align-items: stretch;

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

// ── Framed skill cards ("cadres") ────────────────────────────────────────────
.skill-group {
  position: relative;
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
  padding: clamp(20px, 2.6vw, 32px);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);

  // Short accent tick on the top edge.
  &::before {
    content: '';
    position: absolute;
    inset-block-start: -1px;
    inset-inline-start: clamp(20px, 2.6vw, 32px);
    inline-size: 44px;
    block-size: 2px;
    background-color: var(--color-accent);
  }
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
  border-radius: var(--radius-xs);
  background-color: var(--color-bg);
  color: var(--color-accent);
}

.skill-group__description {
  margin-block-start: 14px;
  max-inline-size: 36ch;
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.6;
}

// Skill tiles: framed mini-cards that rearrange into place.
.skill-group__badges {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr));
  gap: 10px;
  margin-block-start: auto;
  padding-block-start: clamp(1.25rem, 2.5vw, 2rem);

  > li {
    display: flex;
    min-inline-size: 0;
  }
}

.skill-badge {
  inline-size: 100%;
  min-block-size: 64px;
  justify-content: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-color: var(--color-border-strong);
  border-radius: var(--radius-md);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-size: clamp(0.9375rem, 0.9rem + 0.2vw, 1.0625rem);
  font-weight: 550;
  line-height: 1.3;
  white-space: normal;
  text-align: start;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1);

  .badge__icon {
    flex: none;
    inline-size: 20px;
    block-size: 20px;
    color: var(--color-accent);
    transition:
      color var(--transition-fast),
      transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  @include hover {
    border-color: var(--color-text);
    background-color: var(--color-text);
    color: var(--color-bg);
    transform: translateY(-4px) rotate(-1.2deg);

    .badge__icon {
      color: var(--color-bg);
      transform: rotate(-8deg) scale(1.08);
    }
  }

  &:active {
    transform: translateY(-1px) scale(0.98);
  }
}

// ── "Other tools" framed strip ───────────────────────────────────────────────
.skill-other {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px 28px;
  margin-block-start: clamp(1rem, 2.5vw, 1.75rem);
  padding: clamp(20px, 3vw, 28px);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  background-color: var(--color-surface);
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
  border-radius: var(--radius-xs);
  background-color: var(--color-bg);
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

  .badge {
    min-block-size: 42px;
    padding: 8px 16px;
    border-radius: var(--radius-md);
    background-color: var(--color-bg);
    font-size: 0.9375rem;
  }
}

@include reduced-motion {
  .skill-badge {
    transition: none;

    &:hover,
    &:active {
      transform: none;

      .badge__icon {
        transform: none;
      }
    }
  }
}
</style>
