<script setup>
/**
 * Skills — editorial toolbox rows: framed icon, oversized group title,
 * simple inline badges (no percentages, no skill bars).
 *
 * With motion allowed, each row reveals with a springy bounce and its badges
 * first appear in a shuffled order, then rearrange into their natural order
 * through GSAP Flip (elastic overshoot) and settle with a slight random tilt.
 * Badges are informational, not interactive, so they carry no hover/press
 * affordance. Under reduced motion or without JS everything stays in its
 * natural order and is fully visible.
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
    const icon = group.querySelector('.skill-group__icon')
    const title = group.querySelector('.skill-group__title')
    const description = group.querySelector('.skill-group__description')
    const badgesList = group.querySelector('.skill-group__badges')
    const items = badgesList ? [...badgesList.children] : []
    // Fade the badge faces, not their <li> wrappers: Flip restores the wrapper
    // inline styles on completion, so wrappers must keep their natural opacity.
    const tiles = items.map((item) => item.querySelector('.skill-badge')).filter(Boolean)

    // Each badge gets its own slight random tilt for the settled layout
    // (kept out of near-zero so the composition never looks rigidly straight).
    // Vertical offsets stay at 0 so badges remain aligned on their rows.
    const settled = items.map(() => {
      const angle = 1.1 + Math.random() * 2.3
      return {
        rotate: Number(((Math.random() < 0.5 ? -angle : angle)).toFixed(2)),
        y: 0,
      }
    })
    // Avoid a whole group leaning the same way by chance.
    if (settled.length > 1 && settled.every((item) => item.rotate > 0)) {
      settled[Math.floor(Math.random() * settled.length)].rotate *= -1
    } else if (settled.length > 1 && settled.every((item) => item.rotate < 0)) {
      settled[Math.floor(Math.random() * settled.length)].rotate *= -1
    }

    // Visually shuffle the badges until they scroll into view (DOM order and
    // reading order are untouched) and give them a wider scatter; Flip then
    // springs them into their natural positions with their random tilts.
    const shuffled = items.length > 1
    if (shuffled) {
      items.forEach((item, i) => {
        item.style.order = String(items.length - 1 - i)
        gsap.set(item, {
          rotate: settled[i].rotate + (i % 2 === 0 ? -5 : 5),
          y: settled[i].y + (i % 2 === 0 ? 11 : -9),
        })
      })
      cleanups.push(() => items.forEach((item) => item.style.removeProperty('order')))
    } else {
      items.forEach((item, i) => gsap.set(item, settled[i]))
    }

    // Initial states (only reached when motion is allowed).
    gsap.set(group, { opacity: 0, y: 34 })
    if (icon) gsap.set(icon, { opacity: 0, scale: 0.35, rotate: -90 })
    if (title) gsap.set(title, { opacity: 0, y: 22, clipPath: 'inset(0 0 100% 0)' })
    if (description) gsap.set(description, { opacity: 0, y: 16 })
    if (tiles.length) gsap.set(tiles, { opacity: 0 })

    // Row + header: bouncy reveal when the group enters the viewport.
    const headerTl = gsap.timeline({
      scrollTrigger: { trigger: group, start: 'clamp(top 50%)', once: true },
      defaults: { ease: 'back.out(1.9)' },
    })
    headerTl.to(group, { opacity: 1, y: 0, duration: 0.9, ease: 'back.out(1.35)' }, 0)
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

    // Skill badges: shuffled order → natural order with a springy bounce.
    if (items.length) {
      let flipTween = null
      cleanups.push(() => flipTween?.kill())

      const revealBadges = () => {
        const state = shuffled ? Flip.getState(items) : null
        if (shuffled) {
          items.forEach((item, i) => {
            item.style.removeProperty('order')
            gsap.set(item, settled[i])
          })
        }

        gsap.to(tiles, { opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' })

        if (state) {
          flipTween = Flip.from(state, {
            duration: 1.05,
            ease: 'elastic.out(1, 0.6)',
            stagger: 0.07,
            // Badges own their fade separately; Flip only animates layout.
            fade: false,
          })
        }
      }

      // Created inside gsap.context() so it is reverted on unmount.
      ScrollTrigger.create({
        trigger: badgesList,
        start: 'clamp(top 50%)',
        once: true,
        onEnter: revealBadges,
      })
    }
  })

  // "Other tools" strip: heading + icon bounce in, placeholder badge pops.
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
      scrollTrigger: { trigger: other, start: 'clamp(top 50%)', once: true },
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
        :eyebrow="t('skills.eyebrow')"
        :title="t('skills.title')"
        :lead="t('skills.lead')"
        title-id="skills-title"
      />

      <div class="skills__grid">
        <article
          v-for="group in skillGroups"
          :key="group.id"
          class="skill-group"
          :class="{ 'skill-group--wide': group.id === 'development' }"
        >
          <div class="skill-group__header">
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
  --skills-accent: #fde74c;
  --skills-tile: #0a0a0a;

  background-color: var(--color-bg);
  color: var(--color-text);
}

.skills__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  column-gap: clamp(2rem, 4.5vw, 4.5rem);
  row-gap: clamp(3.25rem, 11vw, 4.25rem);
  align-items: start;

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: clamp(2.25rem, 4vw, 3.25rem);
  }
}

// ── Toolbox rows (editorial, no framed cards) ────────────────────────────────
.skill-group {
  min-width: 0;
  padding-top: clamp(0.875rem, 1.4vw, 1.25rem);
  border-top: 1px solid var(--color-border-strong);
  background-color: transparent;

  @include respond(md) {
    &--wide {
      grid-column: 1 / -1;
    }
  }
}

.skill-group__header {
  min-width: 0;
}

.skill-group__text {
  min-width: 0;
}

.skill-group__title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.875rem;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.875rem, 1.4rem + 1.5vw, 2.75rem);
  font-weight: 750;
  line-height: 1;
  letter-spacing: -0.04em;
}

.skill-group__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 3.125rem;
  height: 3.125rem;
  border: 1px solid var(--skills-accent);
  border-radius: var(--radius-xs);
  background-color: var(--skills-tile);
  color: var(--skills-accent);
}

.skill-group__description {
  margin-top: 0.875rem;
  max-width: 36ch;
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.6;
}

// Skill badges: simple inline badges, larger labels, bouncy rearrangement.
.skill-group__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem 1.25rem;
  margin-top: clamp(1.5rem, 3vw, 2.25rem);

  > li {
    display: flex;
    max-width: 100%;
    min-width: 0;
  }
}

.skill-badge {
  max-width: 100%;
  min-height: 3.375rem;
  justify-content: flex-start;
  gap: 0.625rem;
  padding: 0.625rem 1.125rem;
  border-color: var(--color-border-strong);
  border-radius: var(--radius-sm);
  background-color: transparent;
  color: var(--color-text);
  font-size: clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem);
  font-weight: 600;
  line-height: 1.25;
  white-space: normal;
  text-align: start;
  .badge__icon {
    display: block;
    box-sizing: content-box;
    flex: none;
    width: 1.25rem;
    height: 1.25rem;
    padding: 0.1875rem;
    border-radius: var(--radius-xs);
    background-color: var(--skills-tile);
    color: var(--skills-accent);
  }
}

// ── "Other tools" strip (dashed, matches the old toolbox look) ───────────────
.skill-other {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.125rem 1.75rem;
  margin-top: clamp(2rem, 4vw, 3rem);
  padding: clamp(1.125rem, 2.5vw, 1.625rem);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
  background-color: transparent;
}

.skill-other__heading {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 0;
}

.skill-other__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 2.875rem;
  height: 2.875rem;
  border: 1px solid var(--skills-accent);
  border-radius: var(--radius-xs);
  background-color: var(--skills-tile);
  color: var(--skills-accent);
}

.skill-other__title {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.skill-other__description {
  margin-top: 0.25rem;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
  line-height: 1.5;
}

.skill-other__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;

  .badge {
    min-height: 2.875rem;
    padding: 0.5rem 1.125rem;
    border-radius: var(--radius-sm);
    background-color: transparent;
    font-size: 1rem;
  }
}
</style>
