import '@fontsource-variable/inter'
import '@fontsource-variable/inter-tight'
import './assets/styles/main.scss'

import { createApp } from 'vue'
import App from './App.vue'
import i18n from './i18n'
import { reveal } from './directives/reveal'

// Older mobile browsers do not support the dynamic viewport units (svh / dvh).
// Publish the real visible height so CSS can use it as a middle fallback
// between the static `100vh` and modern `100svh` declarations.
const root = document.documentElement

// Some Android Chromium forks (e.g. Kiwi) claim support for the small viewport
// unit (`svh`) but resolve it against an empty viewport, which makes the CSS
// `min-height` floors collapse to the content height. Measure the real value
// once so stylesheets can fall back to the JS-measured height when needed.
function currentViewportHeight() {
  const height =
    window.innerHeight ||
    document.documentElement.clientHeight ||
    document.body?.clientHeight ||
    0
  return Number.isFinite(height) && height > 0 ? Math.round(height) : 0
}

function svhIsReliable() {
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:absolute;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none'
  document.body.appendChild(probe)

  // Check both a raw `svh` height and the exact min-height expression used by
  // the Journey cards: some Android Chromium forks expose `svh` but resolve
  // the whole expression to 0, which would collapse the cards to their content.
  probe.style.height = '100svh'
  const rawHeight = probe.getBoundingClientRect().height

  probe.style.height = '0'
  probe.style.minHeight = 'min(80svh, calc(100svh - 4rem))'
  const cardHeight = probe.getBoundingClientRect().height
  probe.remove()

  const viewport = currentViewportHeight()
  const rawOk =
    rawHeight > 0 &&
    (!viewport || (rawHeight >= viewport * 0.5 && rawHeight <= viewport * 2))
  const cardOk = cardHeight > 0 && cardHeight <= rawHeight

  return rawOk && cardOk
}

let svhWorks = svhIsReliable()

function syncViewportHeight({ recheckSvh = false } = {}) {
  if (recheckSvh) svhWorks = svhIsReliable()

  const viewportHeight = currentViewportHeight()
  if (!viewportHeight) return

  const height = `${viewportHeight}px`
  root.style.setProperty('--app-vh', height)
  // Keep a plain pixel fallback on browsers where `svh` cannot be trusted.
  root.style.setProperty('--app-svh', svhWorks ? '100svh' : height)
}

syncViewportHeight()
window.addEventListener('resize', () => syncViewportHeight(), { passive: true })
window.addEventListener(
  'orientationchange',
  () => {
    syncViewportHeight()
    // The new viewport metrics can settle just after the event fires.
    window.setTimeout(() => syncViewportHeight({ recheckSvh: true }), 120)
  },
  { passive: true },
)

const app = createApp(App)

app.use(i18n)
app.directive('reveal', reveal)

app.mount('#app')
