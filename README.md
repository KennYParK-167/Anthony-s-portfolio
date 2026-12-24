<p align="center">
  <img src="./public/favicon.svg" width="88" height="88" alt="Favicon Anthony S." />
</p>

<h1 align="center">Anthony S. - Portfolio</h1>

<p align="center">
  <strong>RINDRANIRINA Anthony Stephano</strong><br />
  Développeur web &amp; Designer UI/UX · Madagascar
</p>

<p align="center">
  <a href="https://anthony-s-portfolio.app-on.workers.dev">
    <img alt="Site en ligne" src="https://img.shields.io/badge/site%20en%20ligne-anthony--s--portfolio.app--on.workers.dev-5b9bd5?style=flat-square&logo=cloudflare&logoColor=white" />
  </a>
  <img alt="Vue 3" src="https://img.shields.io/badge/Vue-3-42b883?style=flat-square&logo=vuedotjs&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white" />
  <img alt="SCSS" src="https://img.shields.io/badge/SCSS-cc6699?style=flat-square&logo=sass&logoColor=white" />
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-3-88ce02?style=flat-square" />
  <img alt="Lenis" src="https://img.shields.io/badge/Lenis-smooth%20scroll-0a0a0a?style=flat-square" />
  <img alt="FR / EN" src="https://img.shields.io/badge/langue-FR%20%2F%20EN-5b9bd5?style=flat-square" />
  <img alt="Thème clair / sombre" src="https://img.shields.io/badge/th%C3%A8me-clair%20%2F%20sombre-131313?style=flat-square" />
</p>

---

Portfolio personnel **one-page** au design éditorial noir et crème : grandes typographies **Inter Tight**, règles fines, coins nets, une couleur d'accent bleu ciel `#5b9bd5` et des boutons jaunes `#fde74c`.

Le site est **bilingue français / anglais**, s'adapte au **thème clair ou sombre**, et met en scène les projets, compétences et le parcours à travers des animations **GSAP** et un défilement fluide **Lenis**. Une version respectueuse de `prefers-reduced-motion` reste entièrement lisible et statique.

## Aperçu

![Hero — thème clair](./docs/screenshots/hero-light.webp)

<table>
  <tr>
    <td width="72%"><img src="./docs/screenshots/hero-dark.webp" alt="Hero — thème sombre" /></td>
    <td width="28%"><img src="./docs/screenshots/hero-mobile.webp" alt="Hero — mobile" /></td>
  </tr>
</table>

## Sections

### À propos

![Section À propos](./docs/screenshots/about.webp)

Présentation courte, parcours d'études et repères clés (localisation, âge, formation, autodidaxie) dans une fiche « En bref ».

### Projets

![Section Projets](./docs/screenshots/projects.webp)

Cinq projets personnels affichés dans un rail horizontal épinglé, avec captures d'écran générées automatiquement, badges technologiques et liens vers la démo et le code source.

### Compétences

![Section Compétences](./docs/screenshots/skills.webp)

Des badges simples, sans pourcentages ni barres de progression : front-end, back-end (avec assistance IA), design, et une place évolutive pour les outils à venir.

### Parcours

![Section Parcours](./docs/screenshots/journey.webp)

Une frise chronologique en cartes bleu ciel qui retrace les étapes clés, des premières lignes de code aux projets actuels.

### Contact

![Section Contact](./docs/screenshots/contact.webp)

Coordonnées directes (e-mail, WhatsApp, Instagram, GitHub) et formulaire de contact unique avec validation, assainissement des champs et protections anti-spam côté client.

## En bref

- **Design éditorial** — alternance de sections noires et crème, typographie Inter Tight / Inter, bordures hairline et coins à 2px.
- **Animations** — zoom typographique du hero, rail de projets horizontal épinglé, réorganisation des badges en Flip, révélations de texte mot par mot.
- **Bilingue FR / EN** — changement de langue instantané, métadonnées SEO et `<html lang>` mis à jour.
- **Thème clair / sombre** — préférence système suivie en direct, choix mémorisé localement, sans flash au chargement.
- **Responsive & accessible** — navigation clavier, lien d'évitement, focus visibles, contrastes AA et support complet de `prefers-reduced-motion`.
- **Formulaire de contact** — validation et assainissement côté client, anti-spam local (honeypot, piège temporel, limitation de fréquence et des liens), envoi via Formspree si configuré, sinon ouverture d'un e-mail prérempli ; liens de contact WhatsApp préremplis selon la langue active.
- **SEO & partage** — métadonnées complètes, données structurées JSON-LD, sitemap, `robots.txt`, image Open Graph 1200×630 et contenu `<noscript>`.

## Stack

Vue 3 · Vite 8 · SCSS · GSAP (ScrollTrigger, Flip) · Lenis · vue-i18n · Lucide · Simple Icons · Playwright · Sharp · Cloudflare Workers

## Démarrage

Prérequis : Node.js `^20.19.0` ou `>=22.12.0`.

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production dans dist/
npm run preview  # prévisualisation du build
```

## Configuration

Le formulaire fonctionne sans backend : sans endpoint configuré, il ouvre l'application d'e-mail du visiteur avec un message prérempli.

Pour recevoir les messages via Formspree, copie `.env.example` en `.env` et renseigne l'endpoint :

```env
VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/xxxxxxxx
```

Cette variable est intégrée au build (elle est donc publique) ; sur Cloudflare Workers Builds, ajoute-la dans les variables de build du Worker.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Lance Vite en développement |
| `npm run build` | Génère le site de production dans `dist/` |
| `npm run preview` | Sert le build de production localement |
| `npm run capture` | Rafraîchit les captures des projets dans `public/projects/` (Playwright + Sharp) |
| `npm run generate:og` | Régénère l'image Open Graph `public/og-image.jpg` |
| `npm run deploy` | Build puis déploiement Cloudflare Workers |
| `npm run preview:worker` | Build puis prévisualisation locale du Worker |

## Structure du projet

```txt
src/
  components/      Sections et composants d'interface (Hero, About, Projects, Skills, Journey, Contact…)
  composables/     Gestion du thème clair/sombre et de la langue
  data/            Projets, compétences et coordonnées (source unique)
  directives/      Directive de révélation au défilement
  i18n/            Configuration vue-i18n et traductions fr / en
  motion/          Configuration GSAP, défilement Lenis et hook useGsap
  assets/styles/   Abstracts, base, layout, composants et thèmes SCSS
  App.vue          Assemblage de la page
  main.js          Point d'entrée et gestion des unités de viewport
public/            Images, favicon, image OG, robots.txt, sitemap, _headers, vérification Google
scripts/           capture.mjs (captures projets) et generate-og.mjs (image Open Graph)
docs/screenshots/  Captures d'écran utilisées dans ce README
```

## Déploiement

Le site est servi par **Cloudflare Workers Static Assets** :

```bash
npm run deploy
```

- `npm run build` produit le dossier `dist/`.
- `wrangler.jsonc` déclare le Worker `anthony-s-portfolio` et le dossier `dist` avec la gestion SPA.
- `public/_headers` définit les en-têtes de sécurité et de cache (assets fingerprintés en cache long, captures projets revalidées).
- Les fichiers de `public/` sont copiés tels quels dans `dist/`.

## Liens

- **Site en ligne** — [anthony-s-portfolio.app-on.workers.dev](https://anthony-s-portfolio.app-on.workers.dev)
- **Code source** — [github.com/KennYParK-167/Anthony-s-portfolio](https://github.com/KennYParK-167/Anthony-s-portfolio)
- **Portfolio v1** — [portfolio-anthony-s.netlify.app](https://portfolio-anthony-s.netlify.app)

## Indexation Google

La vérification et les directives d'indexation sont déjà préparées dans le dépôt :

- balise meta `robots` / `googlebot` : `index, follow`, aperçu d'image large et extraits complets
- balise meta : `google-site-verification` dans [`index.html`](./index.html)
- fichier HTML : [`public/google554a729e1a448328.html`](./public/google554a729e1a448328.html)
- sitemap : [`public/sitemap.xml`](./public/sitemap.xml), avec les images du site, déclaré dans [`public/robots.txt`](./public/robots.txt)
- données structurées JSON-LD : `WebSite`, `ProfilePage`, `Person` et liste des projets
- contenu de secours `<noscript>` lisible même sans JavaScript

Une seule méthode de vérification suffit (balise meta **ou** fichier HTML) ;
les deux sont présentes pour te laisser le choix.

Après déploiement :

1. Dans Search Console, ajoute une propriété de type **Préfixe d'URL** avec
   `https://anthony-s-portfolio.app-on.workers.dev/` et valide avec la balise HTML.
2. Soumets le sitemap : `https://anthony-s-portfolio.app-on.workers.dev/sitemap.xml`.
3. Va dans **Inspection de l'URL**, colle
   `https://anthony-s-portfolio.app-on.workers.dev/` puis clique sur
   **Demander l'indexation**.
4. Pour une propriété de type **Domaine** (uniquement avec un domaine personnalisé
   que tu contrôles), ajoute ce champ TXT dans la zone DNS
   (Cloudflare → DNS → Records) :

   ```txt
   Type    : TXT
   Nom     : @
   Contenu : google-site-verification=1I9L2jvmzAQmYKcp8pe2q2W3q14YoMcEUh9KEZqxodk
   TTL     : Auto
   ```

---

<p align="center">
  Conçu et développé par <strong>RINDRANIRINA Anthony Stephano</strong>
</p>
