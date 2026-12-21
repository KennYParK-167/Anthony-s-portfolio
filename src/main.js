import '@fontsource-variable/inter'
import '@fontsource-variable/inter-tight'
import '@fontsource/dorsa'
import './assets/styles/main.scss'

import { createApp } from 'vue'
import App from './App.vue'
import i18n from './i18n'
import { reveal } from './directives/reveal'

const app = createApp(App)

app.use(i18n)
app.directive('reveal', reveal)

app.mount('#app')
