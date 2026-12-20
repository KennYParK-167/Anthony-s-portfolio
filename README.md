# Anthony S. — Personal Portfolio

One-page portfolio of **RINDRANIRINA Anthony Stephano** — *Junior Web Developer & UI/UX Designer*, based in Madagascar.

Built with **Vue 3**, **Vite**, **SCSS**, **GSAP + ScrollTrigger + Flip** and **Lenis**, fully bilingual (**French** by default, **English** available), with a light/dark theme that follows the system preference, real project screenshots captured with Playwright, and a working contact form (Formspree).

- Editorial black / warm-cream design: full-bleed alternating near-black and paper sections, oversized tightly-tracked **Inter Tight** display headings, hairline rules, numbered index rows, a purely typographic hero (no image) and crisp, nearly square corners (2–4px — deliberately no pills or bubbly cards)
- Motion with **GSAP + ScrollTrigger + Flip** and **Lenis** smooth scrolling (wheel and touch): an inverted-palette hero whose oversized name zooms into the final « o » of *Stephano* as you scroll (then hands off to your normal theme) — on phones the stage fills the whole screen with the name stacked vertically, a pinned horizontal project rail scrubbed by vertical scroll with pop-up cards, toolbox skill rows whose badges appear scattered and spring into place with a bouncy Flip rearrangement, words that light up as you read the bio, masked word-by-word text reveals (`SplitText.vue`), line draws, clip reveals and staggered badge pops
- Two tones (`data-tone="ink"` for Navbar, Projects, Journey and Footer; theme-aware paper for About, Skills and Contact) guarantee readable contrast in both light and dark themes; one teal accent is reserved for micro-details. The Hero opens on the opposite palette while motion is allowed (ink in light mode, paper in dark mode) and crossfades back to the visitor’s theme during the zoom
- Mobile-first, responsive from 320px up to wide desktops (container max. 1280px)
- Accessible: keyboard navigation, skip link, focus management, AA contrast, full `prefers-reduced-motion` support (every GSAP animation is skipped, smooth scrolling falls back to native and all content stays visible)
- SEO-ready: localized title/description, Open Graph + Twitter card, generated 1200×630 social image, dynamic `<html lang>`
- No tracking, no cookies, no backend. Only two `localStorage` keys remember your choices (`anthony-theme`, `anthony-locale`)

---

## 1. Tech stack

| Layer | Choice |
| --- | --- |
| Framework | [Vue 3.5](https://vuejs.org/) — Composition API, `<script setup>` |
| Build tool | [Vite 8](https://vite.dev/) |
| Styles | SCSS (simplified 7-1 architecture) with CSS custom properties for theming |
| Translations | [vue-i18n 11](https://vue-i18n.intlify.dev/) (FR default, EN) |
| Icons | [Lucide](https://lucide.dev/) (`@lucide/vue`) for UI icons, [Simple Icons](https://simpleicons.org/) for brand marks |
| Motion | [GSAP 3](https://gsap.com/) + **ScrollTrigger** + **Flip** (bundled free plugins) wrapped in `src/motion/`, plus [Lenis](https://lenis.darkroom.engineering/) for fluid wheel and touch scrolling |
| Typography | Inter Tight (display) + Inter (text), self-hosted via `@fontsource-variable/inter-tight` and `@fontsource-variable/inter` (no external font request) |
| Screenshots & OG image | [Playwright](https://playwright.dev/) (Chromium) + [sharp](https://sharp.pixelplumbing.com/) |
| Contact form | [Formspree](https://formspree.io/) via `fetch` (optional, graceful fallback when not configured) |
| Hosting | [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/) with Static Assets (free plan) |

No router is needed: the site is a single page with anchor links (`#home`, `#about`, `#projects`, `#skills`, `#journey`, `#contact`).

---

## 2. Getting started

**Requirements:** Node.js `20.19+` or `22.12+` (required by Vite 8) and npm.

```bash
# 1. Install dependencies
npm install

# 2. (Optional, only needed for `npm run capture` and `npm run generate:og`)
npx playwright install chromium

# 3. Start the development server
npm run dev
```

Vite prints the local URL (usually `http://localhost:5173`). The page hot-reloads when you edit a file.

```bash
# Production build → /dist
npm run build

# Preview the production build locally
npm run preview
```

### Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Build the production site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run capture` | Capture fresh screenshots of the 5 projects → `public/projects/*.webp` |
| `npm run capture -- --only=portfolio,linux-app` | Re-capture only the listed project ids (comma separated) |
| `npm run generate:og` | Regenerate the social preview image → `public/og-image.jpg` (1200×630) |
| `npm run deploy` | Build the site and deploy it to Cloudflare Workers (`vite build` + `wrangler deploy`) |
| `npm run preview:worker` | Build, then serve `dist/` locally through Wrangler in the Workers runtime (`http://localhost:8787`) |

---

## 3. Project structure

```text
.
├── index.html                      # HTML shell: SEO meta, OG/Twitter tags, anti-flash theme/lang script
├── package.json                    # Dependencies and npm scripts
├── vite.config.js                  # Vite config ('@' alias → /src, build target es2020)
├── jsconfig.json                   # Editor path alias support
├── wrangler.jsonc                  # Cloudflare Workers config: static assets from ./dist, SPA routing, Worker name
├── .nvmrc                          # Node 22 for Cloudflare Workers Builds (and local nvm users)
├── .env.example                    # Template for VITE_FORMSPREE_ENDPOINT
├── .gitignore
├── public/                         # Copied as-is to the site root
│   ├── _headers                    # Cloudflare custom headers: security headers + cache rules
│   ├── favicon.svg                 # Editorial "A" monogram — cream on ink with a teal dot
│   ├── robots.txt
│   ├── og-image.jpg                # 1200×630 social preview (generated)
│   └── projects/                   # Real screenshots, 1200×750 WebP, each < 150 KB
│       ├── portfolio.webp
│       ├── roddotxgram.webp
│       ├── remind-task.webp
│       ├── raha-raha.webp
│       └── linux-app.webp
├── scripts/
│   ├── capture.mjs                 # Playwright + sharp screenshot pipeline (npm run capture)
│   └── generate-og.mjs             # Builds public/og-image.jpg (npm run generate:og)
└── src/
    ├── main.js                     # App bootstrap: fonts, global SCSS, i18n, v-reveal directive
    ├── App.vue                     # Shell: skip link, ink Navbar, paper/ink sections, ink Footer
    ├── components/
    │   ├── Navbar.vue              # Ink sticky nav, scroll-spy, GSAP progress line, FR/EN, theme, burger
    │   ├── Hero.vue                # Typographic hero: pinned full-screen zoom into the "o" of Stephano (vertical name on phones), inverted intro palette → normal theme (no image)
    │   ├── About.vue               # Paper spread: oversized heading, word-by-word reading bio, numbered facts
    │   ├── Projects.vue            # Ink horizontal rail: pinned ScrollTrigger scrub (desktop), snap carousel (mobile), static grid (reduced motion)
    │   ├── ProjectCard.vue         # Framed media card (crisp corners) w/ fallback chain, badges, Demo/Code buttons
    │   ├── ProjectFallback.vue     # Elegant placeholder if no screenshot can be loaded
    │   ├── Skills.vue              # Paper toolbox rows with bouncy Flip badge rearrangement + "Other tools" strip
    │   ├── Journey.vue             # Ink rows (studies + self-learning) with drawn arrow + hairline rules
    │   ├── Contact.vue             # Paper channels + validated Formspree form card
    │   ├── Footer.vue              # Ink closing block: giant wordmark, socials, year, back to top
    │   ├── ThemeToggle.vue         # Light/dark switch
    │   ├── LangSwitch.vue          # FR/EN segmented switch
    │   ├── SocialLinks.vue         # GitHub, Instagram, WhatsApp (+ optional email)
    │   ├── BrandIcon.vue           # Renders a Simple Icons brand path
    │   ├── SplitText.vue           # Masked word-by-word GSAP text reveal (section titles)
    │   ├── ArrowMark.vue           # Hand-drawn SVG arrow with ScrollTrigger stroke-draw
    │   └── SectionHeading.vue      # Meta row (eyebrow / 0X — 05) + huge display title + lead
    ├── composables/
    │   ├── useTheme.js             # Theme state, system preference, localStorage, colour transition
    │   └── useLocale.js            # <html lang>, meta tags, canonical URL, ScrollTrigger refresh
    ├── directives/
    │   └── reveal.js               # v-reveal: GSAP ScrollTrigger fade/slide/blur/scale reveal
    ├── motion/
    │   ├── gsap.js                 # Registers ScrollTrigger + Flip once, shared config, reduced-motion helper
    │   ├── smoothScroll.js         # Lenis fluid wheel + touch scrolling wired to GSAP ticker + ScrollTrigger, anchor handling, stop/start
    │   └── useGsap.js              # Scoped gsap.context() lifecycle (auto-revert, optional cleanup, skipped if reduced motion)
    ├── data/
    │   ├── projects.js             # Project list: urls, images, tech badges (legacy wide flag kept)
    │   ├── skills.js               # Skill groups + "other tools" list
    │   └── socials.js              # Contact details and social profiles
    ├── i18n/
    │   ├── index.js                # vue-i18n setup (FR default, EN fallback)
    │   └── locales/
    │       ├── fr.json             # ALL French copy
    │       └── en.json             # ALL English copy
    └── assets/styles/
        ├── main.scss
        ├── abstracts/              # _variables (breakpoints, header height, z-index), _mixins (respond, hover, focus-ring…)
        ├── themes/                 # _tokens (paper/ink tones, light + dark, motion durations), _transitions
        ├── base/                   # _reset, _typography (display scale, split-text masks), _animations
        ├── layout/                 # _container (1280px), _section (fluid vertical rhythm)
        └── components/             # _buttons, _badges, _card, _forms, _icon-button, _section-heading
```

---

## 4. Editing the content

Everything visible on the page is either in the two locale files or in the small `src/data/` files. No component rewrite is needed for normal updates.

### 4.1 Texts and translations

All copy lives in:

- `src/i18n/locales/fr.json` — French (default language)
- `src/i18n/locales/en.json` — English

Each file is a nested JSON object: `hero.*`, `about.*`, `projects.items.<id>.*`, `skills.*`, `journey.*`, `contact.*`, `footer.*`, `meta.*` (SEO), etc. Keep the same keys in both files.

> **Note:** in `vue-i18n` messages, the `@` character starts a "linked message". If you write an email address inside a translated string, escape it as `{'@'}`, e.g. `"you{'@'}example.com"`. The existing placeholders and error messages already do this.

Switching language updates `<html lang>`, `document.title`, the meta description, Open Graph/Twitter tags and the canonical URL automatically (`src/composables/useLocale.js`).

### 4.2 Projects

Projects are listed in **`src/data/projects.js`**. Each entry:

```js
{
  id: 'portfolio',                          // key in locales → projects.items.portfolio.*
  image: '/projects/portfolio.webp',        // file in public/
  demo: 'https://portfolio-anthony-s.netlify.app', // or null → no Demo button
  code: 'https://github.com/KennYParK-167/Portfolio-ANTHONY-S',
  tech: ['HTML', 'CSS', 'JavaScript'],      // editable badges; [] shows "To be completed"
  wide: true,                               // legacy flag kept in data; rail panels are uniform
}
```

The title, description and localized image `alt` are under `projects.items.<id>` in **both** locale files:

```json
"portfolio": {
  "title": "Portfolio (première version)",
  "description": "Mon tout premier portfolio.",
  "alt": "Capture d’écran du site Portfolio, première version"
}
```

**Add a project**

1. Add an entry to `projects` in `src/data/projects.js`.
2. Add the matching `title`, `description`, `alt` keys to `fr.json` and `en.json`.
3. Add the screenshot `public/projects/<id>.webp` (or let `ProjectCard` fall back — see below). To capture it automatically, add the URL to `TARGETS` in `scripts/capture.mjs`.
4. Update the project count text if needed (`projects.count` uses `{count}` automatically).

**Remove or reorder projects** — edit the array order; the numbering (`01`, `02`…), the rail counter and the rail progress follow the array automatically. The `wide` flag on `linux-app` is kept in the data for compatibility but no longer changes the layout (every rail panel has the same width).

**Screenshot fallback chain** (`ProjectCard.vue`): local `/projects/<id>.webp` → live screenshot service (`image.thum.io`, only when the project has a `demo`) → an elegant inline placeholder (`ProjectFallback.vue`) with the project name. A broken image is never shown.

### 4.3 Project screenshots (`npm run capture`)

The five current screenshots in `public/projects/` were captured from the live sites (above the fold, 1440×900 viewport, resized to 1200×750, WebP, < 150 KB each):

| Id | Captured page |
| --- | --- |
| `portfolio` | `https://portfolio-anthony-s.netlify.app` |
| `roddotxgram` | `https://roddotxgram-fs.netlify.app` |
| `remind-task` | `https://remind-task.net-s.workers.dev` |
| `raha-raha` | `https://raha-raha.onrender.com` |
| `linux-app` | `https://github.com/KennYParK-167/Linux_App` (GitHub repository page — there is no live demo) |

**Refresh them** after a project redesign:

```bash
npm run capture                          # all 5 projects
npm run capture -- --only=portfolio      # one project
npm run capture -- --only=remind-task,raha-raha
```

The script:

1. Opens each URL with Playwright (Chromium, 1440×900, reduced motion, `fr-FR` locale) and waits for the page to settle.
2. Takes an above-the-fold screenshot, resizes it to 1200×750 (`fit: cover`, top-aligned) and encodes it to WebP, lowering quality until the file is under 150 KB.
3. Writes `public/projects/<id>.webp` and prints the dimensions, file size and quality used.

Fallbacks if a site is unreachable: live sites are retried through the `image.thum.io` service (still a real capture); `linux-app` falls back to a generated terminal-style placeholder card. If everything fails, the existing file is kept and the script exits with an error — nothing is overwritten with a broken capture.

Requirements: `npx playwright install chromium` must have been run once on the machine. Raha-Raha is hosted on Render's free tier, so the script allows up to 90 seconds for its cold start. If you keep the local screenshot for Linux App, the card shows the current GitHub page; if you prefer the generated placeholder, delete `public/projects/linux-app.webp` — the card will immediately use its built-in placeholder, and the next failed/placeholder capture will recreate a file.

You can also replace a screenshot manually: drop a 1200×750 (16:10) WebP named `<id>.webp` into `public/projects/`. Localized alt texts are in `projects.items.<id>.alt` in the locale files — update them if the screenshot content changes.

### 4.4 Hero & CV

- **Typographic hero:** `Hero.vue` has no image or illustration — the opening is driven entirely by type, hairlines and asymmetric columns (meta row, greeting, oversized two-line name, role, tagline, two CTAs, location + socials and a scroll cue). There is no photo slot or external image dependency.
- **Scroll-driven zoom into the « o »:** the stage (`.hero__pin`, 100svh) is pinned while scrolling through roughly 1.75 viewport heights. The editorial copy fades away and the name scales toward the final « o » of *Stephano* (the letter is split into `.hero__char` spans, the target one tagged `data-hero-o`) until the counter of the « o » fills the screen; `prefers-reduced-motion` or viewports shorter than 480px simply show the static hero.
- **Phones / portrait (below 768px):** the stage owns the full viewport and the name is laid out vertically — *Anthony* stacked above *Stephano* filling the width, with the surname *RINDRANIRINA* running vertically along the left edge (`writing-mode: vertical-rl`) — so the zoom fills the whole screen. Short landscape phones (`max-height: 480px`) get a compact, single-screen layout with no pin.
- **Inverted opening palette:** while motion is allowed, the hero starts on the opposite theme — in light mode an ink surface with off-white type, in dark mode a paper surface with ink type — then crossfades to the visitor’s normal theme during the zoom so the next section (About) takes over seamlessly. Toggling the theme mid-zoom keeps the crossfade in sync.
- **CV / résumé:** no "Download CV" button is displayed because no résumé file exists yet. A commented placeholder in `src/components/Hero.vue` shows the exact steps: save your PDF as `public/cv/anthony-s-cv.pdf`, add `"ctaCv"` to `hero` in both locale files (e.g. `"Télécharger mon CV"` / `"Download my CV"`), and uncomment the `<a class="btn btn--secondary" …>` block (a crisp 2px-corner outlined button that fits the editorial buttons).

### 4.5 Skills & "Other tools"

- Groups and badges live in **`src/data/skills.js`** (no percentages, no progress bars by design). Each group is rendered as an editorial row (`.skill-group`): top hairline, numbered index, framed icon, oversized title, description and larger inline rectangular badges. The “Other tools” strip uses a dashed outline.
- **Bouncy rearrangement:** with motion allowed, each row bounces in (`back.out`), the skill badges start in a shuffled order with a slight tilt/scatter and then rearrange into their natural order via **GSAP Flip** (`elastic.out`, staggered, `fade: false`), settling with slight random tilts/offsets so the row never looks rigidly straight. Badges are informational rather than interactive, so they have no hover/press affordance. DOM order, reading order and reduced-motion/no-JS output stay natural and fully visible.
- To add a badge, add `{ id: 'git', brand: siGit }` (brand icon from `simple-icons`) or `{ id: 'docker', icon: SomeLucideIcon }` (from `@lucide/vue`), then add its label to `skills.items.<id>` in both locale files.
- **Other tools** currently shows a clearly marked "À compléter" / "To be completed" badge. Fill the `otherTools` array near the bottom of `src/data/skills.js`:

  ```js
  export const otherTools = ['Git', 'Docker', 'Linux']
  ```

  Badges render in order and wrap as the list grows.

### 4.6 Journey (timeline)

Items are defined in `src/components/Journey.vue` (`timelineItems`: `degree`, `selfTaught`) with text in `journey.items.<id>.*`. The status badges only say "En cours / Ongoing" and "En continu / Continuous" — no invented dates or diplomas. Add an item by adding an entry to `timelineItems` plus its `status`, `title`, `description` keys in both locale files.

### 4.7 Contact details & social links

Edit **`src/data/socials.js`**: email, phone display, `tel:` link, WhatsApp URL, Instagram and GitHub handles/URLs. It feeds the hero social icons, the footer social icons and the contact channel cards. There is intentionally **no LinkedIn** anywhere.

The neutral availability message ("Ouvert aux échanges et aux collaborations futures" / "Open to conversations and future collaborations") is `contact.availability` in the locale files — it is deliberately not an "available for hire" badge.

### 4.8 Colours, spacing, theme

- Design tokens are CSS custom properties in **`src/assets/styles/themes/_tokens.scss`**. Two palettes are mixed onto selectors:
  - **paper** (default sections: About, Skills, Contact and the page background) — warm cream `#f2efe7` with near-black ink `#0b0b0a` text in light mode, warm charcoal `#121211` with off-white text in dark mode.
  - **ink** (`[data-tone='ink']`: Navbar, Projects, Journey, Footer) — always near-black `#0b0b0a` with warm off-white `#f4f1e8` text, in both themes.
  - **hero intro** — the Hero is not tied to a fixed tone: with motion on it starts on the opposite palette through `.hero.is-intro` (ink palette in light mode, paper palette in dark mode), then GSAP crossfades `--color-bg` and `--color-text` inline back to the root tokens of the active theme (paper in light mode, charcoal in dark mode). Under reduced motion, on short viewports (`max-height: 480px`) or without JS, the Hero simply uses the normal theme tokens.
- Corners are deliberately architectural: SCSS radii in `abstracts/_variables.scss` are tiny (`2px`–`8px`, `$radius-pill: 2px`) and shared primitives (buttons, badges, inputs, icon buttons, cards, icon tiles) use hairline corners — no pill buttons, no circular icon bubbles, no 28–36px cards.
- Accent teal is intentionally rare: `#0f766e` (light) / `#5eead4` (dark) for small dots, the greeting, icons, focus rings and hover highlights. Buttons are monochrome (`--color-text` on `--color-bg`).
- Breakpoints and SCSS helpers (mixins) are in `abstracts/_variables.scss` and `abstracts/_mixins.scss`. Display type uses **Inter Tight Variable** (`--font-display`), body copy uses **Inter Variable** (`--font-sans`); section titles use `clamp(2.4rem, … 7.5rem)` with tight tracking, and the container max-width is 1280px (`$container-max`).
- Theme behaviour: saved choice in `localStorage` (`anthony-theme`) wins; otherwise the OS `prefers-color-scheme` is used and followed live. An inline script in `index.html` applies the theme before first paint to avoid flashing. If you rename the storage keys, update `index.html`, `useTheme.js` and `useLocale.js` together.
- Theme changes animate colour transitions (~360ms) unless the visitor prefers reduced motion. `--header-height` is 64px on mobile and 72px from 1024px; anchor scrolling uses `scroll-padding-top: calc(var(--header-height) + 16px)`.

---

## 5. Design system & animations (GSAP + ScrollTrigger)

The design takes cues from editorial portfolio showcases: alternating full-bleed ink and paper sections, giant display headings, tiny meta rows with index counters (`01 / 05`) and hairline rules, hand-drawn arrow marks, rectangular badges, nearly square corners (`2–4px`) and one distinctive move per section rather than the same fade-up everywhere.

### 5.1 How the motion layer is organised

| File | Role |
| --- | --- |
| `src/motion/gsap.js` | Imports `gsap`, `ScrollTrigger` and `Flip` from `gsap`, registers the plugins once, sets `ScrollTrigger.config({ ignoreMobileResize: true })`, refreshes after webfonts/`load`, and exports `gsap`, `ScrollTrigger`, `Flip` and `prefersReducedMotion()`. **Always import from here**, never directly from `gsap`. |
| `src/motion/smoothScroll.js` | Initialised once from `App.vue` (`initSmoothScroll()`, cleaned up on unmount) when reduced motion is not requested. Creates `new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: true, syncTouchLerp: 0.1, touchInertiaExponent: 1.6, touchMultiplier: 1.05, autoRaf: false })`, drives `lenis.raf()` from `gsap.ticker` (with `lagSmoothing(0)`) and calls `ScrollTrigger.update` on every Lenis scroll. A delegated click handler intercepts same-page `#hash` links (`lenis.scrollTo(target)`, which respects CSS `scroll-padding-top`, then updates the URL hash through `history.pushState`; the skip link also moves focus to `#main-content`). Native scrolls coming from outside Lenis (e.g. `window.scrollTo`) cancel the in-flight Lenis animation and are adopted. Exports `scrollToSection()`, `stopSmoothScroll()` / `startSmoothScroll()` (used by the mobile menu scroll lock). On touch devices vertical swipes are smoothed by Lenis; the mobile Projects carousel keeps native horizontal swipes thanks to `data-lenis-prevent-touch` (and hands vertical swipes back to Lenis on the first vertical move), and the open mobile menu also opts out with `data-lenis-prevent-touch`. Under reduced motion nothing is created and anchors use the browser’s instant jump. |
| `src/motion/useGsap.js` | `useGsap(scopeRef, setup)` runs `setup({ gsap, ScrollTrigger, root })` inside `gsap.context()` in `onMounted`, and reverts the context in `onBeforeUnmount` (killing tweens and ScrollTriggers). The setup may return a cleanup function (used by `Hero.vue` and `Projects.vue` to revert their `gsap.matchMedia()` breakpoints). When `prefersReducedMotion()` is true the setup is skipped entirely. |
| `src/components/SplitText.vue` | Splits a string into words wrapped in overflow-hidden masks and animates the inner spans (`yPercent: 118 → 0`, slight rotation, `expo.out`, configurable `stagger`, `delay`, `duration`). `mode="mount"` plays on load and the default `mode="scroll"` uses a `ScrollTrigger` (`top 88%`, `once: true`). Re-splits and replays when the translation changes. Under reduced motion (or with JS disabled) the plain text renders immediately. |
| `src/components/ArrowMark.vue` | Inline hand-drawn SVG arrow; its stroke is drawn with `stroke-dashoffset` via `useGsap` when scrolled into view. Decorative (`aria-hidden`). |
| `src/directives/reveal.js` | `v-reveal` global directive. Adds `.reveal`, then runs `gsap.fromTo` (`y: 44`, `opacity: 0`, `scale: 0.985`, `blur(5px)` → settled) with a `ScrollTrigger` (`top 90%`, `once: true`). Options: `v-reveal="{ delay: 120, y: 40, scale: 0.96, blur: 4, duration: 0.9 }"` (`delay` in ms). If already above the fold on mount it still animates in; content is never hidden by CSS, only by GSAP once JS runs. Under reduced motion it just adds `.is-visible`. Cleanup runs on unmount. |

Do **not** pin section roots with `ScrollTrigger` — anchor navigation and scroll-spy rely on the natural document flow. Pinned elements are the inner `.hero__pin` wrapper inside `#home` (motion on, viewport height ≥ 480px) and the inner `.projects__pin` wrapper inside `#projects` (desktop, motion on); the section roots keep their natural anchors and the navbar scroll-spy stays accurate. Pinning is set up inside `gsap.matchMedia()` and is never active under reduced motion.

### 5.2 What animates where

- **Hero (`Hero.vue`)** — a mount timeline with distinct moves per element: topbar and greeting rise, the surname expands its letter-spacing (`0.5em → 0.24em`), the letters of the oversized name rise one by one out of a mask (`yPercent: 112 → 0`, slight rotation), the role rises, the tagline slides in from the right, the two CTAs pop in with `back.out(1.8)`, and the meta row and scroll cue settle last. The name stays readable as natural text (`Anthony Stephano`, wrapped in `.hero__char` spans; the last « o » is tagged `data-hero-o`).
  - **Pinned zoom into the « o »** (`min-height: 480px`, motion on): `.hero__pin` (100svh, sitting behind the sticky header) is pinned for `1.75 × innerHeight` with `scrub: 0.9`, `anticipatePin: 1`, `invalidateOnRefresh: true`. The editorial copy (topbar, greeting, surname, lower block, meta row) fades and lifts away first while the name scales in 2D (`force3D: false`, so the glyph is re-rasterised crisply at every scale) around the ink centre of the final « o » and translates it to the viewport centre. The final scale is computed from the measured glyph counter so the inner hole of the « o » covers the whole viewport with a small margin. Once the copy is faded, a `.is-zooming` class removes pointer events from the header/lower/meta blocks so invisible CTAs cannot intercept taps aimed at the zooming letter. On phones the stage fills the viewport and the heading stacks *Anthony* over *Stephano* with the surname turned vertically along the left edge. The letter split leaves the heading’s text intact for screen readers.
  - **Palette crossfade:** the inverted intro palette (`.hero.is-intro`: ink surface/off-white type in light mode, paper surface/ink type in dark mode) crossfades through inline `--color-bg` / `--color-text` to the normal theme of the page during the second half of the pin. The palette is driven by the raw scroll progress (not the scrubbed tween) so it is exact at the bounds, and a `MutationObserver` on `<html data-theme>` keeps it in sync if the visitor toggles the theme mid-zoom. When the pin releases, the hero background already equals the About section background, so About slides in with no visible seam.
  - **Short viewports / reduced motion:** below 480px height or with reduced motion, no pin or zoom is created and the hero uses the normal theme. Very short landscape phones (`max-height: 480px` + landscape) switch to a compact single-screen layout where the intro text and CTAs share a row. The scroll arrow keeps a subtle CSS bob (`motion-safe` only).
- **Navbar (`Navbar.vue`)** — a 2px teal scroll-progress line at the bottom of the sticky header is scaled `0 → 1` with `scrub: true` across the whole document.
- **Section headings (`SectionHeading.vue`)** — eyebrow/index meta row + `SplitText` title reveal on scroll; the lead paragraph uses `v-reveal` with a short delay (the only remaining `v-reveal` on the page).
- **About (`About.vue`)** — the bio is split into word spans (its `textContent` stays the exact approved sentence) that light up from `opacity: 0.16 → 1` in a scrubbed, staggered reading reveal (`start: 'top 84%'`, `end: 'bottom 58%'`). The “En bref” title drops in and the fact rows slide in from the right one by one.
- **Skills (`Skills.vue`)** — each editorial row (`.skill-group`) reveals with a bounce: the row rises with `back.out(1.35)`, the index slides in, the icon snaps in with a `-90°` rotation pop, the title lifts out of a clip mask (`inset(0 0 100% 0)` → `0`), the description slides from the left. The inline skill badges (`.skill-badge`, larger labels) are first placed in a shuffled visual order (`order`, DOM untouched) with a slight alternating tilt/offset; when they enter the viewport they fade in and **Flip** rearranges them into their natural order with an `elastic.out(1, 0.6)` overshoot (`stagger: 0.07`, `fade: false` so the badge fade stays independent), each badge keeping a small random tilt/offset (`±1.4°–4.2°`, `±2.5px`). Badges are static labels with no hover/press state. The dashed “Other tools” strip slides its heading in and pops its placeholder badge.
- **Projects (`Projects.vue` + `ProjectCard.vue`)** — the signature scroll piece:
  - **Desktop (`≥ 1024px`, motion on):** a `gsap.matchMedia()` block adds `.is-pinned`, pins `.projects__pin` (100svh) and translates `.projects__track` by `x: -distance` (`distance = track.scrollWidth − viewport.clientWidth`) with `scrub: 0.8`, `end: '+=' + distance()`, `invalidateOnRefresh: true`. Each card pops up as it travels into the viewport through `containerAnimation` triggers (`scale: 0.84 → 1`, `y: 42 → 0`, `rotate: ±2° → 0`, `opacity: 0.2 → 1`, `scrub: 0.6`, `start: 'left 98%'`, `end: 'left 62%'`), while its screenshot frame settles from `scale: 1.14 → 1`. The progress line and `01 / 05` counter follow `self.progress`.
  - **Mobile / tablet (`< 1024px`, motion on):** `.is-carousel` turns the same rail into a native horizontal scroll-snap carousel (`overflow-x: auto`, keyboard-focusable region, previous/next buttons that scroll by one panel) and the cards pop in once when the rail reaches the viewport. The viewport carries `data-lenis-prevent-touch` so horizontal swipes stay native; on the first vertical move the attribute is removed so Lenis takes over the page scroll (and restores after the gesture), so touching a card never dead-zones vertical scrolling.
  - **Reduced motion / fallback:** no class is added, so the rail is a plain responsive grid (1 column, 2 from 768px) with every card fully visible and no horizontal scrolling or nav controls.
  - Hovering a card still scales the screenshot slightly inside its 2px-cornered hairline frame.
- **Journey (`Journey.vue`)** — each row’s hairline rule draws from left to right (`scaleX: 0 → 1`), the meta row rises, the title lifts out of a clip mask, the description slides in from alternating sides and the arrow pops in; `ArrowMark` draws itself above the list.
- **Contact (`Contact.vue`)** — the callout clips open from the left, the channel rows slide in from alternating sides, and the form card pops up with a slightly springy scale (`back.out(1.5)`).
- **Footer (`Footer.vue`)** — the giant wordmark rises with a slight skew, the tagline slides from the right, the social icons and back-to-top button pop, and the legal row rises.
- **Locale switch (`useLocale.js`)** — calls `ScrollTrigger.refresh()` after the DOM updates so trigger positions follow the new text lengths. `SplitText` re-splits its words automatically.

### 5.3 Tuning or adding animations

- Prefer `useGsap(rootRef, ({ gsap, ScrollTrigger, root }) => { … })` in components; select elements inside `root`, and let the context handle cleanup (return a function when using `gsap.matchMedia()`).
- Remember ScrollTrigger calls `window.scrollTo(0, 0)` while refreshing — **avoid calling `ScrollTrigger.refresh()` while the visitor may be scrolling** (e.g. from lazy-image `load` handlers): it cancels native smooth scrolling. Layout here is fixed by aspect-ratio boxes, so no image-load refresh is needed.
- Keep `once: true` for entrances so content does not disappear again when scrolling back up. Scrubbed/reversible effects are the hero zoom + palette crossfade, the project rail (+ card pop-ups and screenshot settle), the bio word reveal and the nav progress line.
- **Fluid scroll (Lenis):** wheel scrolling (`lerp: 0.09`) and touch scrolling (`syncTouch: true`, 1:1 tracking while dragging + smooth inertia on release) are driven by GSAP’s ticker so ScrollTrigger scrubs stay perfectly in step on desktop and mobile. Same-page anchors go through Lenis; `scroll-padding-top` is respected automatically. While the mobile menu locks the page, Lenis is stopped (`stopSmoothScroll`) and restarted on close. If something scrolls the window outside Lenis (e.g. a programmatic `window.scrollTo`), the in-flight Lenis animation is cancelled and Lenis adopts the real position.
- Reuse `SplitText` for new display headings: `<SplitText :text="myTitle" tag="span" :stagger="0.055" />`. Each word gets its own overflow-clipped mask; the mask has a little breathing room so descenders (g, p, y, accented letters) are not cut off.
- **Reduced motion:** `prefers-reduced-motion: reduce` disables GSAP setup (so `gsap.matchMedia()` never pins the hero, zooms into the « o » or converts the rail, and Flip never rearranges the skill badges), Lenis smooth scrolling is not initialised, `v-reveal` tweens, CSS transitions/animations and the icon bob in the hero (`@include motion-safe`) are skipped, `scroll-behavior: auto` applies, and every element is fully visible (no transforms, no inline opacity, no hidden masks). The hero stays in the normal theme, the projects stay in a static grid, the skill badges keep their natural DOM order, and the mobile menu falls back to instant scrolling.
- Interactive controls keep enlarged hit areas (`.btn::after { inset: -4px }`, 44px icon buttons and 44px carousel arrows) even though many controls are visually 36–44px tall.

---

## 6. Contact form (Formspree)

The form in `src/components/Contact.vue` validates fields client-side (name ≥ 2 characters, valid email, message ≥ 10 characters), shows localized inline errors with `aria-invalid` / `aria-describedby`, includes a honeypot field, and displays success/error states.

**Without configuration**, submitting a valid form shows a clear "form not connected" notice with a direct `mailto:` link, and keeps the visitor's text in the fields — nothing is silently lost or faked. This is the state you get out of the box.

### Connect a Formspree endpoint (free)

1. Create a free account at [formspree.io](https://formspree.io/) and create a new form (the recipient is `anthonylockj@gmail.com`).
2. Copy the endpoint Formspree gives you, e.g. `https://formspree.io/f/xxxxxxxx`.
3. For local development:

   ```bash
   cp .env.example .env
   # then edit .env:
   # VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/xxxxxxxx
   ```

   Restart `npm run dev` after changing `.env`.
4. For Cloudflare Workers Builds: open **Workers & Pages → your Worker → Settings → Build → Build variables and secrets**, add `VITE_FORMSPREE_ENDPOINT` with your endpoint as value, save, then trigger a new deployment (or push a commit). Vite inlines environment variables at build time, so a rebuild is required.

Optional hardening on Formspree: restrict allowed domains to your `workers.dev` subdomain or custom domain in the form settings, and enable spam filtering. The form posts JSON `{ name, email, message }` with `Accept: application/json` and expects a 2xx response.

Formspree is an external service; you can swap the submit handler in `Contact.vue` for EmailJS or any endpoint that accepts JSON, or remove the form card entirely and keep the direct contact channels.

---

## 7. Social preview image (Open Graph)

`public/og-image.jpg` (1200×630) is generated from an HTML card that follows the site's editorial hero: ink background, meta row with teal dot and year, oversized Inter Tight **Anthony Stephano** wordmark with a teal full stop, role/tagline and contact line separated by hairlines:

```bash
npm run generate:og
```

If your title, tagline or contact details change, edit the text at the top of `scripts/generate-og.mjs` and run the command again. `index.html` references `/og-image.jpg` in `og:image` and `twitter:image`.

---

## 8. Before going live — SEO checklist

- [x] **Production domain set** — the static canonical, `og:url`, `og:image` and `twitter:image` in `index.html` point to `https://anthony-s-portfolio.net-s.workers.dev`. Runtime JavaScript also keeps `og:url`, `og:image` and the canonical URL in sync with the browser origin (previews / future custom domain). If you move to a custom domain, update the four static tags in `index.html` and redeploy.
- [ ] Set `VITE_FORMSPREE_ENDPOINT` in Cloudflare Workers Builds and redeploy (section 6).
- [ ] Optionally add a `Sitemap:` line to `public/robots.txt` once you have a sitemap; for a single-page site this is optional.
- [ ] Verify the sharing preview with a social-card debugger (e.g. OpenGraph.xyz, opengraphcheck.com); social platforms cache old previews, so allow a refresh.
- [ ] Review the titles/descriptions in `meta.*` of both locale files. The static HTML defaults are French; English visitors get English meta at runtime.
- [ ] Fill in "Other tools" (`src/data/skills.js`) when you are ready, and update the tech badges in `src/data/projects.js` if a project stack changes.

---

## 9. Deploying for free on Cloudflare Workers

This is a **static-assets-only Worker**: there is no server code. Vite builds the site into `dist/`, and `wrangler deploy` uploads that folder as Worker static assets. Cloudflare serves the files from its edge network and handles HTTPS, caching and the `workers.dev` subdomain for free.

The repository already contains everything Wrangler needs:

- **`wrangler.jsonc`** — Worker name `anthony-s-portfolio`, `compatibility_date`, `assets.directory = "./dist"` and `not_found_handling = "single-page-application"` (unknown paths return `index.html` with a 200, like an SPA rewrite).
- **`public/_headers`** (copied to `dist/_headers` at build time) — parsed by Cloudflare, never served as a file:
  - security headers on every response (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)
  - `Cache-Control: public, max-age=31536000, immutable` for hashed files in `/assets/*`
  - `Cache-Control: public, max-age=86400, must-revalidate` for `/projects/*`
  - HTML keeps the Workers default `Cache-Control: public, max-age=0, must-revalidate` + `ETag`, so new deploys are picked up immediately
- **`.nvmrc`** — pins Node 22 for Workers Builds (Vite 8 requires Node 20.19+ / 22.12+).
- **`wrangler`** as a devDependency, so Workers Builds uses the project's Wrangler version.

### Option A — Git + Workers Builds (recommended)

1. Push this folder to a GitHub (or GitLab) repository. `.gitignore` already excludes `node_modules/`, `dist/`, `.env` and local `.wrangler/` state.
2. In the [Cloudflare dashboard](https://dash.cloudflare.com/), go to **Workers & Pages → Create → Workers → Connect/Import a repository** (Workers Builds) and pick your repository and production branch (usually `main`).
3. In the build configuration, use:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy` (the default — it uses the Wrangler version from `package.json`)
   - **Root directory:** leave empty if the portfolio is at the repository root, otherwise point to the subfolder.
   - Do **not** set the deploy command to `npm run deploy` in Workers Builds: that script also runs `npm run build`, so the project would be built twice.
4. Under **Settings → Build → Build variables and secrets**, add `VITE_FORMSPREE_ENDPOINT` with your Formspree endpoint (it is a build-time variable only; Vite inlines it during `npm run build`). You can add it now or after the first deploy — just rebuild afterwards.
5. Save and deploy. The site is served at `https://anthony-s-portfolio.net-s.workers.dev` (the `net-s` subdomain is the one from the Cloudflare account; it can be changed under **Settings → Domains & Routes**), and any new deploy will replace it automatically.
6. Every push to the production branch triggers a new build and deploy automatically. You can optionally enable preview builds for other branches in the build settings.

### Option B — Wrangler CLI (deploy from your machine)

```bash
npx wrangler login        # once — opens the browser to authorise Wrangler
npm run deploy            # npm run build && wrangler deploy
```

That's it: the CLI builds locally with your `.env` (so the Formspree endpoint is included without extra configuration) and uploads `dist/` to Cloudflare.

```bash
npm run preview:worker    # build + serve dist/ through wrangler dev (http://localhost:8787)
```

`preview:worker` runs the site in the local Workers runtime, including the SPA fallback and the `_headers` rules, which is the closest you can get to production before deploying.

For CI or non-interactive shells (outside Workers Builds), authenticate with environment variables instead of `wrangler login`:

```bash
export CLOUDFLARE_API_TOKEN="<token with Workers Scripts: Edit>"
export CLOUDFLARE_ACCOUNT_ID="<your account id>"
npm run deploy
```

To use a different Worker name, edit `name` in `wrangler.jsonc` (lowercase letters, digits and hyphens). It determines the `*.workers.dev` hostname.

### After the first deploy

1. The site is live at `https://anthony-s-portfolio.net-s.workers.dev` (already used for the static canonical and OG/Twitter URLs in `index.html`). If you attach a custom domain, update those static tags (section 8), push or run `npm run deploy` again so crawlers see the new domain, then re-scrape the URL with a social-card debugger.
2. Open the site in both languages and both themes, and send a test message from the contact form.
3. Optional: add a custom domain via **Workers & Pages → your Worker → Settings → Domains & Routes → Add → Custom domain** (the DNS record and TLS certificate are handled automatically when the domain is on Cloudflare).

---

## 10. Accessibility, performance & quality notes

- **Semantics:** one `<h1>`, landmark elements (`header`, `nav`, `main`, `footer`), labelled sections, lists for lists of items, skip link to `#main-content`.
- **Keyboard:** visible focus rings on all interactive elements; the mobile menu traps initial focus on its first link, closes with `Escape` (restoring focus to the burger), and unlocks scrolling; form errors move focus to the first invalid field; success/reset states move focus to the new panel/field; the status region is announced (`role="status"` + `aria-live`).
- **Reduced motion:** `scroll-behavior: auto`, Lenis is not initialised, every GSAP setup (`useGsap`, `SplitText`, `ArrowMark`, hero timeline + zoom, pinned project rail, nav progress) is skipped, `v-reveal` simply marks content visible, the hero uses the normal theme, the projects fall back to a static responsive grid (no pinning, no horizontal scroll, all cards fully visible), CSS animations/transitions are disabled, and the theme cross-fade is skipped. All content is present and readable with zero motion.
- **Contrast:** text/background pairs across both themes and both tones (paper, ink, hero intro palettes) were measured and meet at least 4.5:1 (AA for normal text), including muted text, badges, primary buttons, project labels and form fields. Ink sections are always near-black with warm off-white text in both themes; the hero intro palette follows the opposite theme so contrast holds there too.
- **Images:** every project screenshot has descriptive, localized `alt` text, explicit `width`/`height` (1200×750), `loading="lazy"` and `decoding="async"`; decorative icons and dots are `aria-hidden`. The hero uses no image at all.
- **Responsive:** tested at 320, 375, 390, 414, 768, 1024 and 1440px (plus short landscape phones) with no horizontal overflow; the navbar collapses to the burger below 1024px (compact controls at 320px); on phones the hero fills 100svh with the name stacked vertically and its surname running along the left edge, while short landscape phones get a compact no-pin layout; the Skills rows stack in one column on phones and two columns from 768px; Projects is a pinned horizontal rail from 1024px (motion on), a swipeable scroll-snap carousel with previous/next buttons below 1024px, and a static 1 → 2 column grid under reduced motion.
- **Motion:** GSAP + ScrollTrigger + Flip choreography per section (see section 5). Content is never hidden by CSS — elements are only animated once JS runs, entrances run `once: true`, scrubbed effects are limited to a few deliberate ones, and the page stays fully readable under reduced motion (static project grid, skill badges in natural order, no pinning, instant anchors).
- **Performance:** no external font requests, no UI framework; production bundles are roughly **136 KB gzip JS** and **11 KB gzip CSS**, plus two self-hosted variable fonts (Inter Tight + Inter, latin subsets ≈ 93 KB) and Lenis; project images are 8–54 KB WebP. GSAP, ScrollTrigger, Flip and Lenis are tree-shaken into the single app bundle (no extra network request).
- **Expected automated check result:** 52/52 Playwright checks passing on the production build (layout overflow at 5 breakpoints, content integrity, i18n meta, theme + locale persistence, form validation/states, fallback chain, keyboard/mobile menu, reduced motion, contrast, lazy 1200px screenshots), with no console errors. These checks were run locally during development; no test suite is bundled in this repo.
- **Note on smooth scrolling:** ScrollTrigger refresh calls `window.scrollTo(0, 0)` internally, so the app avoids refreshing triggers during user scrolling (see section 5.3); the mobile menu closes and unlocks Lenis before driving the anchor scroll itself so navigation is never cancelled mid-flight. Lenis pauses while the mobile menu is open and yields to any external programmatic scroll.
- **Workers behaviour verified locally:** HTML revalidates on every visit, `/assets/*` is served with the immutable cache header, `/projects/*` uses the one-day cache header, security headers are present on all responses, `_headers` is not publicly served, and unknown paths fall back to `index.html`.

---

## 11. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Found another Vite dev process for this project` | Vite 8 locks the project to one dev server. Stop the other server, or run `npm run dev -- --port 5174 --bypass-lock`. |
| `Executable doesn't exist … chromium` when capturing | Run `npx playwright install chromium` once. |
| A screenshot capture failed | The site was unreachable. The previous image is kept; rerun `npm run capture -- --only=<id>` later. Raha-Raha can take a long time to wake up on Render's free tier (the script waits up to 90 s). |
| Contact form says it is "not configured" | `.env` is missing `VITE_FORMSPREE_ENDPOINT` (local build), the dev server was not restarted after editing `.env`, or the variable was not added under Cloudflare **Settings → Build → Build variables and secrets** and the Worker was not rebuilt after adding it. |
| `wrangler deploy` fails with an authentication / account error | Run `npx wrangler login` once, or provide `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in non-interactive environments. |
| Workers Builds fails or installs the wrong Node version | `.nvmrc` pins Node 22. Check the build logs; `NODE_VERSION` can also be set under **Settings → Build → Build variables and secrets**. |
| Security/cache headers missing after deploy | Make sure `public/_headers` (no extension, exact name) is copied to `dist/_headers` by the build and that you deployed with `wrangler deploy` from the project root. Headers are not applied to responses generated by custom Worker code, only to static assets. |
| A custom path returns the home page instead of a 404 | Expected: `not_found_handling` is set to `"single-page-application"` in `wrangler.jsonc`. Change it to `"none"` if you prefer real 404s for unknown paths. |
| Wrangler warns that `cf` is the recommended CLI | Informational only; Wrangler remains supported and is what `npm run deploy` and Workers Builds use here. No action needed. |
| Old social preview after deploying | Update the static canonical/OG/Twitter URLs in `index.html` (section 8) if the domain changed, then re-scrape the URL with the platform's debugger. |
| `npm run capture` reports a file over 150 KB | Lower the starting quality in `scripts/capture.mjs` (`encodeWebp`) or simplify the captured page; the loop normally drops quality until the file fits. |
| Capture/OG scripts need the browser | Both `scripts/capture.mjs` and `scripts/generate-og.mjs` use the Playwright Chromium installed by `npx playwright install chromium`. |

---

## 12. Credits & license

- Design & content: **RINDRANIRINA Anthony Stephano** — content and images belong to their author; project trademarks and screenshots belong to their respective owners.
- Icons: [Lucide](https://lucide.dev/) (ISC license) and [Simple Icons](https://simpleicons.org/) (CC0).
- Fonts: [Inter Tight](https://fonts.google.com/specimen/Inter+Tight) and [Inter](https://rsms.me/inter/) (SIL Open Font License).
- Animation: [GSAP](https://gsap.com/) + ScrollTrigger (bundled under GSAP's standard license, free for this use) and [Lenis](https://lenis.darkroom.engineering/) (MIT) for smooth scrolling. `SplitText.vue` is a small custom Vue component (it does not use GSAP's Club SplitText plugin).
- Screenshot fallback service: [thum.io](https://image.thum.io/) (only contacted in the browser if a local screenshot fails to load and the project has a demo URL).
