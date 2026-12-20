<script setup>
/**
 * Skills — editorial toolbox rows: index, framed icon, oversized group title,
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
    const index = group.querySelector('.skill-group__index')
    const icon = group.querySelector('.skill-group__icon')
    const title = group.querySelector('.skill-group__title')
    const description = group.querySelector('.skill-group__description')
    const badgesList = group.querySelector('.skill-group__badges')
    const items = badgesList ? [...badgesList.children] : []
    // Fade the badge faces, not their <li> wrappers: Flip restores the wrapper
    // inline styles on completion, so wrappers must keep their natural opacity.
    const tiles = items.map((item) => item.querySelector('.skill-badge')).filter(Boolean)

    // Each badge gets its own slight random tilt/offset for the settled layout
    // (kept out of near-zero so the composition never looks rigidly straight).
    const settled = items.map(() => {
      const angle = 1.4 + Math.random() * 2.8
      return {
        rotate: Number(((Math.random() < 0.5 ? -angle : angle)).toFixed(2)),
        y: Number((Math.random() * 5 - 2.5).toFixed(2)),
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
    if (index) gsap.set(index, { opacity: 0, x: -16 })
    if (icon) gsap.set(icon, { opacity: 0, scale: 0.35, rotate: -90 })
    if (title) gsap.set(title, { opacity: 0, y: 22, clipPath: 'inset(0 0 100% 0)' })
    if (description) gsap.set(description, { opacity: 0, y: 16 })
    if (tiles.length) gsap.set(tiles, { opacity: 0 })

    // Row + header: bouncy reveal when the group enters the viewport.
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
        start: 'top 90%',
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
  column-gap: clamp(2rem, 4.5vw, 4.5rem);
  row-gap: clamp(2.25rem, 4vw, 3.25rem);
  align-items: start;

  @include respond(md) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

// ── Toolbox rows (editorial, no framed cards) ────────────────────────────────
.skill-group {
  min-inline-size: 0;
  padding-block-start: clamp(14px, 1.4vw, 20px);
  border-block-start: 1px solid var(--color-border-strong);
  background-color: transparent;
}

.skill-group__header {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 14px;

  @include respond(md) {
    gap: 18px;
  }
}

.skill-group__index {
  padding-block-start: 4px;
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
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
  gap: 14px;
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
  inline-size: 50px;
  block-size: 50px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  background-color: transparent;
  color: var(--color-accent);
}

.skill-group__description {
  margin-block-start: 14px;
  max-inline-size: 36ch;
  color: var(--color-text-muted);
  font-size: 1rem;
  line-height: 1.6;
}

// Skill badges: simple inline badges, larger labels, bouncy rearrangement.
.skill-group__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-block-start: clamp(1.5rem, 3vw, 2.25rem);

  > li {
    display: flex;
    max-inline-size: 100%;
    min-inline-size: 0;
  }
}

.skill-badge {
  max-inline-size: 100%;
  min-block-size: 54px;
  justify-content: flex-start;
  gap: 10px;
  padding: 10px 18px;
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
    flex: none;
    inline-size: 20px;
    block-size: 20px;
    color: var(--color-accent);
  }
}

// ── "Other tools" strip (dashed, matches the old toolbox look) ───────────────
.skill-other {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px 28px;
  margin-block-start: clamp(2rem, 4vw, 3rem);
  padding: clamp(18px, 2.5vw, 26px);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-lg);
  background-color: transparent;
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
  inline-size: 46px;
  block-size: 46px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xs);
  background-color: transparent;
  color: var(--color-text-muted);
}

.skill-other__title {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.skill-other__description {
  margin-block-start: 4px;
  color: var(--color-text-muted);
  font-size: 0.9375rem;
  line-height: 1.5;
}

.skill-other__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  .badge {
    min-block-size: 46px;
    padding: 8px 18px;
    border-radius: var(--radius-sm);
    background-color: transparent;
    font-size: 1rem;
  }
}
</style>
