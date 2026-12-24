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
  <img alt="Thème clair / sombre" src="https://img.shields.io/badge/th%C3%A8me-clair%20%2F%20sombre-0a0a0a?style=flat-square" />
</p>

---

Portfolio personnel **one-page** au design éditorial noir et crème : grandes typographies **Inter Tight**, règles fines, coins nets et une seule couleur d'accent, le bleu ciel `#5b9bd5`.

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

### Projets

![Section Projets](./docs/screenshots/projects.webp)

### Compétences

![Section Compétences](./docs/screenshots/skills.webp)

### Parcours

![Section Parcours](./docs/screenshots/journey.webp)

### Contact

![Section Contact](./docs/screenshots/contact.webp)

## En bref

- **Design éditorial** — alternance de sections noires et crème, typographie Inter Tight / Inter, bordures hairline et coins à 2px.
- **Animations** — zoom typographique du hero, rail de projets horizontal épinglé, réorganisation des badges en Flip, révélations de texte mot par mot.
- **Bilingue FR / EN** — changement de langue instantané, métadonnées SEO et `<html lang>` mis à jour.
- **Thème clair / sombre** — préférence système suivie en direct, choix mémorisé localement, sans flash au chargement.
- **Responsive & accessible** — navigation clavier, lien d'évitement, focus visibles, contrastes AA et support complet de `prefers-reduced-motion`.
- **Formulaire de contact** — validation et assainissement côté client, anti-spam (honeypot, piège temporel, limitation de fréquence et des liens), envoi via Formspree si configuré, sinon ouverture d’un e-mail prérempli ; envoi WhatsApp prérempli depuis le formulaire et les liens de contact.

## Stack

Vue 3 · Vite · SCSS · GSAP (ScrollTrigger, Flip) · Lenis · vue-i18n · Lucide · Simple Icons · Playwright · Cloudflare Workers

## Liens

- **Site en ligne** — [anthony-s-portfolio.app-on.workers.dev](https://anthony-s-portfolio.app-on.workers.dev)
- **Code source** — [github.com/KennYParK-167/Anthony-s-portfolio](https://github.com/KennYParK-167/Anthony-s-portfolio)
- **Portfolio v1** — [portfolio-anthony-s.netlify.app](https://portfolio-anthony-s.netlify.app)

## Indexation Google

La vérification et les directives d’indexation sont déjà préparées dans le dépôt :

- balise meta `robots` / `googlebot` : `index, follow`, aperçu d’image large et extraits complets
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
3. Va dans **Inspection de l’URL**, colle
   `https://anthony-s-portfolio.app-on.workers.dev/` puis clique sur
   **Demander l’indexation**.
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
