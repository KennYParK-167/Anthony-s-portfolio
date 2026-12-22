<script setup>
/**
 * Navbar — sticky editorial header with:
 * - "Anthony S." wordmark
 * - anchor links + scroll-spy highlight
 * - FR/EN switcher and light/dark toggle
 * - a thin scroll-progress line animated with GSAP ScrollTrigger
 * - accessible burger menu below 1024px (Escape, backdrop click, scroll lock)
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, Menu, X } from '@lucide/vue'

import LangSwitch from './LangSwitch.vue'
import ThemeToggle from './ThemeToggle.vue'
import { useGsap } from '@/motion/useGsap'
import { scrollToSection, startSmoothScroll, stopSmoothScroll } from '@/motion/smoothScroll'

const { t } = useI18n()

// Order of sections on the page (ids must match the <section id="…"> values).
const SECTION_IDS = ['home', 'about', 'projects', 'skills', 'journey', 'contact']
const DESKTOP_BREAKPOINT = 1024

const navItems = computed(() => SECTION_IDS.map((id) => ({ id, label: t(`nav.${id}`) })))

const activeSection = ref('home')
const isScrolled = ref(false)
const isMenuOpen = ref(false)
const menuToggle = ref(null)
const menuPanel = ref(null)
const headerRef = ref(null)

const headerClass = computed(() => ({
  'is-scrolled': isScrolled.value,
  'is-menu-open': isMenuOpen.value,
}))

const menuLabel = computed(() => (isMenuOpen.value ? t('nav.closeMenu') : t('nav.openMenu')))

// Thin scroll-progress line at the bottom of the header.
useGsap(headerRef, ({ gsap, root }) => {
  const progress = root.querySelector('.site-header__progress')
  if (!progress) return

  gsap.fromTo(
    progress,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    },
  )
})

/* ── Scroll spy + header elevation ─────────────────────────────────────────── */
let ticking = false

function updateScrollState() {
  isScrolled.value = window.scrollY > 8

  const headerHeight =
    document.querySelector('.site-header')?.offsetHeight ?? 72
  const probe = window.scrollY + headerHeight + Math.min(window.innerHeight * 0.3, 260)

  let current = SECTION_IDS[0]

  for (const id of SECTION_IDS) {
    const section = document.getElementById(id)
    if (section && section.offsetTop <= probe) current = id
  }

  // At the very bottom of the page, the last section is always active.
  const reachedBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
  if (reachedBottom) current = SECTION_IDS[SECTION_IDS.length - 1]

  activeSection.value = current
}

function handleScroll() {
  if (ticking) return
  ticking = true
  window.requestAnimationFrame(() => {
    updateScrollState()
    ticking = false
  })
}

function handleResize() {
  handleScroll()
  if (window.innerWidth >= DESKTOP_BREAKPOINT && isMenuOpen.value) closeMenu()
}

/* ── Mobile menu ───────────────────────────────────────────────────────────── */
function closeMenu({ restoreFocus = false } = {}) {
  if (!isMenuOpen.value) return
  isMenuOpen.value = false

  // Unlock scrolling synchronously so a link click can start its smooth scroll
  // right away (the watcher below only locks + moves focus when opening).
  document.documentElement.style.overflow = ''
  startSmoothScroll()

  if (restoreFocus) {
    nextTick(() => menuToggle.value?.focus())
  }
}

function toggleMenu() {
  if (isMenuOpen.value) {
    closeMenu()
    return
  }
  isMenuOpen.value = true
}

function handleNavClick(id, event) {
  activeSection.value = id

  const fromMobileMenu = Boolean(event?.currentTarget?.closest('#mobile-menu'))

  closeMenu()

  if (!fromMobileMenu) return

  // Mobile menu links are removed from the DOM once the panel closes, which can
  // cancel the browser's native smooth scroll mid-flight. Drive it ourselves
  // once scrolling has been unlocked.
  event.preventDefault()

  window.requestAnimationFrame(() => {
    scrollToSection(id)
    try {
      window.history.pushState(null, '', `#${id}`)
    } catch {
      /* history API unavailable: the scroll itself still works */
    }
  })
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isMenuOpen.value) {
    event.preventDefault()
    closeMenu({ restoreFocus: true })
  }
}

// When the panel opens: lock background scrolling and move focus to the first link.
watch(isMenuOpen, async (open) => {
  if (!open) return

  // Lock the document scrollport (not <body>): setting overflow on <body>
  // turns it into a scroll container and detaches the sticky header, sending
  // the open menu off-screen above the current scroll position.
  document.documentElement.style.overflow = 'hidden'
  stopSmoothScroll()
  await nextTick()
  // preventScroll: the panel lives inside the sticky header, so a plain focus()
  // would scroll the page back to the top before the visitor picks a section.
  menuPanel.value?.querySelector('a')?.focus({ preventScroll: true })
})

onMounted(() => {
  updateScrollState()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleResize, { passive: true })
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('keydown', handleKeydown)
  document.documentElement.style.overflow = ''
  startSmoothScroll()
})
</script>

<template>
  <header ref="headerRef" class="site-header" :class="headerClass" data-tone="ink">
    <nav class="navbar container" :aria-label="t('nav.label')">
      <!-- Wordmark -->
      <a href="#home" class="navbar__logo" :aria-label="t('nav.logoLabel')" @click="handleNavClick('home')">
        <span>Anthony</span>&nbsp;<span class="navbar__logo-accent">S.</span>
      </a>

      <!-- Desktop links -->
      <ul class="navbar__links" role="list">
        <li v-for="item in navItems" :key="item.id">
          <a
            :href="`#${item.id}`"
            class="navbar__link"
            :class="{ 'is-active': activeSection === item.id }"
            :aria-current="activeSection === item.id ? 'location' : undefined"
            @click="handleNavClick(item.id)"
          >
            {{ item.label }}
          </a>
        </li>
      </ul>

      <!-- Controls -->
      <div class="navbar__controls">
        <LangSwitch />
        <ThemeToggle />

        <button
          ref="menuToggle"
          type="button"
          class="icon-button navbar__burger"
          :aria-label="menuLabel"
          :title="menuLabel"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-menu"
          @click="toggleMenu"
        >
          <X v-if="isMenuOpen" :size="20" :stroke-width="2" aria-hidden="true" />
          <Menu v-else :size="20" :stroke-width="2" aria-hidden="true" />
        </button>
      </div>
    </nav>

    <!-- Scroll progress (decorative) -->
    <span class="site-header__progress" aria-hidden="true"></span>

    <!-- Mobile menu backdrop -->
    <Transition name="backdrop">
      <div
        v-if="isMenuOpen"
        class="navbar__backdrop"
        aria-hidden="true"
        @click="closeMenu()"
      ></div>
    </Transition>

    <!-- Mobile menu panel -->
    <Transition name="mobile-menu">
      <nav
        v-if="isMenuOpen"
        id="mobile-menu"
        ref="menuPanel"
        class="mobile-menu"
        data-lenis-prevent-touch
        :aria-label="t('nav.mobileLabel')"
      >
        <ul class="mobile-menu__list" role="list">
          <li v-for="item in navItems" :key="item.id">
            <a
              :href="`#${item.id}`"
              class="mobile-menu__link"
              :class="{ 'is-active': activeSection === item.id }"
              :aria-current="activeSection === item.id ? 'location' : undefined"
              @click="handleNavClick(item.id, $event)"
            >
              <span class="mobile-menu__label">{{ item.label }}</span>
              <ArrowRight class="mobile-menu__arrow" :size="20" :stroke-width="1.8" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </nav>
    </Transition>
  </header>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.site-header {
  position: sticky;
  top: 0;
  z-index: $z-header;
  block-size: var(--header-height);
  border-block-end: 1px solid transparent;
  background-color: var(--color-bg);
  color: var(--color-text);
  transition:
    background-color var(--transition-base),
    border-color var(--transition-base),
    box-shadow var(--transition-base);

  // Stronger definition once the page is scrolled or the mobile menu is open.
  &.is-scrolled,
  &.is-menu-open {
    border-block-end-color: var(--color-border);
    box-shadow: var(--shadow-card);
  }
}

.site-header__progress {
  position: absolute;
  inset-inline: 0;
  inset-block-end: -1px;
  block-size: 2px;
  background-color: var(--color-accent);
  transform: scaleX(0);
  transform-origin: 0 50%;
  pointer-events: none;
}

.navbar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  block-size: 100%;
}

.navbar__logo {
  flex: none;
  border-radius: var(--radius-xs);
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  white-space: nowrap;

  @include focus-ring(4px);
}

.navbar__logo-accent {
  color: var(--color-accent);
}

.navbar__links {
  display: none;

  @include respond(lg) {
    display: flex;
    align-items: center;
    gap: clamp(2px, 1vw, 0.75rem);
  }
}

.navbar__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-block-size: 2.5rem;
  padding: 0 0.75rem;
  border-radius: var(--radius-xs);
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 550;
  letter-spacing: 0.02em;
  line-height: 1;
  white-space: nowrap;
  transition: color var(--transition-fast);

  @include focus-ring(2px);

  @include hover {
    color: var(--color-text);
  }

  // Animated hairline under active / hovered links.
  &::after {
    content: '';
    position: absolute;
    inset-inline: 0.75rem;
    inset-block-end: 0.5rem;
    block-size: 1px;
    background-color: currentColor;
    transform: scaleX(0);
    transform-origin: 0 50%;
    transition: transform var(--transition-base);
  }

  @include hover {
    &::after {
      transform: scaleX(1);
    }
  }

  &.is-active {
    color: var(--color-text);
    font-weight: 650;

    &::after {
      background-color: var(--color-accent);
      transform: scaleX(1);
    }
  }
}

.navbar__controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: none;
  margin-inline-start: auto;
}

.navbar__burger {
  @include respond(lg) {
    display: none;
  }
}

// Compact controls on the narrowest phones so logo + switches + burger fit at 320px.
@include respond-below(sm) {
  .navbar {
    gap: 0.5rem;
  }

  .navbar__logo {
    font-size: 1.125rem;
  }

  .navbar__controls {
    gap: 0.25rem;

    :deep(.icon-button) {
      inline-size: 2.5rem;
      block-size: 2.5rem;
    }

    :deep(.lang-switch) {
      block-size: 2.625rem;
      padding: 2px;
    }

    :deep(.lang-switch__btn) {
      min-inline-size: 1.875rem;
      block-size: 2.25rem;
      padding-inline: 0.3125rem;
    }
  }
}

// ── Mobile menu ──────────────────────────────────────────────────────────────
.navbar__backdrop {
  position: fixed;
  inset: var(--header-height) 0 0 0;
  z-index: 0;
  background-color: var(--color-backdrop);

  @include respond(lg) {
    display: none;
  }
}

.mobile-menu {
  position: absolute;
  inset-inline: 0;
  inset-block-start: 100%;
  z-index: 1;
  max-block-size: calc(100vh - var(--header-height));
  max-block-size: calc(var(--app-vh, 100vh) - var(--header-height));
  max-block-size: calc(100dvh - var(--header-height));
  padding: 0.5rem var(--gutter) 1.75rem;
  overflow-y: auto;
  border-block-end: 1px solid var(--color-border);
  background-color: var(--color-surface);
  box-shadow: var(--shadow-card-hover);

  @include respond(lg) {
    display: none;
  }
}

.mobile-menu__list {
  display: flex;
  flex-direction: column;
}

.mobile-menu__link {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-block-size: 3.75rem;
  padding: 0.5rem 0.25rem;
  border-block-end: 1px solid var(--color-border);
  border-radius: 0;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  transition: color var(--transition-fast);

  @include focus-ring(-2px);

  @include hover {
    color: var(--color-accent);
  }

  &.is-active {
    color: var(--color-accent);
  }
}

.mobile-menu__label {
  flex: 1;
}

.mobile-menu__arrow {
  flex: none;
  color: var(--color-text-muted);
  transition: transform var(--transition-base);
}

.mobile-menu__link:hover .mobile-menu__arrow,
.mobile-menu__link:focus-visible .mobile-menu__arrow {
  transform: translateX(0.25rem);
}

// ── Transitions ──────────────────────────────────────────────────────────────
.backdrop-enter-active,
.backdrop-leave-active {
  transition: opacity 220ms ease;
}

.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}

.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition:
    opacity 180ms ease,
    transform 240ms var(--ease-out);
}

.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
