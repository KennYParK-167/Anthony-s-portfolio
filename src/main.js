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
function svhIsReliable() {
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:absolute;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'
  document.body.appendChild(probe)
  const height = probe.getBoundingClientRect().height
  probe.remove()
  const viewport = window.innerHeight
  return height > 0 && height >= viewport * 0.5 && height <= viewport * 2
}

const svhWorks = svhIsReliable()
if (svhWorks) root.style.setProperty('--app-svh', '100svh')

function syncViewportHeight() {
  const height = `${window.innerHeight}px`
  root.style.setProperty('--app-vh', height)
  if (!svhWorks) root.style.setProperty('--app-svh', height)
}

syncViewportHeight()
window.addEventListener('resize', syncViewportHeight, { passive: true })
window.addEventListener('orientationchange', syncViewportHeight, { passive: true })

const app = createApp(App)

app.use(i18n)
app.directive('reveal', reveal)

app.mount('#app')
