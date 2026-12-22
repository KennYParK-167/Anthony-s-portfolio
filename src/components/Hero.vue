<script setup>
/**
 * Hero — purely typographic opening with a cinematic scroll transition.
 *
 * - Opens in an inverted palette while motion is allowed: in light mode the
 *   surface is ink and the type is off-white; in dark mode it is the reverse
 *   (paper surface, ink type).
 * - The stage is pinned; scrolling fades the editorial copy away and zooms the
 *   oversized name into the final "o" of "Stephano" until its counter fills
 *   the viewport. Meanwhile the palette crossfades back to the visitor's
 *   normal theme, so the next section continues seamlessly.
 * - On phones/tablets the stage fills the whole viewport and the name sits
 *   vertically ("Anthony" above "Stephano", surname along the side) so the
 *   zoom fills the full screen.
 * - Under prefers-reduced-motion the pin, zoom and inverted intro are skipped:
 *   the hero stays in the normal theme and every element is immediately visible.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDown, ArrowRight, Mail, MapPin } from '@lucide/vue'

import SocialLinks from './SocialLinks.vue'
import { prefersReducedMotion } from '@/motion/gsap'
import { startSmoothScroll, stopSmoothScroll } from '@/motion/smoothScroll'
import { useGsap } from '@/motion/useGsap'

const { t } = useI18n()
const root = ref(null)
const pinEl = ref(null)
const nameEl = ref(null)
const introEl = ref(null)

// Media gate mirrored in the CSS below; very short landscape viewports skip
// the pin + zoom and stay in their normal theme.
const PIN_QUERY = '(min-height: 480px)'

// Inverted intro palette while motion is allowed and the stage can fit the
// viewport (skipped under reduced motion and short landscape screens).
const introActive = ref(
  typeof window !== 'undefined' &&
    !prefersReducedMotion() &&
    window.matchMedia(PIN_QUERY).matches,
)

// Mirror the inverted-hero state on <body> as a class: older browsers that do
// not support `:has()` still get the matching letterbox background.
if (typeof document !== 'undefined') {
  watch(
    introActive,
    (active) => document.body.classList.toggle('has-hero-intro', active),
    { immediate: true },
  )
  onBeforeUnmount(() => document.body.classList.remove('has-hero-intro'))
}

function canPlaySiteIntro() {
  if (typeof window === 'undefined' || prefersReducedMotion()) return false
  if (!window.matchMedia(PIN_QUERY).matches) return false
  // Deep links should land on their section without a curtain in the way.
  const hash = window.location.hash
  return !hash || hash === '#home'
}

// Full-screen editorial overture shown when the visitor enters the home page.
const introVisible = ref(canPlaySiteIntro())
let introTimeline = null
let heroIntroTimeline = null
let introLocked = false

function releaseIntroLock() {
  if (!introLocked) return
  introLocked = false
  document.documentElement.style.overflow = ''
  document.getElementById('app')?.removeAttribute('inert')
  window.removeEventListener('keydown', handleIntroKeydown)
  startSmoothScroll()
}

function finishSiteIntro() {
  introTimeline = null
  if (introVisible.value) introVisible.value = false
  releaseIntroLock()
}

function skipSiteIntro() {
  if (!introVisible.value) return
  if (introTimeline) introTimeline.progress(1)
  if (heroIntroTimeline) heroIntroTimeline.progress(1).pause()
  finishSiteIntro()
}

function handleIntroKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault()
    skipSiteIntro()
  }
}

// Split the name into words and letters so the final "o" can be targeted by
// the zoom. The heading still reads exactly "Anthony Stephano".
const nameWords = computed(() => {
  const words = t('hero.name')
    .split(/\s+/)
    .filter(Boolean)

  let targetWord = -1
  let targetChar = -1

  words.forEach((word, wordIndex) => {
    const index = word.toLowerCase().lastIndexOf('o')
    if (index !== -1) {
      targetWord = wordIndex
      targetChar = index
    }
  })

  return words.map((word, wordIndex) => {
    const chars = Array.from(word)
    const hasTarget = wordIndex === targetWord && targetChar !== -1

    return {
      key: `${wordIndex}-${word}`,
      text: word,
      isLast: wordIndex === words.length - 1,
      before: hasTarget ? chars.slice(0, targetChar).join('') : word,
      target: hasTarget ? (chars[targetChar] ?? '') : '',
      after: hasTarget ? chars.slice(targetChar + 1).join('') : '',
      chars: chars.map((char, charIndex) => ({
        char,
        key: `${charIndex}-${char}`,
        isTarget: wordIndex === targetWord && charIndex === targetChar,
      })),
    }
  })
})

// Fixed showcase title for the intro's second beat ("PORTFOLIO V2"), split
// into letters so it can rise out of a mask. The version is accented.
const introShowcaseWords = [
  { text: 'PORTFOLIO', accent: false },
  { text: 'V2', accent: true },
]

const introShowcaseChars = introShowcaseWords.flatMap((word, wordIndex) =>
  Array.from(word.text).map((char, charIndex) => ({
    char,
    accent: word.accent,
    key: `${wordIndex}-${charIndex}-${char}`,
    spaceBefore: wordIndex > 0 && charIndex === 0,
  })),
)

// Palette endpoints for the scroll-driven crossfade (kept in sync with
// src/assets/styles/abstracts/_variables.scss).
const PALETTES = {
  intro: {
    light: { bg: [10, 10, 10], text: [255, 255, 255] }, // ink palette
    dark: { bg: [242, 239, 231], text: [22, 19, 14] }, // paper (light) palette
  },
  normal: {
    light: { bg: [242, 239, 231], text: [22, 19, 14] }, // paper (light)
    dark: { bg: [19, 19, 19], text: [255, 255, 255] }, // charcoal (dark)
  },
}

const mixChannel = (from, to, t) => Math.round(from + (to - from) * t)
const mixColor = (from, to, t) =>
  `rgb(${mixChannel(from[0], to[0], t)}, ${mixChannel(from[1], to[1], t)}, ${mixChannel(from[2], to[2], t)})`

useGsap(root, ({ gsap, ScrollTrigger, root }) => {
  const greeting = root.querySelector('.hero__greeting')
  const surname = root.querySelector('.hero__surname')
  const name = nameEl.value
  const chars = root.querySelectorAll('.hero__char')
  const lower = root.querySelector('.hero__lower')
  const role = root.querySelector('.hero__role')
  const tagline = root.querySelector('.hero__tagline')
  const actions = root.querySelectorAll('.hero__actions .btn')
  const metaItems = root.querySelectorAll('.hero__meta > *, .hero__scroll')

  /* ── Mount entrance: staggered typographic reveal ─────────────────────── */
  gsap.set(greeting, { opacity: 0, y: 18 })
  gsap.set(surname, { opacity: 0, letterSpacing: '0.5em' })
  gsap.set(chars, { opacity: 0, yPercent: 118, rotate: 5 })
  gsap.set(role, { opacity: 0, y: 24 })
  gsap.set(tagline, { opacity: 0, x: 22 })
  gsap.set(actions, { opacity: 0, y: 16, scale: 0.86 })
  gsap.set(metaItems, { opacity: 0, y: 12 })

  const heroIntro = gsap.timeline({
    paused: true,
    defaults: { ease: 'expo.out', force3D: false },
  })
  heroIntroTimeline = heroIntro

  heroIntro
    .to(greeting, { opacity: 1, y: 0, duration: 0.7 }, 0)
    .to(surname, { opacity: 1, letterSpacing: '0.24em', duration: 1.05 }, 0.06)
    .to(chars, { opacity: 1, yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.028 }, 0.02)
    .to(role, { opacity: 1, y: 0, duration: 0.8 }, 0.3)
    .to(tagline, { opacity: 1, x: 0, duration: 0.8 }, 0.38)
    .to(
      actions,
      { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'back.out(1.8)', stagger: 0.08 },
      0.44,
    )
    .to(metaItems, { opacity: 1, y: 0, duration: 0.55, stagger: 0.04 }, 0.58)

  /* ── Site intro: ~5.8s editorial overture with three scenes ───────────── */
  const introRoot = introEl.value
  if (introVisible.value && introRoot) {
    const thirdStrips = introRoot.querySelectorAll('.site-intro__third-strip')
    const thirdInner = introRoot.querySelector('.site-intro__third-inner')
    const thirdHeadItems = introRoot.querySelectorAll('[data-intro-third-head]')
    const thirdRows = introRoot.querySelectorAll('[data-intro-third-row]')
    const thirdBadge = introRoot.querySelector('[data-intro-third-badge]')
    const thirdFootItems = introRoot.querySelectorAll('[data-intro-third-foot]')
    const panels = introRoot.querySelectorAll('.site-intro__panel')
    const veilTop = introRoot.querySelector('.site-intro__veil-half--top')
    const veilBottom = introRoot.querySelector('.site-intro__veil-half--bottom')
    const veilEdge = introRoot.querySelector('.site-intro__veil-edge')
    const content = introRoot.querySelector('.site-intro__content')
    const second = introRoot.querySelector('.site-intro__second')
    const secondItems = introRoot.querySelectorAll('[data-intro-second]')
    const showcaseChars = introRoot.querySelectorAll('.site-intro__showcase-char')
    const secondRule = introRoot.querySelector('.site-intro__second-rule')
    const headItems = introRoot.querySelectorAll('[data-intro-head]')
    const nameLines = introRoot.querySelectorAll('.site-intro__name')
    const footItems = introRoot.querySelectorAll('[data-intro-foot]')
    const bar = introRoot.querySelector('.site-intro__bar')

    gsap.set(panels, { yPercent: 0 })
    gsap.set([veilTop, veilBottom], { yPercent: 0 })
    if (veilEdge) gsap.set(veilEdge, { scaleX: 0, transformOrigin: 'left center' })
    gsap.set(headItems, { opacity: 0, y: -16 })
    gsap.set(nameLines, { yPercent: 130, rotate: 2.5 })
    gsap.set(footItems, { opacity: 0, y: 12 })
    if (bar) gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' })

    gsap.set(secondItems, { opacity: 0, y: 14 })
    gsap.set(showcaseChars, { yPercent: 120 })
    if (secondRule) gsap.set(secondRule, { scaleX: 0, transformOrigin: 'left center' })

    gsap.set(thirdStrips, { yPercent: 0 })
    gsap.set(thirdHeadItems, { opacity: 0, y: -14 })
    gsap.set(thirdRows, {
      opacity: 0,
      xPercent: (i) => (i === 0 ? -12 : 12),
      skewX: (i) => (i === 0 ? 7 : -7),
    })
    gsap.set(thirdBadge, { opacity: 0, scale: 0.35, rotate: -35 })
    gsap.set(thirdFootItems, { opacity: 0, y: 12 })

    // Lock the page while the overture plays, but keep the overlay (teleported
    // to <body>) outside the inert app tree.
    introLocked = true
    document.documentElement.style.overflow = 'hidden'
    document.getElementById('app')?.setAttribute('inert', '')
    window.addEventListener('keydown', handleIntroKeydown)
    window.requestAnimationFrame(() => {
      if (introLocked) stopSmoothScroll()
    })

    const revealTimeline = gsap.timeline({
      defaults: { ease: 'expo.out' },
      onComplete: () => {
        finishSiteIntro()
        ScrollTrigger.refresh()
      },
    })
    introTimeline = revealTimeline

    // 1. Scene one: name, role and progress line settle in.
    revealTimeline
      .to(headItems, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06 }, 0.05)
      .to(nameLines, { yPercent: 0, rotate: 0, duration: 0.85, stagger: 0.08 }, 0.1)
      .to(footItems, { opacity: 1, y: 0, duration: 0.55, stagger: 0.06 }, 0.26)

    if (bar) {
      revealTimeline.to(bar, { scaleX: 1, duration: 0.85, ease: 'power2.inOut' }, 0.05)
    }

    // 2. Scene one lifts away; three vertical panels sweep up to reveal scene two.
    revealTimeline
      .to(content, { y: -48, opacity: 0, duration: 0.34, ease: 'power2.in' }, 1.15)
      .to(
        panels,
        { yPercent: -100, duration: 0.86, ease: 'expo.inOut', stagger: 0.06 },
        1.42,
      )

    // 3. Scene two: "PORTFOLIO V2" rises letter by letter on the inverted veil.
    if (secondRule) {
      revealTimeline.to(secondRule, { scaleX: 1, duration: 0.7 }, 1.62)
    }

    revealTimeline
      .to(showcaseChars, { yPercent: 0, duration: 0.78, stagger: 0.022 }, 1.66)
      .to(secondItems, { opacity: 1, y: 0, duration: 0.52, stagger: 0.05 }, 1.86)

    // 4. Scene two exits, then the veil splits horizontally into scene three.
    revealTimeline
      .to(second, { y: -36, opacity: 0, duration: 0.3, ease: 'power2.in' }, 3.15)
      .to(veilEdge, { scaleX: 1, duration: 0.28, ease: 'power2.out' }, 3.32)

    revealTimeline
      .to(veilTop, { yPercent: -100, duration: 0.82, ease: 'expo.inOut' }, 3.42)
      .to(veilBottom, { yPercent: 100, duration: 0.82, ease: 'expo.inOut' }, 3.48)

    // 5. Scene three: accent kinetic marquee with a rotating emblem.
    revealTimeline
      .to(thirdHeadItems, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05 }, 3.55)
      .to(
        thirdRows,
        {
          opacity: 1,
          xPercent: 0,
          skewX: 0,
          duration: 0.78,
          stagger: 0.07,
          ease: 'expo.out',
        },
        3.6,
      )
      .to(
        thirdBadge,
        { opacity: 1, scale: 1, rotate: 0, duration: 0.72, ease: 'back.out(1.7)' },
        3.72,
      )
      .to(thirdFootItems, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05 }, 3.86)

    // 6. Scene three exits through five accent shutters, revealing the hero.
    revealTimeline
      .to(thirdInner, { y: -44, opacity: 0, duration: 0.3, ease: 'power2.in' }, 4.78)
      .to(
        thirdStrips,
        { yPercent: -101, duration: 0.78, ease: 'expo.inOut', stagger: 0.045 },
        4.98,
      )
      .call(
        () => {
          heroIntro.timeScale(1.3)
          heroIntro.play()
        },
        null,
        4.96,
      )
  } else {
    heroIntro.play()
  }

  const cleanupEntrance = () => {
    introTimeline = null
    heroIntroTimeline = null
    releaseIntroLock()
    window.removeEventListener('keydown', handleIntroKeydown)
  }

  /* ── Pinned zoom into the final "o" ───────────────────────────────────── */
  const pin = pinEl.value
  const oChar = name?.querySelector('[data-hero-o]')

  // If the name ever has no "o" to zoom into, keep the normal theme instead
  // of staying on the inverted intro palette.
  if (!pin || !name || !oChar) {
    introActive.value = false
    return cleanupEntrance
  }

  const mm = gsap.matchMedia()

  // Very short landscape viewports keep the hero in the normal theme without
  // pinning/zooming, so nothing gets clipped; portrait phones (even with a
  // visible browser toolbar) still get the full-screen pinned zoom.
  mm.add(PIN_QUERY, () => {
    introActive.value = true
    // Layout offsets are unaffected by transforms and scroll position, so they
    // stay reliable when ScrollTrigger refreshes mid-pin or the viewport resizes.
    const offsetWithin = (element, ancestor) => {
      let x = 0
      let y = 0
      let node = element
      while (node && node !== ancestor) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent
      }
      return { x, y }
    }

    // Ratios of the counter (inner hole) of Inter Tight ExtraBold "o", in em.
    // Measured from the actual glyph so the zoom lands precisely inside it.
    const O_COUNTER = { width: 0.197, height: 0.298 }

    const measureCanvas = document.createElement('canvas')
    const measureCtx = measureCanvas.getContext('2d')

    // Ink centre of the "o" inside its inline-block span (not the line box:
    // lowercase letters sit lower than the box centre with line-height < 1).
    const glyphCenter = () => {
      const cs = getComputedStyle(oChar)
      const fontSize = Number.parseFloat(cs.fontSize)
      const lineHeight = Number.parseFloat(cs.lineHeight)
      const fallback = { x: oChar.offsetWidth / 2, y: oChar.offsetHeight / 2, fontSize }

      if (!measureCtx) return fallback

      measureCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`
      const m = measureCtx.measureText(oChar.textContent)
      const ascent = m.fontBoundingBoxAscent ?? fontSize * 0.97
      const descent = m.fontBoundingBoxDescent ?? fontSize * 0.24
      const inkAscent = m.actualBoundingBoxAscent ?? fontSize * 0.56
      const inkDescent = m.actualBoundingBoxDescent ?? fontSize * 0.02
      const x = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2
      const baseline = (lineHeight - (ascent + descent)) / 2 + ascent
      const y = baseline + (inkDescent - inkAscent) / 2

      if (!Number.isFinite(x) || !Number.isFinite(y)) return fallback

      return { x, y, fontSize }
    }

    const metrics = () => {
      // Use the pinned stage size rather than the raw viewport so the zoom
      // lands dead-centre even when the app is capped to a 20:9 stage.
      const vw = pin.clientWidth || window.innerWidth
      const vh = pin.clientHeight || window.innerHeight
      const glyph = glyphCenter()
      const namePos = offsetWithin(name, pin)
      const oPos = offsetWithin(oChar, pin)
      const ox = oPos.x + glyph.x
      const oy = oPos.y + glyph.y
      const ocx = ox - namePos.x
      const ocy = oy - namePos.y

      // Scale so the elliptical counter covers the whole viewport (with 6%
      // margin): (vw / 2a)^2 + (vh / 2b)^2 <= 1.
      const a = (O_COUNTER.width * glyph.fontSize) / 2
      const b = (O_COUNTER.height * glyph.fontSize) / 2
      const scale = Math.max(2, 1.06 * Math.hypot(vw / 2 / a, vh / 2 / b))

      return {
        transformOrigin: `${ocx}px ${ocy}px`,
        x: vw / 2 - ox,
        y: vh / 2 - oy,
        scale,
      }
    }

    /* Palette crossfade: 0 = inverted intro, 1 = normal theme of the page. */
    const PALETTE_FROM = 0.56 / 0.96
    let paletteT = 0
    const heroSection = root

    const applyPalette = (value) => {
      paletteT = Math.min(1, Math.max(0, value))
      const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
      const bg = mixColor(PALETTES.intro[theme].bg, PALETTES.normal[theme].bg, paletteT)

      // Keep the letterbox bands outside the capped 20:9 stage in sync with the
      // opening palette crossfade so the full-bleed hero stays seamless.
      document.body.style.backgroundColor = bg

      if (paletteT <= 0) {
        heroSection.style.removeProperty('--color-bg')
        heroSection.style.removeProperty('--color-text')
        return
      }

      heroSection.style.setProperty('--color-bg', bg)
      heroSection.style.setProperty(
        '--color-text',
        mixColor(PALETTES.intro[theme].text, PALETTES.normal[theme].text, paletteT),
      )
    }

    // Driving the palette from the raw scroll progress (not the scrubbed
    // timeline) keeps it exact at the bounds: at the very top the CSS intro
    // palette applies immediately, and the footer of the pin is exactly the
    // normal theme of the page.
    const paletteFromProgress = (progress) =>
      applyPalette((progress - PALETTE_FROM) / (1 - PALETTE_FROM))

    // Keep the palette in sync if the visitor toggles the theme mid-zoom.
    const themeObserver = new MutationObserver(() => applyPalette(paletteT))
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    const fadeTargets = [
      greeting,
      surname,
      lower,
      root.querySelector('.hero__meta-row'),
      root.querySelector('.hero__portrait'),
    ].filter(Boolean)

    const scrollTl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: pin,
        pin: true,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 1.75)}`,
        scrub: 0.9,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          paletteFromProgress(self.progress)
          // Once the copy fades out, its invisible links must not swallow
          // taps/clicks aimed at the zooming "o".
          heroSection.classList.toggle('is-zooming', self.progress > 0.06)
        },
        onRefresh: (self) => {
          paletteFromProgress(self.progress)
          heroSection.classList.toggle('is-zooming', self.progress > 0.06)
        },
      },
    })

    // 1. Fade the editorial copy out while the name starts to grow.
    scrollTl.to(
      fadeTargets,
      { opacity: 0, y: -26, duration: 0.26, stagger: 0.025, ease: 'power1.in' },
      0.03,
    )

    // 2. Zoom into the "o": scale around the letter, then centre it.
    scrollTl.to(
      name,
      {
        scale: () => metrics().scale,
        x: () => metrics().x,
        y: () => metrics().y,
        transformOrigin: () => metrics().transformOrigin,
        duration: 0.8,
        ease: 'power2.in',
        // Keep the transform 2D so the browser re-rasterises the glyph at every
        // scale (stays crisp instead of upscaling a cached texture).
        force3D: false,
      },
      0.16,
    )

    return () => {
      themeObserver.disconnect()
      heroSection.classList.remove('is-zooming')
      heroSection.style.removeProperty('--color-bg')
      heroSection.style.removeProperty('--color-text')
      document.body.style.removeProperty('background-color')
      introActive.value = false
    }
  })

  return () => {
    mm.revert()
    cleanupEntrance()
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="introVisible"
      ref="introEl"
      class="site-intro"
      aria-hidden="true"
      @click="skipSiteIntro"
    >
      <div class="site-intro__third">
        <div class="site-intro__third-bg" aria-hidden="true">
          <span
            v-for="strip in 5"
            :key="strip"
            class="site-intro__third-strip"
          ></span>
        </div>

        <div class="site-intro__third-inner">
          <div class="container site-intro__third-frame">
            <div class="site-intro__third-head">
              <p class="site-intro__third-brand" data-intro-third-head>
                Anthony&nbsp;<span class="site-intro__third-brand-accent">S.</span>
              </p>
              <p class="site-intro__third-meta" data-intro-third-head>
                Portfolio&nbsp;V2
              </p>
            </div>

            <div class="site-intro__third-stage">
              <div class="site-intro__third-row site-intro__third-row--1" data-intro-third-row>
                <div class="site-intro__third-track">
                  <span class="site-intro__third-seq">
                    WEB DESIGN <i>-</i> UI/UX <i>-</i> FRONT-END <i>-</i>
                  </span>
                  <span class="site-intro__third-seq" aria-hidden="true">
                    WEB DESIGN <i>-</i> UI/UX <i>-</i> FRONT-END <i>-</i>
                  </span>
                </div>
              </div>

              <div class="site-intro__third-row site-intro__third-row--2" data-intro-third-row>
                <div class="site-intro__third-track">
                  <span class="site-intro__third-seq">
                    MOTION <i>-</i> INTERFACE <i>-</i> DESIGN <i>-</i>
                  </span>
                  <span class="site-intro__third-seq" aria-hidden="true">
                    MOTION <i>-</i> INTERFACE <i>-</i> DESIGN <i>-</i>
                  </span>
                </div>
              </div>

              <div class="site-intro__third-badge" data-intro-third-badge aria-hidden="true">
                <span class="site-intro__third-badge-ring"></span>
                <span class="site-intro__third-badge-core">
                  <span class="site-intro__third-badge-small">Portfolio V2</span>
                  <span class="site-intro__third-badge-big">A.S.</span>
                </span>
              </div>
            </div>

            <div class="site-intro__third-foot">
              <p class="site-intro__third-role" data-intro-third-foot>
                {{ t('hero.role') }}
              </p>
              <p class="site-intro__third-tagline" data-intro-third-foot>
                {{ t('hero.tagline') }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="site-intro__veil">
        <span class="site-intro__veil-half site-intro__veil-half--top">
          <span class="site-intro__veil-edge" aria-hidden="true"></span>
        </span>
        <span class="site-intro__veil-half site-intro__veil-half--bottom"></span>

        <div class="site-intro__second">
          <div class="container site-intro__second-frame">
            <div class="site-intro__second-head">
              <p class="site-intro__second-brand" data-intro-second>
                Anthony&nbsp;<span class="site-intro__second-brand-accent">S.</span>
              </p>
              <p class="site-intro__second-meta" data-intro-second>{{ t('hero.location') }}</p>
            </div>

            <div class="site-intro__second-stage">
              <span class="site-intro__second-rule" aria-hidden="true"></span>
              <span class="site-intro__showcase-mask">
                <span class="site-intro__showcase">
                  <template v-for="ch in introShowcaseChars" :key="ch.key">
                    <span
                      v-if="ch.spaceBefore"
                      class="site-intro__showcase-space"
                      aria-hidden="true"
                    ></span>
                    <span
                      class="site-intro__showcase-char"
                      :class="{ 'site-intro__showcase-char--accent': ch.accent }"
                      >{{ ch.char }}</span
                    >
                  </template>
                </span>
              </span>
            </div>

            <div class="site-intro__second-foot">
              <p class="site-intro__second-role" data-intro-second>{{ t('hero.role') }}</p>
              <p class="site-intro__second-tagline" data-intro-second>
                {{ t('hero.tagline') }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <span class="site-intro__panel site-intro__panel--1"></span>
      <span class="site-intro__panel site-intro__panel--2"></span>
      <span class="site-intro__panel site-intro__panel--3"></span>

      <div class="site-intro__content">
        <div class="container site-intro__frame">
          <div class="site-intro__head">
            <p class="site-intro__brand" data-intro-head>
              Anthony&nbsp;<span class="site-intro__brand-accent">S.</span>
            </p>
            <p class="site-intro__role" data-intro-head>{{ t('hero.role') }}</p>
          </div>

          <div class="site-intro__stage">
            <span
              v-for="(word, wordIndex) in nameWords"
              :key="word.key"
              class="site-intro__mask"
              :class="{ 'site-intro__mask--offset': wordIndex > 0 }"
            >
              <span class="site-intro__name">
                {{ word.before
                }}<span v-if="word.target" class="site-intro__name-target">{{
                  word.target
                }}</span
                >{{ word.after }}
              </span>
            </span>
          </div>

          <div class="site-intro__foot">
            <span class="site-intro__meta" data-intro-foot>{{ t('hero.location') }}</span>
            <span class="site-intro__track" data-intro-foot aria-hidden="true">
              <span class="site-intro__bar"></span>
            </span>
            <span class="site-intro__tagline" data-intro-foot>{{ t('hero.tagline') }}</span>
          </div>
        </div>
      </div>
    </div>
  </Teleport>

  <section
    id="home"
    ref="root"
    class="hero"
    :class="{ 'is-intro': introActive }"
    aria-labelledby="hero-title"
  >
    <div ref="pinEl" class="hero__pin">
      <div class="hero__portrait" aria-hidden="true">
        <img
          src="/anthony-portrait.webp"
          alt=""
          width="768"
          height="872"
          loading="eager"
          decoding="async"
        />
      </div>

      <div class="container hero__inner">
        <div class="hero__content">
          <p class="hero__greeting">{{ t('hero.greeting') }}</p>

          <h1 id="hero-title" class="hero__title">
            <span class="hero__surname">{{ t('hero.surname') }}</span>{{ ' ' }}<span
              ref="nameEl"
              class="hero__name"
            >
              <template v-for="word in nameWords" :key="word.key">
                <span class="hero__word">
                  <span
                    v-for="ch in word.chars"
                    :key="ch.key"
                    class="hero__char"
                    :class="{ 'hero__char--o': ch.isTarget }"
                    :data-hero-o="ch.isTarget ? '' : undefined"
                    >{{ ch.char }}</span
                  >
                </span>
                <template v-if="!word.isLast">{{ ' ' }}</template>
              </template>
            </span>
          </h1>
        </div>

        <div class="hero__lower">
          <div class="hero__intro">
            <p class="hero__role">{{ t('hero.role') }}</p>
            <p class="hero__tagline">{{ t('hero.tagline') }}</p>
          </div>

          <div class="hero__actions">
            <a class="btn btn--primary" href="#projects">
              {{ t('hero.ctaProjects') }}
              <ArrowRight
                class="btn__icon btn__icon--shift"
                :size="18"
                :stroke-width="2"
                aria-hidden="true"
              />
            </a>

            <a class="btn btn--secondary" href="#contact">
              {{ t('hero.ctaContact') }}
              <Mail class="btn__icon" :size="18" :stroke-width="1.9" aria-hidden="true" />
            </a>

            <!--
              ──────────────────────────────────────────────────────────────────
              CV / RÉSUMÉ — commented placeholder (no résumé exists yet)
              ──────────────────────────────────────────────────────────────────
              No "Download CV" button is displayed for now. When your PDF is ready:
                1. Save it as /public/cv/anthony-s-cv.pdf
                2. Add a `ctaCv` key to `hero` in both locale files, e.g.
                   FR: "Télécharger mon CV" — EN: "Download my CV"
                3. Uncomment the link below:

              <a class="btn btn--secondary" href="/cv/anthony-s-cv.pdf" download>
                {{ t('hero.ctaCv') }}
              </a>
            -->
          </div>
        </div>

        <div class="hero__meta-row">
          <div class="hero__meta">
            <p class="hero__location">
              <MapPin :size="16" :stroke-width="2" aria-hidden="true" />
              <span>{{ t('hero.location') }}</span>
            </p>

            <span class="hero__meta-divider" aria-hidden="true"></span>

            <SocialLinks />
          </div>

          <a class="hero__scroll" href="#about">
            <span class="hero__scroll-label">{{ t('hero.scroll') }}</span>
            <span class="hero__scroll-line" aria-hidden="true"></span>
            <ArrowDown class="hero__scroll-icon" :size="16" :stroke-width="2" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.hero {
  position: relative;
  // Sits directly under the sticky header (whose height is reserved inside
  // the stage) so the pinned hero can fill the whole viewport behind it.
  margin-top: calc(-1 * var(--header-height));
  background-color: var(--color-bg);
  color: var(--color-text);
}

// Inverted opening palette (only while motion is allowed and the stage can
// fit the viewport). The stage then crossfades back to the normal theme tokens
// via inline custom properties. Short landscape viewports skip the effect.
@media (min-height: 480px) {
  .hero.is-intro {
    color-scheme: dark;

    --color-bg: #{$ink-bg};
    --color-bg-subtle: #{$ink-bg-subtle};
    --color-surface: #{$ink-surface};
    --color-surface-muted: #{$ink-surface-muted};
    --color-text: #{$ink-text};
    --color-text-muted: #{$ink-text-muted};
    --color-placeholder: #{$ink-placeholder};
    --color-border: #{$ink-border};
    --color-border-strong: #{$ink-border-strong};
    --color-accent: #{$accent-dark};
    --color-accent-hover: #{$accent-dark-hover};
    --color-accent-soft: #{$accent-dark-soft};
    --color-accent-contrast: #{$accent-dark-contrast};
    --color-focus: #{$accent-dark};
    --color-selection-bg: #{$accent-dark};
    --color-selection-text: #{$accent-dark-contrast};
  }

  // Dark mode starts on the light paper palette (white surface, black letter).
  :root[data-theme='dark'] .hero.is-intro {
    color-scheme: light;

    --color-bg: #{$paper-bg};
    --color-bg-subtle: #{$paper-bg-subtle};
    --color-surface: #{$paper-surface};
    --color-surface-muted: #{$paper-surface-muted};
    --color-text: #{$paper-text};
    --color-text-muted: #{$paper-text-muted};
    --color-placeholder: #{$paper-placeholder};
    --color-border: #{$paper-border};
    --color-border-strong: #{$paper-border-strong};
    --color-accent: #{$accent};
    --color-accent-hover: #{$accent-hover};
    --color-accent-soft: #{$accent-soft};
    --color-accent-contrast: #{$accent-contrast};
    --color-focus: #{$accent};
    --color-selection-bg: #{$accent};
    --color-selection-text: #{$accent-contrast};
  }
}

.hero.is-zooming {
  .hero__lower,
  .hero__meta-row {
    pointer-events: none;
  }
}

.hero__pin {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: var(--app-vh, 100vh);
  min-height: 100svh;
  // Plain fallback for browsers that do not support clamp().
  padding-top: var(--header-height);
  padding-top: calc(var(--header-height) + clamp(0.25rem, 1.2vw, 1rem));
  padding-bottom: clamp(0.875rem, 2.5vh, 2rem);
  padding-top: calc(var(--header-height) + clamp(0.25rem, 1.2vw, 1rem));
  padding-bottom: clamp(0.875rem, 2.5svh, 2rem);
  overflow: hidden;
  overflow: clip;
  background-color: var(--color-bg);
  color: var(--color-text);
}

// Portrait from the v1 portfolio: black & white transparent cut-out, sitting
// behind the first name on the right of the hero and fading toward the left
// and bottom.
.hero__portrait {
  position: absolute;
  top: clamp(10rem, 30vh, 16rem);
  top: clamp(10rem, 30svh, 16rem);
  right: clamp(0rem, 5vw, 1.5rem);
  z-index: 0;
  width: min(72vw, 22rem);
  pointer-events: none;
  user-select: none;
  opacity: 0.3;
  -webkit-mask-image:
    linear-gradient(to left, #000 0%, #000 56%, transparent 100%),
    linear-gradient(180deg, #000 0%, #000 74%, transparent 100%);
  mask-image:
    linear-gradient(to left, #000 0%, #000 56%, transparent 100%),
    linear-gradient(180deg, #000 0%, #000 74%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-composite: intersect;

  img {
    display: block;
    width: 100%;
    height: auto;
    filter: grayscale(1) contrast(1.05);
  }

  @include respond(lg) {
    top: calc(var(--header-height) + clamp(2rem, 5vh, 3.5rem));
    top: calc(var(--header-height) + clamp(2rem, 5svh, 3.5rem));
    right: clamp(3.5rem, 11vw, 11rem);
    width: clamp(20rem, 38vw, 30rem);
    opacity: 0.4;
  }
}

// White version on the normal dark-theme hero surface only (no inversion
// during the light intro / theme change).
:root[data-theme='dark'] .hero:not(.is-intro) .hero__portrait img {
  filter: grayscale(1) invert(1) contrast(1.05);
}

.hero__inner {
  position: relative;
  z-index: 1;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

// ── Greeting + name
.hero__content {
  padding-top: clamp(0.75rem, 2.2vh, 2rem);
  padding-bottom: clamp(0.5rem, 1.8vh, 1.75rem);
  padding-top: clamp(0.75rem, 2.2svh, 2rem);
  padding-bottom: clamp(0.5rem, 1.8svh, 1.75rem);
}

.hero__greeting {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: clamp(0.4rem, 1.3vh, 1rem);
  margin-bottom: clamp(0.4rem, 1.3svh, 1rem);
  color: var(--color-accent);
  font-size: 0.8125rem;
  font-weight: 650;
  letter-spacing: 0.18em;
  line-height: 1.4;
  text-transform: uppercase;

  &::before {
    content: '';
    width: 1.75rem;
    height: 2px;
    background-color: currentColor;
  }
}

.hero__title {
  margin: 0;
}

.hero__surname {
  display: block;
  margin-bottom: clamp(0.35rem, 1.1vh, 0.85rem);
  margin-bottom: clamp(0.35rem, 1.1svh, 0.85rem);
  color: var(--color-text-muted);
  font-family: var(--font-sans);
  font-size: clamp(0.75rem, 0.7rem + 0.2vw, 0.875rem);
  font-weight: 600;
  letter-spacing: 0.24em;
  line-height: 1.4;
  text-transform: uppercase;
}

// Oversized editorial name: "Anthony" / "Stephano" stack almost edge to edge.
// Its height is capped by svh so the pinned stage always fits the viewport.
.hero__name {
  position: relative;
  display: block;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(3.1rem, min(17.6vw, 23vh), 15rem);
  font-size: clamp(3.1rem, min(17.6vw, 23svh), 15rem);
  font-weight: 800;
  line-height: 0.84;
  letter-spacing: -0.06em;
  transform-origin: 50% 50%;
}

.hero__word {
  display: inline-block;
  white-space: nowrap;
}

.hero__char {
  display: inline-block;
  transform-origin: 50% 100%;
}

// ── Lower block: role + tagline on the left, CTAs on the right ───────────────
.hero__lower {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(0.75rem, 2.4vh, 1.5rem);
  gap: clamp(0.75rem, 2.4svh, 1.5rem);
  margin-top: auto;
  padding-top: clamp(0.6rem, 2vh, 1.75rem);
  padding-top: clamp(0.6rem, 2svh, 1.75rem);
  border-top: 1px solid var(--color-border);

  @include respond(lg) {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    column-gap: clamp(2.5rem, 6vw, 6rem);
  }
}

.hero__intro {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(0.375rem, 1.4vh, 0.875rem) 2rem;
  gap: clamp(0.375rem, 1.4svh, 0.875rem) 2rem;

  @include respond(md) {
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
    align-items: end;
  }
}

.hero__role {
  max-width: 22ch;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 1rem + 1.15vw, 2.125rem);
  font-weight: 650;
  line-height: 1.1;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.hero__tagline {
  max-width: 34ch;
  color: var(--color-text-muted);
  font-size: clamp(0.9375rem, 0.9rem + 0.3vw, 1.1875rem);
  line-height: 1.5;
  text-wrap: pretty;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 0.875rem;

  @include respond-below(sm) {
    .btn {
      width: 100%;
    }
  }
}

// ── Bottom meta row: location + socials, scroll cue ──────────────────────────
.hero__meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  margin-top: clamp(0.6rem, 2vh, 2rem);
  margin-top: clamp(0.6rem, 2svh, 2rem);
  padding-top: clamp(0.6rem, 1.8vh, 1.25rem);
  padding-top: clamp(0.6rem, 1.8svh, 1.25rem);
  border-top: 1px solid var(--color-border);
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
}

.hero__location {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-text-muted);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.4;

  svg {
    flex: none;
    color: var(--color-accent);
  }
}

.hero__meta-divider {
  width: 1px;
  height: 1.5rem;
  background-color: var(--color-border-strong);
}

.hero__scroll {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
  transition: color var(--transition-fast);

  @include focus-ring(4px);

  @include hover {
    color: var(--color-text);
  }

  // Phones: keep the stage compact by dropping the scroll cue.
  @include respond-below(md) {
    display: none;
  }
}

.hero__scroll-line {
  width: clamp(1.75rem, 5vw, 4rem);
  height: 1px;
  background-color: var(--color-border-strong);
}

.hero__scroll-icon {
  flex: none;
  color: var(--color-accent);
}

@include motion-safe {
  .hero__scroll-icon {
    animation: hero-scroll-bob 1.8s ease-in-out infinite;
  }
}

@keyframes hero-scroll-bob {
  0%,
  100% {
    transform: translateY(-2px);
  }

  50% {
    transform: translateY(0.1875rem);
  }
}

@include reduced-motion {
  .hero__scroll-icon {
    animation: none;
  }
}

// Compact spacing on short portrait screens (e.g. 320×568) so the whole hero
// still fits inside the pinned 100svh stage.
@media (max-height: 620px) {
  .hero__content {
    padding-top: 0.4rem;
    padding-bottom: 0.4rem;
  }

  .hero__greeting {
    margin-bottom: 0.3rem;
  }

  .hero__surname {
    margin-bottom: 0.25rem;
  }

  .hero__lower {
    gap: 0.5rem;
    padding-top: 0.4rem;
  }

  .hero__intro {
    gap: 0.1875rem 1.5rem;
  }

  .hero__role {
    font-size: 1.1rem;
  }

  .hero__tagline {
    font-size: 0.875rem;
    line-height: 1.4;
  }

  .hero__actions {
    gap: 0.5rem 0.75rem;
  }

  .hero__meta-row {
    gap: 0.5rem 1rem;
    margin-top: 0.4rem;
    padding-top: 0.5rem;
  }

  .hero__meta {
    gap: 0.5rem 0.625rem;
  }

  .hero__meta-divider {
    height: 1.25rem;
  }

  .hero__location {
    font-size: 0.8125rem;
  }
}

// ── Mobile / portrait: full-screen stage, vertical name & surname ────────────
@include respond-below(md) {
  .hero__pin {
    // Exactly one visible viewport: the pinned zoom stage owns the whole screen.
    min-height: 100vh;
    min-height: var(--app-vh, 100vh);
    min-height: 100svh;
  }

  .hero__inner {
    min-height: 0;
  }

  // The name block sits at the top of the free space, above the portrait,
  // so the image stays visible underneath instead of being covered by the type.
  .hero__content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding-top: clamp(0.65rem, 2.6vh, 1.5rem);
    padding-bottom: clamp(0.65rem, 2.6vh, 1.5rem);
    padding-top: clamp(0.65rem, 2.6svh, 1.5rem);
    padding-bottom: clamp(0.65rem, 2.6svh, 1.5rem);
  }

  .hero__greeting {
    align-self: flex-start;
  }

  // Surname runs vertically along the left edge while "Anthony" and
  // "Stephano" are stacked on two lines, filling the width of the stage.
  .hero__title {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: stretch;
    column-gap: clamp(0.5rem, 2.4vw, 0.875rem);
  }

  .hero__surname {
    writing-mode: vertical-rl;
    text-orientation: mixed;
    justify-self: start;
    align-self: center;
    margin-bottom: 0;
    padding-top: 2px;
    padding-bottom: 2px;
    font-size: 0.6875rem;
    letter-spacing: 0.28em;
    line-height: 1;
    white-space: nowrap;
  }

  .hero__name {
    align-self: center;
    font-size: clamp(3.15rem, min(19vw, 16vh), 10rem);
    font-size: clamp(3.15rem, min(19vw, 16svh), 10rem);
    line-height: 0.82;
    letter-spacing: -0.065em;
  }

  .hero__word {
    display: block;
  }

  .hero__lower {
    margin-top: 0;
  }

  @media (max-height: 620px) {
    .hero__content {
      padding-top: 0.4rem;
      padding-bottom: 0.4rem;
    }

    .hero__surname {
      margin-bottom: 0;
      font-size: 0.625rem;
      letter-spacing: 0.2em;
    }

    .hero__name {
      font-size: clamp(2.9rem, min(18.6vw, 16.5vh), 10rem);
      font-size: clamp(2.9rem, min(18.6vw, 16.5svh), 10rem);
    }

    .hero__meta-row {
      margin-top: 0.4rem;
    }
  }
}

// ── Short landscape phones: compact single-screen layout (no pin) ────────────
@media (max-height: 480px) and (orientation: landscape) {
  .hero__pin {
    padding-top: calc(var(--header-height) + 0.15rem);
    padding-bottom: 0.5rem;
  }

  .hero__content {
    padding-top: 0.2rem;
    padding-bottom: 0.2rem;
  }

  .hero__greeting {
    margin-bottom: 0.15rem;
    font-size: 0.6875rem;
  }

  .hero__name {
    font-size: clamp(2.5rem, min(16.5vw, 19vh), 6.5rem);
    font-size: clamp(2.5rem, min(16.5vw, 19svh), 6.5rem);
  }

  .hero__lower {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 0.5rem 1.25rem;
    margin-top: auto;
    padding-top: 0.35rem;
  }

  .hero__intro {
    grid-template-columns: minmax(0, 1fr);
    gap: 1px 1.25rem;
  }

  .hero__role {
    font-size: 0.9375rem;
    max-width: none;
  }

  .hero__tagline {
    font-size: 0.8125rem;
    line-height: 1.35;
    max-width: 46ch;
  }

  .hero__actions {
    flex-wrap: nowrap;
    gap: 0.375rem 0.5rem;

    .btn {
      min-height: 2.625rem;
      padding-top: 0.5rem;
      padding-bottom: 0.5rem;
      font-size: 0.8125rem;
    }
  }

  .hero__meta-row {
    margin-top: 0.3rem;
    padding-top: 0.35rem;
    gap: 0.375rem 1rem;
  }

  .hero__meta {
    gap: 0.375rem 0.625rem;
  }

  .hero__meta-divider {
    height: 1.125rem;
  }

  .hero__location {
    font-size: 0.8125rem;
  }

  .hero__scroll {
    display: none;
  }
}

// ── Site intro: ~5.8s editorial overture with three scenes and layered wipes ─
// Teleported to <body>, so scene one uses the page's normal theme tokens while
// the veil and hero underneath wait in their inverted palettes.
// Beat 1: name scene on paper → three vertical panels sweep up.
// Beat 2: "PORTFOLIO V2" on the ink/paper veil → horizontal doors split open.
// Beat 3: accent kinetic marquee + rotating emblem → five shutters lift,
// revealing the hero as its own type settles in.
.site-intro {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 300;
  overflow: hidden;
  color: var(--color-text);
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
}

.site-intro__third {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  overflow: hidden;
  color: var(--third-ink);
  --third-bg: #{$accent};
  --third-ink: #ffffff;
  --third-muted: rgba(255, 250, 241, 0.78);
  --third-line: rgba(255, 250, 241, 0.26);
  --third-edge: rgba(255, 250, 241, 0.92);
}

:root[data-theme='dark'] .site-intro__third {
  --third-bg: #{$accent-dark};
  --third-ink: #{$ink-bg};
  --third-muted: rgba(15, 11, 8, 0.7);
  --third-line: rgba(15, 11, 8, 0.22);
  --third-edge: rgba(15, 11, 8, 0.9);
}

.site-intro__third-bg {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
}

.site-intro__third-strip {
  position: relative;
  flex: 1 1 0;
  margin-right: -1px;
  background-color: var(--third-bg);
  will-change: transform;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background-color: var(--third-edge);
  }
}

.site-intro__third-inner {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  will-change: transform, opacity;
}

.site-intro__third-frame {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-top: clamp(1.1rem, 3.6vh, 2.25rem);
  padding-bottom: clamp(1rem, 3vh, 2rem);
  padding-top: clamp(1.1rem, 3.6svh, 2.25rem);
  padding-bottom: clamp(1rem, 3svh, 2rem);
}

.site-intro__third-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: clamp(0.75rem, 2vh, 1.25rem);
  padding-bottom: clamp(0.75rem, 2svh, 1.25rem);
  border-bottom: 1px solid var(--third-line);
}

.site-intro__third-brand {
  color: var(--third-ink);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1;
}

.site-intro__third-brand-accent {
  opacity: 0.62;
}

.site-intro__third-meta {
  color: var(--third-muted);
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
  white-space: nowrap;

  @include respond(md) {
    font-size: 0.6875rem;
  }
}

.site-intro__third-stage {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: clamp(0.35rem, 1.6vh, 1rem);
  gap: clamp(0.35rem, 1.6svh, 1rem);
  min-height: 0;
  padding-top: clamp(0.75rem, 2vh, 1.5rem);
  padding-bottom: clamp(0.75rem, 2vh, 1.5rem);
  padding-top: clamp(0.75rem, 2svh, 1.5rem);
  padding-bottom: clamp(0.75rem, 2svh, 1.5rem);
}

.site-intro__third-row {
  overflow: hidden;
  white-space: nowrap;
  will-change: transform, opacity;
}

.site-intro__third-track {
  display: flex;
  width: max-content;
  animation: intro-marquee 24s linear infinite;
}

.site-intro__third-row--2 .site-intro__third-track {
  animation-duration: 28s;
  animation-direction: reverse;
}

.site-intro__third-seq {
  display: inline-flex;
  align-items: center;
  gap: clamp(0.75rem, 2.4vw, 2rem);
  padding-right: clamp(0.75rem, 2.4vw, 2rem);
  color: var(--third-ink);
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 8.4vw, 8rem);
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: -0.055em;

  i {
    font-style: normal;
    font-weight: 500;
    opacity: 0.45;
  }
}

.site-intro__third-row--2 .site-intro__third-seq {
  color: transparent;
  -webkit-text-stroke: 1.5px var(--third-ink);

  @include respond-below(md) {
    -webkit-text-stroke-width: 1px;
  }
}

.site-intro__third-badge {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  width: clamp(8.25rem, 20vw, 14rem);
  height: clamp(8.25rem, 20vw, 14rem);
  margin: auto;
  pointer-events: none;
  will-change: transform, opacity;
}

.site-intro__third-badge-ring {
  position: absolute;
  top: -0.875rem;
  right: -0.875rem;
  bottom: -0.875rem;
  left: -0.875rem;
  border: 1.5px dashed var(--third-ink);
  border-radius: 50%;
  background-color: var(--third-bg);
  animation: intro-badge-spin 18s linear infinite;
}

.site-intro__third-badge-core {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  color: var(--third-ink);
  text-align: center;
}

.site-intro__third-badge-small {
  font-size: 0.5625rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  line-height: 1.2;
  text-transform: uppercase;
}

.site-intro__third-badge-big {
  font-family: var(--font-display);
  font-size: clamp(3rem, 6.4vw, 4.75rem);
  font-weight: 800;
  line-height: 0.85;
  letter-spacing: -0.06em;
}

.site-intro__third-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  padding-top: clamp(0.75rem, 2vh, 1.25rem);
  padding-top: clamp(0.75rem, 2svh, 1.25rem);
  border-top: 1px solid var(--third-line);
}

.site-intro__third-role {
  color: var(--third-muted);
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  line-height: 1.5;
  text-transform: uppercase;

  @include respond(md) {
    max-width: 40ch;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    line-height: 1.4;
  }
}

.site-intro__third-tagline {
  display: none;
  max-width: 32ch;
  color: var(--third-muted);
  font-size: 0.75rem;
  line-height: 1.4;
  text-align: right;

  @include respond(md) {
    display: block;
  }
}

@keyframes intro-marquee {
  from {
    transform: translate3d(0, 0, 0);
  }

  to {
    transform: translate3d(-50%, 0, 0);
  }
}

@keyframes intro-badge-spin {
  to {
    transform: rotate(360deg);
  }
}

.site-intro__veil {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  overflow: hidden;
  color: var(--veil-text);

  // Light theme: ink veil over the ink hero. Dark theme: paper veil over the
  // paper hero. Slightly different surface steps keep the door split readable.
  --veil-bg: #{$ink-surface};
  --veil-text: #{$ink-text};
  --veil-muted: #{$ink-text-muted};
  --veil-border: #{$ink-border};
  --veil-accent: #{$accent-dark};
}

:root[data-theme='dark'] .site-intro__veil {
  --veil-bg: #{$paper-bg-subtle};
  --veil-text: #{$paper-text};
  --veil-muted: #{$paper-text-muted};
  --veil-border: #{$paper-border};
  --veil-accent: #{$accent};
}

.site-intro__veil-half {
  position: absolute;
  left: 0;
  right: 0;
  height: calc(50% + 1px);
  background-color: var(--veil-bg);
  will-change: transform;

  &--top {
    top: 0;
  }

  &--bottom {
    bottom: 0;
  }
}

.site-intro__veil-edge {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background-color: var(--veil-accent);
  will-change: transform;
}

.site-intro__second {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  will-change: transform, opacity;
}

.site-intro__second-frame {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-top: clamp(1.1rem, 3.6vh, 2.25rem);
  padding-bottom: clamp(1rem, 3vh, 2rem);
  padding-top: clamp(1.1rem, 3.6svh, 2.25rem);
  padding-bottom: clamp(1rem, 3svh, 2rem);
  color: var(--veil-text);
}

.site-intro__second-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: clamp(0.75rem, 2vh, 1.25rem);
  padding-bottom: clamp(0.75rem, 2svh, 1.25rem);
  border-bottom: 1px solid var(--veil-border);
}

.site-intro__second-brand {
  color: var(--veil-text);
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1;
}

.site-intro__second-brand-accent {
  color: var(--veil-accent);
}

.site-intro__second-meta {
  color: var(--veil-muted);
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
  white-space: nowrap;

  @include respond(md) {
    font-size: 0.6875rem;
  }
}

.site-intro__second-stage {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(0.85rem, 3vh, 2rem);
  gap: clamp(0.85rem, 3svh, 2rem);
  min-height: 0;
  padding-top: clamp(1rem, 4vh, 2.5rem);
  padding-bottom: clamp(1rem, 4vh, 2.5rem);
  padding-top: clamp(1rem, 4svh, 2.5rem);
  padding-bottom: clamp(1rem, 4svh, 2.5rem);
}

.site-intro__second-rule {
  display: block;
  width: 100%;
  height: 1px;
  background-color: var(--veil-accent);
  will-change: transform;
}

.site-intro__showcase-mask {
  display: block;
  max-width: 100%;
  overflow: hidden;
  overflow: clip;
  padding-top: 0.05em;
  padding-bottom: 0.16em;
  margin-top: -0.05em;
  margin-bottom: -0.16em;
}

.site-intro__showcase {
  display: block;
  color: var(--veil-text);
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 9.2vw, 9.5rem);
  font-weight: 800;
  line-height: 0.88;
  letter-spacing: -0.055em;
  text-align: center;
  white-space: nowrap;
}

.site-intro__showcase-char {
  display: inline-block;
  transform-origin: 50% 100%;
  will-change: transform;

  &--accent {
    color: var(--veil-accent);
  }
}

.site-intro__showcase-space {
  display: inline-block;
  width: 0.28em;
}

.site-intro__second-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 1.5rem;
  padding-top: clamp(0.75rem, 2vh, 1.25rem);
  padding-top: clamp(0.75rem, 2svh, 1.25rem);
  border-top: 1px solid var(--veil-border);
}

.site-intro__second-role {
  color: var(--veil-muted);
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  line-height: 1.5;
  text-transform: uppercase;

  @include respond(md) {
    max-width: 40ch;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    line-height: 1.4;
  }
}

.site-intro__second-tagline {
  display: none;
  max-width: 32ch;
  color: var(--veil-muted);
  font-size: 0.75rem;
  line-height: 1.4;
  text-align: right;

  @include respond(md) {
    display: block;
  }
}

.site-intro__panel {
  position: absolute;
  z-index: 2;
  top: 0;
  bottom: 0;
  width: calc(33.3334% + 2px);
  background-color: var(--color-bg);
  will-change: transform;

  // Thin accent edge riding with the curtain.
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background-color: var(--color-accent);
  }

  &--1 {
    left: 0;
  }

  &--2 {
    left: 33.3333%;
  }

  &--3 {
    left: 66.6666%;
  }
}

.site-intro__content {
  position: relative;
  z-index: 3;
  height: 100%;
  display: flex;
  will-change: transform, opacity;
}

.site-intro__frame {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-top: clamp(1.1rem, 3.6vh, 2.25rem);
  padding-bottom: clamp(1rem, 3vh, 2rem);
  padding-top: clamp(1.1rem, 3.6svh, 2.25rem);
  padding-bottom: clamp(1rem, 3svh, 2rem);
}

.site-intro__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: clamp(0.75rem, 2vh, 1.25rem);
  padding-bottom: clamp(0.75rem, 2svh, 1.25rem);
  border-bottom: 1px solid var(--color-border);
}

.site-intro__brand {
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1;
}

.site-intro__brand-accent {
  color: var(--color-accent);
}

.site-intro__role {
  color: var(--color-text-muted);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-align: right;
  text-transform: uppercase;

  @include respond-below(md) {
    display: none;
  }
}

.site-intro__stage {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 0;
  padding-top: clamp(1rem, 4vh, 2.5rem);
  padding-bottom: clamp(1rem, 4vh, 2.5rem);
  padding-top: clamp(1rem, 4svh, 2.5rem);
  padding-bottom: clamp(1rem, 4svh, 2.5rem);
}

.site-intro__mask {
  display: block;
  overflow: hidden;
  overflow: clip;
  padding-top: 0.04em;
  padding-bottom: 0.16em;
  margin-top: -0.04em;
  margin-bottom: -0.16em;

  &--offset {
    padding-left: clamp(1.25rem, 10vw, 9.5rem);
  }
}

.site-intro__name {
  display: block;
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: clamp(2.9rem, 15vw, 13.5rem);
  font-weight: 800;
  line-height: 0.82;
  letter-spacing: -0.07em;
  transform-origin: 0% 100%;
  will-change: transform;
}

.site-intro__name-target {
  color: var(--color-accent);
}

.site-intro__foot {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 0.75rem 1.25rem;
  padding-top: clamp(0.75rem, 2vh, 1.25rem);
  padding-top: clamp(0.75rem, 2svh, 1.25rem);
  border-top: 1px solid var(--color-border);

  @include respond(md) {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
}

.site-intro__meta {
  color: var(--color-text);
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  line-height: 1.4;
  text-transform: uppercase;
  white-space: nowrap;
}

.site-intro__track {
  position: relative;
  display: block;
  height: 2px;
  overflow: hidden;
  background-color: var(--color-border);
}

.site-intro__bar {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background-color: var(--color-accent);
  transform-origin: left center;
}

.site-intro__tagline {
  display: none;
  max-width: 30ch;
  color: var(--color-text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
  text-align: right;

  @include respond(md) {
    display: block;
  }
}

@include reduced-motion {
  .site-intro {
    display: none;
  }
}
</style>
