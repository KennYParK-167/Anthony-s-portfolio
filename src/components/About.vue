<script setup>
/**
 * About — editorial "Hello" spread: oversized heading, large bio statement on
 * the left whose words light up as you scroll, and a numbered index of key
 * facts sliding in on the right.
 * All copy lives in src/i18n/locales/{fr,en}.json → about.*
 */
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { BookOpenCheck, GraduationCap, MapPin } from '@lucide/vue'

import SectionHeading from './SectionHeading.vue'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

// Split the bio into words (keeping spaces) so each word can fade in on scroll.
// textContent of .about__bio remains the exact approved sentence.
const bioWords = computed(() => t('about.bio').split(/\s+/).filter(Boolean))

// Labels and values are translated through about.facts.<id>.*
const facts = [
  { id: 'location', icon: MapPin },
  { id: 'education', icon: GraduationCap },
  { id: 'selfTaught', icon: BookOpenCheck },
]

useGsap(root, ({ gsap, root }) => {
  // Reading effect: words go from dim to full contrast while the bio scrolls.
  const words = root.querySelectorAll('.about__word')

  if (words.length) {
    gsap.fromTo(
      words,
      { opacity: 0.16 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.08,
        scrollTrigger: {
          trigger: root.querySelector('.about__bio'),
          start: 'top 84%',
          end: 'bottom 58%',
          scrub: 0.6,
        },
      },
    )
  }

  // Facts panel: title drops in, then rows slide from the right one by one.
  const factsEl = root.querySelector('.about__facts')
  if (factsEl) {
    gsap.from(factsEl.querySelector('.about__facts-title'), {
      y: 18,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: factsEl, start: 'top 86%', once: true },
    })

    gsap.from(factsEl.querySelectorAll('.fact'), {
      x: 34,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      stagger: 0.11,
      scrollTrigger: { trigger: factsEl.querySelector('.facts'), start: 'top 86%', once: true },
    })
  }
})
</script>

<template>
  <section id="about" ref="root" class="section about" aria-labelledby="about-title">
    <div class="container">
      <SectionHeading
        index="01"
        :eyebrow="t('about.eyebrow')"
        :title="t('about.title')"
        title-id="about-title"
      />

      <div class="about__grid">
        <p class="about__bio">
          <span v-for="(word, index) in bioWords" :key="`${index}-${word}`" class="about__word"
            >{{ word }}{{ index < bioWords.length - 1 ? ' ' : '' }}</span
          >
        </p>

        <aside class="about__facts" :aria-label="t('about.factsLabel')">
          <h3 class="about__facts-title">{{ t('about.factsLabel') }}</h3>

          <ul class="facts" role="list">
            <li v-for="(fact, index) in facts" :key="fact.id" class="fact">
              <span class="fact__index" aria-hidden="true">0{{ index + 1 }}</span>

              <span class="fact__icon" aria-hidden="true">
                <component :is="fact.icon" :size="18" :stroke-width="1.8" />
              </span>

              <span class="fact__body">
                <span class="fact__label">{{ t(`about.facts.${fact.id}.label`) }}</span>
                <span class="fact__value">{{ t(`about.facts.${fact.id}.value`) }}</span>
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.about {
  background-color: var(--color-bg);
  color: var(--color-text);
}

.about__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(2.5rem, 5vw, 4rem);

  @include respond(lg) {
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
    align-items: start;
    column-gap: clamp(3rem, 7vw, 8rem);
  }
}

// Large editorial statement — the exact, approved bio copy.
.about__bio {
  max-inline-size: 28ch;
  color: var(--color-text);
  font-size: clamp(1.25rem, 0.95rem + 1.35vw, 2.25rem);
  font-weight: 500;
  line-height: 1.32;
  letter-spacing: -0.025em;
  text-wrap: pretty;

  @include respond(lg) {
    max-inline-size: 26ch;
  }
}

.about__facts {
  min-inline-size: 0;

  @include respond(lg) {
    padding-block-start: 10px;
  }
}

.about__facts-title {
  margin-block-end: 8px;
  padding-block-end: 14px;
  border-block-end: 1px solid var(--color-border-strong);
  color: var(--color-text-muted);
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 650;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
}

.facts {
  display: flex;
  flex-direction: column;
}

.fact {
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr);
  align-items: start;
  gap: 12px;
  padding-block: 18px;
  border-block-end: 1px solid var(--color-border);

  &:last-child {
    border-block-end: 0;
  }
}

.fact__index {
  padding-block-start: 3px;
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  line-height: 1.6;
}

.fact__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: 34px;
  block-size: 34px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  color: var(--color-accent);
}

.fact__body {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-inline-size: 0;
}

.fact__label {
  color: var(--color-text-muted);
  font-size: 0.6875rem;
  font-weight: 650;
  letter-spacing: 0.12em;
  line-height: 1.5;
  text-transform: uppercase;
}

.fact__value {
  color: var(--color-text);
  font-size: 0.9375rem;
  font-weight: 550;
  line-height: 1.5;
  text-wrap: pretty;
}
</style>
