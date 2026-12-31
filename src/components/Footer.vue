<script setup>
/**
 * Footer — closing editorial block on the ink background: giant wordmark,
 * tagline, social links, dynamic copyright year and a "back to top" link.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUp } from '@lucide/vue'

import SocialLinks from './SocialLinks.vue'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)
const topLink = ref(null)
const topDock = ref(null)

// Always shows the current year, e.g. "© 2026 RINDRANIRINA Anthony Stephano".
const year = new Date().getFullYear()

/* ── Floating "back to top": appears past 200px, follows the viewport,
       then docks into its original footer slot as the footer arrives. ─────── */
let topTicking = false

function updateTopLink() {
  const link = topLink.value
  const dock = topDock.value
  if (!link || !dock) return

  const shouldFloat = window.scrollY > 200
  link.classList.toggle('is-floating', shouldFloat)

  if (!shouldFloat) {
    link.classList.remove('is-docked')
    link.style.removeProperty('--dock-x')
    link.style.removeProperty('--dock-y')
    return
  }

  const styles = window.getComputedStyle(link)
  const right = parseFloat(styles.right) || 0
  const bottom = parseFloat(styles.bottom) || 0
  const fixedLeft = window.innerWidth - right - link.offsetWidth
  const fixedTop = window.innerHeight - bottom - link.offsetHeight
  const dockRect = dock.getBoundingClientRect()
  const isDocking = dockRect.top < fixedTop

  link.classList.toggle('is-docked', isDocking)
  link.style.setProperty(
    '--dock-x',
    isDocking ? `${Math.min(0, dockRect.left - fixedLeft)}px` : '0px',
  )
  link.style.setProperty('--dock-y', isDocking ? `${Math.min(0, dockRect.top - fixedTop)}px` : '0px')
}

function handleTopScroll() {
  if (topTicking) return
  topTicking = true
  window.requestAnimationFrame(() => {
    updateTopLink()
    topTicking = false
  })
}

onMounted(() => {
  updateTopLink()
  window.addEventListener('scroll', handleTopScroll, { passive: true })
  window.addEventListener('resize', handleTopScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleTopScroll)
  window.removeEventListener('resize', handleTopScroll)
})

useGsap(root, ({ gsap, root }) => {
  const logo = root.querySelector('.site-footer__logo')
  const tagline = root.querySelector('.site-footer__tagline')
  const socialItems = root.querySelectorAll(
    '.site-footer__socials-label, .site-footer__socials .social-link',
  )
  const bottom = root.querySelector('.site-footer__bottom')

  // Every start position is wrapped in clamp(): on very tall viewports the
  // footer sits within the last few percent of the page, so a plain "top 92%"
  // can fall past the maximum scroll position and never fire — leaving the
  // footer stuck at opacity 0. clamp() falls back to the very bottom of the
  // page, so the reveal always plays on any screen size.
  if (logo) {
    gsap.from(logo, {
      yPercent: 48,
      skewY: 2.5,
      opacity: 0,
      duration: 1.15,
      ease: 'expo.out',
      scrollTrigger: { trigger: root, start: 'clamp(top 92%)', once: true },
    })
  }

  if (tagline) {
    gsap.from(tagline, {
      x: 30,
      opacity: 0,
      duration: 0.9,
      delay: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: root, start: 'clamp(top 88%)', once: true },
    })
  }

  gsap.from(socialItems, {
    y: 16,
    opacity: 0,
    duration: 0.6,
    ease: 'back.out(1.8)',
    stagger: 0.06,
    scrollTrigger: {
      trigger: root.querySelector('.site-footer__middle'),
      start: 'clamp(top 92%)',
      once: true,
    },
  })

  if (bottom) {
    gsap.from(bottom, {
      y: 22,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: bottom, start: 'clamp(top 96%)', once: true },
    })
  }
})
</script>

<template>
  <footer ref="root" class="site-footer" data-tone="ink">
    <div class="container">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <a href="#home" class="site-footer__logo" :aria-label="t('nav.logoLabel')">
            <span>Anthony</span>&nbsp;<span class="site-footer__logo-accent">S.</span>
          </a>
          <p class="site-footer__tagline">{{ t('footer.tagline') }}</p>
        </div>
      </div>

      <div class="site-footer__middle">
        <div class="site-footer__socials">
          <p class="site-footer__socials-label">{{ t('socials.label') }}</p>
          <SocialLinks include-email />
        </div>

        <div ref="topDock" class="site-footer__top-dock">
          <a
            ref="topLink"
            class="site-footer__top-link"
            href="#home"
            :aria-label="t('footer.backToTop')"
            :title="t('footer.backToTop')"
          >
            <ArrowUp :size="18" :stroke-width="2" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div class="site-footer__bottom">
        <div class="site-footer__legal">
          <p class="site-footer__copyright">© {{ year }} RINDRANIRINA Anthony Stephano</p>
          <p class="site-footer__rights">{{ t('footer.rights') }} · {{ t('footer.builtWith') }}</p>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.site-footer {
  overflow: hidden;
  overflow: clip;
  padding-top: clamp(3.5rem, 8vw, 7rem);
  padding-bottom: 1.75rem;
  background-color: var(--color-bg);
  color: var(--color-text);
}

.site-footer__top {
  display: flex;
  flex-direction: column;
  gap: clamp(1.25rem, 3vw, 2.25rem);
}

.site-footer__brand {
  display: flex;
  flex-direction: column;
  gap: clamp(1rem, 2.5vw, 1.75rem);
}

.site-footer__logo {
  display: inline-block;
  align-self: flex-start;
  border-radius: var(--radius-xs);
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(2.75rem, 12.2vw, 10.5rem);
  font-weight: 800;
  line-height: 0.84;
  letter-spacing: -0.06em;
  white-space: nowrap;

  @include focus-ring(6px);
}

.site-footer__logo-accent {
  color: var(--color-accent);
}

.site-footer__tagline {
  max-width: 18ch;
  color: var(--color-text-muted);
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 1vw, 2rem);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.03em;

  @include respond(lg) {
    align-self: flex-end;
    max-width: 24ch;
    text-align: end;
  }
}

.site-footer__middle {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem 1.5rem;
  margin-top: clamp(2.75rem, 6vw, 4.5rem);
  padding-top: 1.75rem;
  padding-bottom: 1.75rem;
}

.site-footer__socials {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
}

.site-footer__socials-label {
  color: var(--color-text-muted);
  font-size: 0.6875rem;
  font-weight: 650;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
}

.site-footer__bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  padding-top: clamp(1.75rem, 4vw, 2.5rem);
}

.site-footer__legal {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.site-footer__copyright {
  color: var(--color-text);
  font-size: 0.875rem;
  font-weight: 550;
  line-height: 1.6;
}

.site-footer__rights {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  line-height: 1.6;
}

.site-footer__top-dock {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: none;
  width: 3rem;
  height: 3rem;
}

.site-footer__top-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  padding: 0;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  color: var(--color-text);
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);

  @include focus-ring(2px);

  svg {
    transition: transform var(--transition-base);
  }

  @include hover {
    border-color: var(--color-accent);
    color: var(--color-accent);

    svg {
      transform: translateY(-2px);
    }
  }

  &.is-floating {
    position: fixed;
    right: var(--gutter);
    bottom: clamp(1rem, 3vh, 1.75rem);
    z-index: calc(#{$z-header} - 1);
    background-color: var(--color-surface);
    box-shadow: var(--shadow-card-hover);
    transform: translate3d(var(--dock-x, 0px), var(--dock-y, 0px), 0);
    will-change: transform;
    animation: footer-top-in 220ms ease both;

    &.is-docked {
      background-color: transparent;
      box-shadow: none;
    }
  }

  @include reduced-motion {
    transition: none;

    svg {
      transition: none;
    }

    &:hover svg {
      transform: none;
    }

    &.is-floating {
      animation: none;
    }
  }
}

@keyframes footer-top-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}
</style>
