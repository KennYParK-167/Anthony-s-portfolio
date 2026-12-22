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
function syncViewportHeight() {
  document.documentElement.style.setProperty('--app-vh', `${window.innerHeight}px`)
}

syncViewportHeight()
window.addEventListener('resize', syncViewportHeight, { passive: true })
window.addEventListener('orientationchange', syncViewportHeight, { passive: true })

const app = createApp(App)

app.use(i18n)
app.directive('reveal', reveal)

app.mount('#app')
