<script setup>
/**
 * Navbar — sticky header with:
 * - "Anthony S." wordmark
 * - anchor links + scroll-spy highlight
 * - FR/EN switcher and light/dark toggle
 * - accessible burger menu below 1024px (Escape, backdrop click, scroll lock)
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, Menu, X } from '@lucide/vue'

import LangSwitch from './LangSwitch.vue'
import ThemeToggle from './ThemeToggle.vue'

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

const headerClass = computed(() => ({
  'is-scrolled': isScrolled.value,
  'is-menu-open': isMenuOpen.value,
}))

const menuLabel = computed(() => (isMenuOpen.value ? t('nav.closeMenu') : t('nav.openMenu')))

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
  document.body.style.overflow = ''

  if (restoreFocus) {
    nextTick(() => menuToggle.value?.focus())
  }
}

function toggleMenu() {
  isMenuOpen.value = !isMenuOpen.value
}

function handleNavClick(id) {
  activeSection.value = id
  closeMenu()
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

  document.body.style.overflow = 'hidden'
  await nextTick()
  menuPanel.value?.querySelector('a')?.focus()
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
  document.body.style.overflow = ''
})
</script>

<template>
  <header class="site-header" :class="headerClass">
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
        :aria-label="t('nav.mobileLabel')"
      >
        <ul class="mobile-menu__list" role="list">
          <li v-for="(item, index) in navItems" :key="item.id">
            <a
              :href="`#${item.id}`"
              class="mobile-menu__link"
              :class="{ 'is-active': activeSection === item.id }"
              :aria-current="activeSection === item.id ? 'location' : undefined"
              @click="handleNavClick(item.id)"
            >
              <span class="mobile-menu__index" aria-hidden="true">0{{ index + 1 }}</span>
              <span class="mobile-menu__label">{{ item.label }}</span>
              <ArrowRight class="mobile-menu__arrow" :size="18" :stroke-width="1.8" aria-hidden="true" />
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
  background-color: transparent;
  transition:
    background-color var(--transition-base),
    border-color var(--transition-base),
    box-shadow var(--transition-base);

  // Glass effect once the page is scrolled or the mobile menu is open.
  &.is-scrolled,
  &.is-menu-open {
    border-block-end-color: var(--color-border);
    background-color: var(--color-header-bg);
    box-shadow: var(--shadow-header);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    backdrop-filter: blur(14px) saturate(140%);
  }
}

.navbar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  block-size: 100%;
}

.navbar__logo {
  flex: none;
  border-radius: 4px;
  color: var(--color-text);
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: -0.03em;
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
    gap: clamp(4px, 1.2vw, 16px);
  }
}

.navbar__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-block-size: 40px;
  padding: 0 10px;
  border-radius: var(--radius-xs);
  color: var(--color-text-muted);
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  transition:
    color var(--transition-fast),
    background-color var(--transition-fast);

  @include focus-ring(2px);

  @include hover {
    background-color: var(--color-surface-muted);
    color: var(--color-text);
  }

  &.is-active {
    color: var(--color-text);
    font-weight: 600;

    // Small accent dot under the current section link.
    &::after {
      content: '';
      position: absolute;
      inset-inline-start: 50%;
      inset-block-end: 2px;
      inline-size: 4px;
      block-size: 4px;
      border-radius: 50%;
      background-color: var(--color-accent);
      transform: translateX(-50%);
    }
  }
}

.navbar__controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  margin-inline-start: auto;
}

.navbar__burger {
  @include respond(lg) {
    display: none;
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
  max-block-size: calc(100dvh - var(--header-height));
  padding: 8px var(--gutter) 24px;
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
  gap: 16px;
  min-block-size: 56px;
  padding: 8px 8px;
  border-block-end: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: 1.0625rem;
  font-weight: 600;
  transition:
    color var(--transition-fast),
    background-color var(--transition-fast);

  @include focus-ring(-2px);

  @include hover {
    background-color: var(--color-surface-muted);
  }

  &.is-active {
    color: var(--color-accent);
  }
}

.mobile-menu__index {
  flex: none;
  color: var(--color-accent);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.04em;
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
  transform: translateX(4px);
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
