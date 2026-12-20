import { ref } from 'vue'

// Keep these keys in sync with the inline bootstrap script in index.html.
const THEME_STORAGE_KEY = 'anthony-theme'
const THEME_COLORS = { light: '#f2efe7', dark: '#0b0b0a' }

const isBrowser = typeof window !== 'undefined'

function readStoredTheme() {
  if (!isBrowser) return null

  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

function getSystemTheme() {
  if (!isBrowser) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * The initial value is already applied to <html data-theme> by the inline
 * script, so reading it here avoids any flash of the wrong theme.
 */
const theme = ref(
  isBrowser
    ? (readStoredTheme() ?? (document.documentElement.dataset.theme || getSystemTheme()))
    : 'light',
)

let initialized = false
let transitionTimer = null

/** Apply a theme to <html>, optionally animating the colour change. */
function applyTheme(value, { animate = false } = {}) {
  if (!isBrowser) return

  const root = document.documentElement

  if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('theme-transition')
    window.clearTimeout(transitionTimer)
    transitionTimer = window.setTimeout(() => root.classList.remove('theme-transition'), 360)
  }

  root.dataset.theme = value
  root.style.colorScheme = value
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[value])
}

/** Run once: apply the initial theme and follow OS changes while no choice is saved. */
function initTheme() {
  if (initialized || !isBrowser) return
  initialized = true

  applyTheme(theme.value)

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  const handleSystemChange = (event) => {
    // A saved choice always wins over the OS preference.
    if (readStoredTheme()) return
    theme.value = event.matches ? 'dark' : 'light'
    applyTheme(theme.value, { animate: true })
  }

  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', handleSystemChange)
  } else if (typeof mediaQuery.addListener === 'function') {
    // Safari < 14 fallback
    mediaQuery.addListener(handleSystemChange)
  }
}

/**
 * Theme composable used by ThemeToggle.vue.
 * - respects prefers-color-scheme on first visit
 * - follows OS changes until the visitor picks a theme
 * - stores the explicit choice in localStorage
 */
export function useTheme() {
  initTheme()

  function setTheme(value) {
    if (value !== 'light' && value !== 'dark') return

    theme.value = value
    applyTheme(value, { animate: true })

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, value)
    } catch {
      /* Storage can be blocked (private mode); the theme still applies for this visit. */
    }
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return { theme, setTheme, toggleTheme }
}
