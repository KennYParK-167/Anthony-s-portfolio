<script setup>
/**
 * HeroIllustration — original, minimalist SVG built for this portfolio.
 * It combines a small code window with UI/UX design motifs in the accent colour.
 *
 * PHOTO SWAP: when a profile photo is ready, you can replace this component in
 * Hero.vue with an <img> tag — see the commented block in Hero.vue and README.
 */
defineProps({
  /** Localized accessible description of the illustration. */
  label: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <svg
    class="hero-illustration"
    viewBox="0 0 560 560"
    role="img"
    :aria-label="label"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>{{ label }}</title>

    <defs>
      <pattern id="hero-ill-dots" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle class="ill-dots__dot" cx="2" cy="2" r="1.6" />
      </pattern>
    </defs>

    <!-- Soft background blob, dotted grid, orbit ring and small accents -->
    <g aria-hidden="true">
      <rect class="ill-blob" x="44" y="60" width="472" height="448" rx="136" transform="rotate(-5 280 284)" />
      <rect x="34" y="82" width="112" height="106" fill="url(#hero-ill-dots)" />
      <circle class="ill-ring" cx="450" cy="128" r="86" />
      <circle class="ill-dot" cx="514" cy="68" r="8" />
      <path class="ill-plus" d="M54 472h20M64 462v20" />
    </g>

    <!-- Code editor window -->
    <g class="ill-window" aria-hidden="true">
      <rect class="ill-window__body" x="84" y="116" width="384" height="284" rx="20" />
      <path class="ill-window__divider" d="M84 160h384" />
      <circle class="ill-window__dot ill-window__dot--accent" cx="110" cy="138" r="4.5" />
      <circle class="ill-window__dot" cx="128" cy="138" r="4.5" />
      <circle class="ill-window__dot" cx="146" cy="138" r="4.5" />
      <text class="ill-window__file" x="276" y="142" text-anchor="middle">portfolio.vue</text>

      <g class="ill-code">
        <text x="112" y="202"><tspan class="ill-code__tag">&lt;template&gt;</tspan></text>
        <text x="132" y="230"><tspan class="ill-code__tag">&lt;section</tspan> <tspan class="ill-code__attr">class</tspan>=<tspan class="ill-code__str">"hero"</tspan><tspan class="ill-code__tag">&gt;</tspan></text>
        <text x="152" y="258"><tspan class="ill-code__tag">&lt;h1&gt;</tspan>Anthony S.<tspan class="ill-code__tag">&lt;/h1&gt;</tspan></text>
        <text x="152" y="286"><tspan class="ill-code__tag">&lt;p&gt;</tspan>Let’s move forward<tspan class="ill-code__tag">&lt;/p&gt;</tspan></text>
        <text x="132" y="314"><tspan class="ill-code__tag">&lt;/section&gt;</tspan></text>
        <text x="112" y="342"><tspan class="ill-code__tag">&lt;/template&gt;</tspan></text>
      </g>
      <rect class="ill-cursor-blink" x="201" y="329" width="7" height="15" rx="2" />
    </g>

    <!-- Floating "UI/UX" pill -->
    <g class="ill-float ill-float--pill" aria-hidden="true">
      <g class="ill-pill">
        <rect class="ill-pill__bg" x="392" y="70" width="112" height="44" rx="22" />
        <text class="ill-pill__text" x="448" y="97" text-anchor="middle">UI/UX</text>
      </g>
    </g>

    <!-- Floating design card with colour swatches and a bezier curve -->
    <g class="ill-design" aria-hidden="true">
      <rect class="ill-design__card" x="40" y="380" width="196" height="116" rx="18" />
      <text class="ill-design__label" x="60" y="408">DESIGN</text>
      <circle class="ill-design__swatch ill-design__swatch--a" cx="72" cy="447" r="11" />
      <circle class="ill-design__swatch ill-design__swatch--b" cx="92" cy="447" r="11" />
      <circle class="ill-design__swatch ill-design__swatch--c" cx="112" cy="447" r="11" />
      <path class="ill-design__curve" d="M136 458C152 430 174 470 214 438" />
      <path class="ill-design__handle" d="M136 458 154 438M214 438 196 462" />
      <circle class="ill-design__node" cx="136" cy="458" r="4" />
      <circle class="ill-design__node" cx="214" cy="438" r="4" />
      <circle class="ill-design__handle-dot" cx="154" cy="438" r="3" />
      <circle class="ill-design__handle-dot" cx="196" cy="462" r="3" />
    </g>

    <!-- Figma-style multiplayer cursor with name label -->
    <g class="ill-cursor" aria-hidden="true">
      <rect class="ill-cursor__label-bg" x="306" y="404" width="106" height="30" rx="15" />
      <text class="ill-cursor__label-text" x="359" y="423" text-anchor="middle">Anthony S.</text>
      <path class="ill-cursor__arrow" d="M288 394v36l9-9 5.5 12.5 6.5-3-5.5-12.5h12z" />
    </g>

    <!-- Floating code badge -->
    <g class="ill-float ill-float--code" aria-hidden="true">
      <g class="ill-code-badge">
        <rect class="ill-code-badge__bg" x="430" y="408" width="96" height="96" rx="26" />
        <text class="ill-code-badge__text" x="478" y="466" text-anchor="middle">&lt;/&gt;</text>
      </g>
    </g>
  </svg>
</template>

<style scoped lang="scss">
@use '../assets/styles/abstracts' as *;

.hero-illustration {
  inline-size: 100%;
  block-size: auto;
  overflow: visible;
}

// ── Background shapes ────────────────────────────────────────────────────────
.ill-blob {
  fill: var(--color-accent-soft);
}

.ill-dots__dot {
  fill: var(--color-accent);
  opacity: 0.32;
}

.ill-ring {
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 1.5;
  stroke-dasharray: 3 9;
  stroke-linecap: round;
  opacity: 0.45;
}

.ill-dot {
  fill: var(--color-accent);
}

.ill-plus {
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 2;
  stroke-linecap: round;
  opacity: 0.5;
}

// ── Code window ──────────────────────────────────────────────────────────────
.ill-window {
  filter: drop-shadow(0 22px 24px var(--illustration-shadow));
}

.ill-window__body {
  fill: var(--color-surface);
  stroke: var(--color-border-strong);
  stroke-width: 1.5;
}

.ill-window__divider {
  fill: none;
  stroke: var(--color-border);
  stroke-width: 1.5;
}

.ill-window__dot {
  fill: var(--color-border-strong);

  &--accent {
    fill: var(--color-accent);
  }
}

.ill-window__file {
  fill: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.01em;
}

.ill-code text {
  fill: var(--color-text);
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 500;
}

.ill-code__tag {
  fill: var(--color-accent);
}

.ill-code__attr {
  fill: var(--color-text-muted);
}

.ill-code__str {
  fill: var(--color-text);
}

.ill-cursor-blink {
  fill: var(--color-accent);
  animation: ill-blink 1.2s steps(1, end) infinite;
}

// ── Floating cards ───────────────────────────────────────────────────────────
.ill-pill,
.ill-design,
.ill-code-badge {
  filter: drop-shadow(0 16px 18px var(--illustration-shadow));
}

.ill-pill__bg,
.ill-code-badge__bg,
.ill-cursor__label-bg {
  fill: var(--color-accent);
}

.ill-pill__text {
  fill: var(--color-accent-contrast);
  font-family: var(--font-sans);
  font-size: 14px;
  font-weight: 750;
  letter-spacing: 0.04em;
}

.ill-design__card {
  fill: var(--color-surface);
  stroke: var(--color-border-strong);
  stroke-width: 1.5;
}

.ill-design__label {
  fill: var(--color-text-muted);
  font-family: var(--font-sans);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.ill-design__swatch {
  stroke: var(--color-surface);
  stroke-width: 2;

  &--a {
    fill: var(--color-accent);
  }

  &--b {
    fill: var(--color-accent);
    opacity: 0.55;
  }

  &--c {
    fill: var(--color-accent-soft);
    stroke: var(--color-accent);
    stroke-width: 1.5;
  }
}

.ill-design__curve {
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 2.2;
  stroke-linecap: round;
}

.ill-design__handle {
  fill: none;
  stroke: var(--color-border-strong);
  stroke-width: 1.4;
  stroke-linecap: round;
}

.ill-design__node {
  fill: var(--color-accent);
  stroke: var(--color-surface);
  stroke-width: 1.5;
}

.ill-design__handle-dot {
  fill: var(--color-surface);
  stroke: var(--color-accent);
  stroke-width: 1.5;
}

.ill-code-badge__text {
  fill: var(--color-accent-contrast);
  font-family: var(--font-mono);
  font-size: 29px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.ill-cursor__label-text {
  fill: var(--color-accent-contrast);
  font-family: var(--font-sans);
  font-size: 11.5px;
  font-weight: 700;
}

.ill-cursor__arrow {
  fill: var(--color-accent);
  stroke: var(--color-surface);
  stroke-width: 1.6;
  stroke-linejoin: round;
}

// ── Subtle motion (disabled for prefers-reduced-motion) ──────────────────────
@include motion-safe {
  .ill-float {
    animation: ill-float 5.5s ease-in-out infinite alternate;
  }

  .ill-float--code {
    animation-delay: -2.4s;
    animation-duration: 6.2s;
  }
}

@keyframes ill-float {
  from {
    transform: translateY(0);
  }

  to {
    transform: translateY(-8px);
  }
}

@keyframes ill-blink {
  0%,
  55% {
    opacity: 1;
  }

  56%,
  100% {
    opacity: 0.15;
  }
}

@include reduced-motion {
  .ill-cursor-blink {
    animation: none;
  }
}
</style>
