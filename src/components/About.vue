<script setup>
/**
 * About — editorial "Hello" spread: oversized heading, large bio statement on
 * the left whose words light up as you scroll, and a short list of key facts
 * sliding in on the right.
 * All copy lives in src/i18n/locales/{fr,en}.json → about.*
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { BookOpenCheck, GraduationCap, MapPin, UserRound } from '@lucide/vue'

import SectionHeading from './SectionHeading.vue'
import { gsap, prefersReducedMotion } from '@/motion/gsap'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)

// Split the bio into words (keeping spaces) so each word can fade in on scroll.
// textContent of .about__bio remains the exact approved sentence.
const bioWords = computed(() => t('about.bio').split(/\s+/).filter(Boolean))

// Labels and values are translated through about.facts.<id>.*
const facts = [
  { id: 'location', icon: MapPin },
  { id: 'age', icon: UserRound },
  { id: 'education', icon: GraduationCap },
  { id: 'selfTaught', icon: BookOpenCheck },
]

// The bio words are re-rendered when the language changes, so their GSAP
// context must be rebuilt on the new spans — otherwise the fresh words stay
// fully visible with no reading animation.
let bioCtx = null

function setupBio() {
  bioCtx?.revert()
  bioCtx = null

  if (!root.value || prefersReducedMotion()) return

  const bio = root.value.querySelector('.about__bio')
  const words = bio ? bio.querySelectorAll('.about__word') : []
  if (!bio || !words.length) return

  bioCtx = gsap.context(() => {
    // Reading effect: words go from dim to full contrast while the bio scrolls.
    gsap.fromTo(
      words,
      { opacity: 0.16 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.08,
        scrollTrigger: {
          trigger: bio,
          start: 'clamp(top 50%)',
          end: 'clamp(bottom 58%)',
          scrub: 0.6,
        },
      },
    )
  }, root.value)
}

onMounted(setupBio)

watch(
  () => t('about.bio'),
  async () => {
    bioCtx?.revert()
    bioCtx = null
    await nextTick()
    setupBio()
  },
)

onBeforeUnmount(() => {
  bioCtx?.revert()
  bioCtx = null
})

useGsap(root, ({ gsap, root }) => {
  // Facts panel: title drops in, then rows slide from the right one by one.
  const factsEl = root.querySelector('.about__facts')
  if (factsEl) {
    gsap.from(factsEl.querySelector('.about__facts-title'), {
      y: 18,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { trigger: factsEl, start: 'clamp(top 50%)', once: true },
    })

    gsap.from(factsEl.querySelectorAll('.fact'), {
      x: 34,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      stagger: 0.11,
      scrollTrigger: { trigger: factsEl.querySelector('.facts'), start: 'clamp(top 50%)', once: true },
    })
  }
})
</script>

<template>
  <section id="about" ref="root" class="section about" aria-labelledby="about-title">
    <div class="container">
      <SectionHeading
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
            <li v-for="fact in facts" :key="fact.id" class="fact">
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
  max-width: 28ch;
  color: var(--color-text);
  font-size: clamp(1.25rem, 0.95rem + 1.35vw, 2.25rem);
  font-weight: 500;
  line-height: 1.32;
  letter-spacing: -0.025em;
  text-wrap: pretty;

  @include respond(lg) {
    max-width: 26ch;
  }
}

.about__facts {
  min-width: 0;

  @include respond(lg) {
    padding-top: 0.625rem;
  }
}

.about__facts-title {
  margin-bottom: 0.5rem;
  padding-bottom: 0.875rem;
  border-bottom: 1px solid var(--color-border-strong);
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
  // Rows start 34px to the right before scrolling in; keep that offset from
  // widening the page on browsers where root `overflow-x: clip` is unsupported.
  overflow-x: hidden;
  overflow-x: clip;
}

.fact {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 0.75rem;
  padding-top: 1.125rem;
  padding-bottom: 1.125rem;
  border-bottom: 1px solid var(--color-border);

  &:last-child {
    border-bottom: 0;
  }
}

.fact__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.125rem;
  height: 2.125rem;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  color: var(--color-accent);
}

.fact__body {
  display: flex;
  flex-direction: column;
  gap: 0.1875rem;
  min-width: 0;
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
