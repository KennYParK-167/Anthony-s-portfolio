<script setup>
/**
 * App shell — sections appear in the requested order:
 * Hero → About → Projects → Skills → Journey → Contact.
 * Navbar and Footer wrap <main>.
 */
import { onBeforeUnmount, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { initSmoothScroll } from '@/motion/smoothScroll'

import Navbar from '@/components/Navbar.vue'
import Hero from '@/components/Hero.vue'
import About from '@/components/About.vue'
import Projects from '@/components/Projects.vue'
import Skills from '@/components/Skills.vue'
import Journey from '@/components/Journey.vue'
import Contact from '@/components/Contact.vue'
import Footer from '@/components/Footer.vue'

const { t } = useI18n()

// Keeps <html lang>, SEO meta tags and localStorage in sync with vue-i18n.
useLocale()

// Fluid wheel scrolling (Lenis + ScrollTrigger); skipped under reduced motion.
let disposeSmoothScroll = null
onMounted(() => {
  disposeSmoothScroll = initSmoothScroll()
})
onBeforeUnmount(() => {
  disposeSmoothScroll?.()
  disposeSmoothScroll = null
})
</script>

<template>
  <a class="skip-link" href="#main-content">{{ t('a11y.skipToContent') }}</a>

  <Navbar />

  <main id="main-content" tabindex="-1">
    <Hero />
    <About />
    <Projects />
    <Skills />
    <Journey />
    <Contact />
  </main>

  <Footer />
</template>
