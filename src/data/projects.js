/**
 * ─────────────────────────────────────────────────────────────────────────────
 * PROJECTS — edit this list to add, remove or reorder projects.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Each entry:
 *   id         key used in src/i18n/locales/{fr,en}.json → projects.items.<id>
 *              (title, description and image alt text live there)
 *   image      path inside /public (refresh screenshots with `npm run capture`)
 *   demo       live URL, or null when there is no demo (the Demo button is hidden)
 *   code       GitHub repository URL
 *   tech       technology badges — edit freely; [] shows a "to be completed" badge
 *   wide       true → the last card spans the full row on tablet/desktop
 *
 * The badges below only use technologies that are documented in the project
 * itself (or mentioned in the brief): adjust them if anything changes.
 */
export const projects = [
  {
    id: 'portfolio',
    image: '/projects/portfolio.webp',
    demo: 'https://portfolio-anthony-s.netlify.app',
    code: 'https://github.com/KennYParK-167/Portfolio-ANTHONY-S',
    tech: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 'roddotxgram',
    image: '/projects/roddotxgram.webp',
    demo: 'https://roddotxgram-fs.netlify.app',
    code: 'https://github.com/KEMS-5531/RoddotXGram-FS',
    tech: ['Nuxt', 'DaisyUI', 'Supabase'],
  },
  {
    id: 'remind-task',
    image: '/projects/remind-task.webp',
    demo: 'https://remind-task.app-on.workers.dev',
    code: 'https://github.com/KennYParK-167/REMIND-TASK',
    tech: ['HTML', 'CSS', 'JavaScript', 'Capacitor'],
  },
  {
    id: 'raha-raha',
    // Versioned URL so browsers that cached the old screenshot fetch the new one immediately.
    image: '/projects/raha-raha.webp?v=2',
    demo: 'https://raha-raha.onrender.com',
    code: 'https://github.com/KennYParK-167/Raharaha-symfony',
    tech: ['Symfony'],
  },
  {
    id: 'linux-app',
    image: '/projects/linux-app.webp',
    demo: null,
    code: 'https://github.com/KennYParK-167/Linux_App',
    tech: ['Linux'],
    wide: true,
  },
]
