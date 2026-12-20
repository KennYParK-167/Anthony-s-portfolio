# Anthony S. — Personal Portfolio

One-page portfolio of **RINDRANIRINA Anthony Stephano** — *Junior Web Developer & UI/UX Designer*, based in Madagascar.

Built with **Vue 3**, **Vite** and **SCSS**, fully bilingual (**French** by default, **English** available), with a light/dark theme that follows the system preference, real project screenshots captured with Playwright, and a working contact form (Formspree).

- Minimal, airy layout with a single teal accent colour
- Mobile-first, responsive from 320px up to wide desktops (container max. 1200px)
- Accessible: keyboard navigation, skip link, focus management, AA contrast, `prefers-reduced-motion` support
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
| Typography | Inter variable, self-hosted via `@fontsource-variable/inter` (no external font request) |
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
│   ├── favicon.svg                 # "A" monogram in the accent colour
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
    ├── main.js                     # App bootstrap: font, global SCSS, i18n, v-reveal directive
    ├── App.vue                     # Shell: skip link, Navbar, sections, Footer
    ├── components/
    │   ├── Navbar.vue              # Sticky nav, scroll-spy, FR/EN, theme toggle, mobile burger
    │   ├── Hero.vue                # Name, role, tagline, CTAs, socials (CV + photo placeholders)
    │   ├── HeroIllustration.vue    # Original SVG hero visual (code + design motif)
    │   ├── About.vue               # Bio + 3 key facts
    │   ├── Projects.vue            # Project grid (2 columns from 768px, last card full-width)
    │   ├── ProjectCard.vue         # Screenshot w/ fallback chain, badges, Demo/Code buttons
    │   ├── ProjectFallback.vue     # Elegant placeholder if no screenshot can be loaded
    │   ├── Skills.vue              # Badge groups + extensible "Other tools" strip
    │   ├── Journey.vue             # Short vertical timeline
    │   ├── Contact.vue             # Contact channels + validated Formspree form
    │   ├── Footer.vue              # Socials, dynamic copyright year, back to top
    │   ├── ThemeToggle.vue         # Light/dark switch
    │   ├── LangSwitch.vue          # FR/EN switch
    │   ├── SocialLinks.vue         # GitHub, Instagram, WhatsApp (+ optional email)
    │   ├── BrandIcon.vue           # Renders a Simple Icons brand path
    │   └── SectionHeading.vue      # Numbered eyebrow + title + optional lead paragraph
    ├── composables/
    │   ├── useTheme.js             # Theme state, system preference, localStorage, colour transition
    │   └── useLocale.js            # <html lang>, title/description, OG/Twitter meta, canonical URL
    ├── directives/
    │   └── reveal.js               # v-reveal: subtle fade-up on scroll (IntersectionObserver)
    ├── data/
    │   ├── projects.js             # Project list: urls, images, tech badges, wide flag
    │   ├── skills.js               # Skill groups + "other tools" list
    │   └── socials.js              # Contact details and social profiles
    ├── i18n/
    │   ├── index.js                # vue-i18n setup (FR default, EN fallback)
    │   └── locales/
    │       ├── fr.json             # ALL French copy
    │       └── en.json             # ALL English copy
    └── assets/styles/
        ├── main.scss
        ├── abstracts/              # _variables (breakpoints, z-index), _mixins (respond, hover, focus-ring…)
        ├── themes/                 # _tokens (CSS custom properties, light + dark), _transitions
        ├── base/                   # _reset, _typography, _animations
        ├── layout/                 # _container, _section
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
  wide: true,                               // optional: last card spans the full row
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

**Remove or reorder projects** — edit the array order; the numbering (`01`, `02`…) follows the array automatically. The last card currently uses `wide: true` to span both columns on tablet/desktop; move that flag if you want another card to be full-width.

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

### 4.4 Hero illustration, photo & CV

- **Visual:** `src/components/HeroIllustration.vue` is an original inline SVG (code window + design card, accent monogram) with subtle floating/blinking animations that are disabled under `prefers-reduced-motion`. It has no external image dependency.
- **Swapping in a photo:** open `src/components/Hero.vue`; the block above `<HeroIllustration />` explains exactly what to do: put your image in `public/images/anthony.webp`, replace the `<HeroIllustration … />` tag with the commented `<img>` snippet, add a `hero.photoAlt` key to both locale files, and add the provided `.hero__photo` CSS rule.
- **CV / résumé:** no "Download CV" button is displayed because no résumé file exists yet. A commented placeholder in `src/components/Hero.vue` shows the exact steps: save your PDF as `public/cv/anthony-s-cv.pdf`, add `"ctaCv"` to `hero` in both locale files (e.g. `"Télécharger mon CV"` / `"Download my CV"`), and uncomment the `<a class="btn btn--ghost" …>` block.

### 4.5 Skills & "Other tools"

- Groups and badges live in **`src/data/skills.js`** (no percentages, no progress bars by design).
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

- Design tokens are CSS custom properties in **`src/assets/styles/themes/_tokens.scss`** (`:root` for light, `[data-theme='dark']` for dark).
- Accent teal: `#0f766e` (light, hover `#0b5f59`) and `#5eead4` (dark, hover `#8ff2e2`, text contrast `#04211f`).
- Breakpoints and SCSS helpers (mixins) are in `abstracts/_variables.scss` and `abstracts/_mixins.scss`. Spacing uses multiples of 8px; buttons have an 8px radius; the container max-width is 1200px.
- Theme behaviour: saved choice in `localStorage` (`anthony-theme`) wins; otherwise the OS `prefers-color-scheme` is used and followed live. An inline script in `index.html` applies the theme before first paint to avoid flashing. If you rename the storage keys, update `index.html`, `useTheme.js` and `useLocale.js` together.
- Theme changes animate colour transitions for ~360ms unless the visitor prefers reduced motion.

---

## 5. Contact form (Formspree)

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

## 6. Social preview image (Open Graph)

`public/og-image.jpg` (1200×630) is generated from an HTML card that reuses the site's colours, Inter font and hero illustration motifs:

```bash
npm run generate:og
```

If your title, tagline or contact details change, edit the text at the top of `scripts/generate-og.mjs` and run the command again. `index.html` references `/og-image.jpg` in `og:image` and `twitter:image`.

---

## 7. Before going live — SEO checklist

- [ ] **Replace the placeholder domain** `https://your-site.workers.dev` in `index.html` (canonical link, `og:url`, `og:image`, `twitter:image`) with your deployed URL, e.g. `https://anthony-s-portfolio.<your-subdomain>.workers.dev` or `https://your-domain.com`. Runtime JavaScript keeps `og:url`, `og:image` and the canonical URL in sync with the real origin for browsers, but crawlers that do not execute JS read the static tags. (Search for `your-site` in `index.html`.)
- [ ] Set `VITE_FORMSPREE_ENDPOINT` in Cloudflare Workers Builds and redeploy (section 5).
- [ ] Optionally add a `Sitemap:` line to `public/robots.txt` once you have a sitemap; for a single-page site this is optional.
- [ ] Verify the sharing preview with a social-card debugger (e.g. OpenGraph.xyz, opengraphcheck.com); social platforms cache old previews, so allow a refresh.
- [ ] Review the titles/descriptions in `meta.*` of both locale files. The static HTML defaults are French; English visitors get English meta at runtime.
- [ ] Fill in "Other tools" (`src/data/skills.js`) when you are ready, and update the tech badges in `src/data/projects.js` if a project stack changes.

---

## 8. Deploying for free on Cloudflare Workers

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
5. Save and deploy. The first deployment is available at `https://anthony-s-portfolio.<your-subdomain>.workers.dev` (the subdomain is the one from your Cloudflare account; you can change it under **Settings → Domains & Routes**).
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

1. Copy your real URL (`https://anthony-s-portfolio.<your-subdomain>.workers.dev` or your custom domain), replace `your-site` in `index.html` (section 7), then push or run `npm run deploy` again so static HTML tags (canonical, OG/Twitter image URLs) point to the live domain.
2. Open the site in both languages and both themes, and send a test message from the contact form.
3. Optional: add a custom domain via **Workers & Pages → your Worker → Settings → Domains & Routes → Add → Custom domain** (the DNS record and TLS certificate are handled automatically when the domain is on Cloudflare).

---

## 9. Accessibility, performance & quality notes

- **Semantics:** one `<h1>`, landmark elements (`header`, `nav`, `main`, `footer`), labelled sections, lists for lists of items, skip link to `#main-content`.
- **Keyboard:** visible focus rings on all interactive elements; the mobile menu traps initial focus on its first link, closes with `Escape` (restoring focus to the burger), and unlocks scrolling; form errors move focus to the first invalid field; success/reset states move focus to the new panel/field; the status region is announced (`role="status"` + `aria-live`).
- **Reduced motion:** `scroll-behavior: auto`, `v-reveal` content is shown immediately without transforms, hero/SVG/card/button animations and transitions are disabled, and the theme cross-fade is skipped.
- **Contrast:** text/background pairs across both themes were measured and meet at least 4.5:1 (AA for normal text), including muted text, badges, primary buttons and form fields.
- **Images:** every project screenshot has descriptive, localized `alt` text, explicit `width`/`height` (1200×750), `loading="lazy"` and `decoding="async"`; decorative illustrations are `aria-hidden`.
- **Responsive:** tested at 320, 375, 768, 1024 and 1440px with no horizontal overflow; project grid goes 1 → 2 columns at 768px; the Linux App card becomes horizontal at 1024px.
- **Motion:** subtle fade-up on scroll via `IntersectionObserver` (elements become visible once and stay visible; content is never hidden if JavaScript fails to observe it).
- **Performance:** no external font requests, no UI framework, a single JS bundle (~71 KB gzip) and one CSS file (~9 KB gzip); project images are 8–54 KB WebP.
- **Expected automated check result:** 52/52 Playwright checks passing on the production build served through the Workers runtime (`wrangler dev`) (layout overflow, content integrity, i18n meta, theme + locale persistence, form validation/states, fallback chain, keyboard/mobile menu, reduced motion, contrast), with no console errors. These checks were run locally during development; no test suite is bundled in this repo.
- **Workers behaviour verified locally:** HTML revalidates on every visit, `/assets/*` is served with the immutable cache header, `/projects/*` uses the one-day cache header, security headers are present on all responses, `_headers` is not publicly served, and unknown paths fall back to `index.html`.

---

## 10. Troubleshooting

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
| Old social preview after deploying | Update the placeholder domain in `index.html` (section 7) and re-scrape the URL with the platform's debugger. |
| `npm run capture` reports a file over 150 KB | Lower the starting quality in `scripts/capture.mjs` (`encodeWebp`) or simplify the captured page; the loop normally drops quality until the file fits. |
| Capture/OG scripts need the browser | Both `scripts/capture.mjs` and `scripts/generate-og.mjs` use the Playwright Chromium installed by `npx playwright install chromium`. |

---

## 11. Credits & license

- Design & content: **RINDRANIRINA Anthony Stephano** — content and images belong to their author; project trademarks and screenshots belong to their respective owners.
- Icons: [Lucide](https://lucide.dev/) (ISC license) and [Simple Icons](https://simpleicons.org/) (CC0).
- Font: [Inter](https://rsms.me/inter/) (SIL Open Font License).
- Screenshot fallback service: [thum.io](https://image.thum.io/) (only contacted in the browser if a local screenshot fails to load and the project has a demo URL).
