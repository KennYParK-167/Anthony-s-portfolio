import { nextTick, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { LOCALE_STORAGE_KEY } from '@/i18n'
import { ScrollTrigger } from '../motion/gsap'

const OG_LOCALES = { fr: 'fr_FR', en: 'en_US' }

/** Create or update a <meta> tag. */
function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

/** Create or update a <link> tag (canonical). */
function setLink(rel, href) {
  let element = document.head.querySelector(`link[rel="${rel}"]`)

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }

  element.setAttribute('href', href)
}

/**
 * Keeps everything language-dependent in sync:
 * - saves the choice in localStorage
 * - updates <html lang="…">
 * - updates title, meta description, Open Graph, Twitter card and canonical URL
 *
 * Call once from App.vue.
 */
export function useLocale() {
  const { locale, t } = useI18n({ useScope: 'global' })

  function applyLocale(language) {
    const code = language === 'en' ? 'en' : 'fr'
    const title = t('meta.title')
    const description = t('meta.description')
    const imageAlt = t('meta.ogImageAlt')

    // Accessibility & SEO: language of the document
    document.documentElement.lang = code

    // Title & description
    document.title = title
    setMeta('name', 'description', description)

    // Open Graph
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:locale', OG_LOCALES[code])
    setMeta('property', 'og:locale:alternate', OG_LOCALES[code === 'fr' ? 'en' : 'fr'])
    setMeta('property', 'og:image:alt', imageAlt)

    // Twitter / X
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image:alt', imageAlt)

    // Absolute URLs are resolved from the real deployment origin at runtime.
    if (typeof window !== 'undefined') {
      const pageUrl = `${window.location.origin}${window.location.pathname}`
      const imageUrl = `${window.location.origin}/og-image.jpg`

      setMeta('property', 'og:url', pageUrl)
      setMeta('property', 'og:image', imageUrl)
      setMeta('name', 'twitter:image', imageUrl)
      setLink('canonical', pageUrl)
    }
  }

  watch(
    locale,
    (language) => {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, language)
      } catch {
        /* Storage unavailable: language still switches for this visit. */
      }
      applyLocale(language)
      // Translated text can change element heights: keep scroll triggers aligned.
      nextTick(() => ScrollTrigger.refresh())
    },
    { immediate: true },
  )

  return { locale }
}
