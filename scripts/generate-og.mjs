#!/usr/bin/env node
/**
 * generate-og.mjs — builds public/og-image.jpg (1200×630) for social sharing.
 * Run with: npm run generate:og   (requires `npx playwright install chromium`)
 *
 * The card uses the same colours, Inter font and illustration motifs as the site.
 * Update the text below if your title or contact details change.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const FONT_PATH = path.join(
  ROOT,
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
)
const OUTPUT = path.join(ROOT, 'public/og-image.jpg')

const fontBase64 = (await readFile(FONT_PATH)).toString('base64')

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Inter';
    src: url(data:font/woff2;base64,${fontBase64}) format('woff2');
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; }
  body {
    font-family: 'Inter', sans-serif;
    background: #f8faf9;
    color: #10201d;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    position: relative;
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background:
      radial-gradient(42% 60% at 84% 50%, #e4f2ef 0%, rgba(228, 242, 239, 0) 72%),
      #f8faf9;
  }
  .dots {
    position: absolute;
    left: 56px;
    top: 48px;
    width: 150px;
    height: 96px;
    background-image: radial-gradient(#0f766e 1.4px, transparent 1.5px);
    background-size: 18px 18px;
    opacity: .22;
  }
  .content {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 56px 72px 52px;
  }
  .brand { display: flex; align-items: center; gap: 14px; font-size: 27px; font-weight: 800; letter-spacing: -0.03em; }
  .brand .accent { color: #0f766e; }
  .mark {
    display: inline-flex; align-items: center; justify-content: center;
    width: 44px; height: 44px; border-radius: 12px; background: #0f766e;
  }
  .copy { margin-top: auto; margin-bottom: auto; padding-top: 8px; max-width: 640px; }
  .eyebrow {
    display: flex; align-items: center; gap: 12px;
    color: #0f766e; font-size: 15px; font-weight: 650; letter-spacing: .16em; text-transform: uppercase;
    margin-bottom: 18px;
  }
  .eyebrow::before { content: ''; width: 28px; height: 2px; border-radius: 2px; background: #0f766e; }
  h1 {
    font-size: 76px; font-weight: 800; line-height: .98; letter-spacing: -0.045em; color: #10201d;
  }
  .role {
    margin-top: 22px; color: #0f766e; font-size: 25px; font-weight: 650; letter-spacing: -0.015em; line-height: 1.3;
  }
  .tagline {
    margin-top: 16px; padding-left: 16px; border-left: 3px solid #0f766e;
    color: #4f615d; font-size: 22px; font-weight: 450; line-height: 1.45;
  }
  .foot {
    display: flex; align-items: center; gap: 10px;
    color: #4f615d; font-size: 16px; font-weight: 500; line-height: 1.5;
  }
  .foot .sep { width: 4px; height: 4px; border-radius: 50%; background: #0f766e; opacity: .8; }
  .art { position: absolute; right: -12px; top: 36px; width: 548px; height: 548px; z-index: 1; }
</style>
</head>
<body>
  <div class="page">
    <div class="dots"></div>

    <div class="content">
      <div class="brand">
        <span class="mark">
          <svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#0f766e"/>
            <path d="M17 47 32 15l15 32M23.5 37h17" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <span>Anthony <span class="accent">S.</span></span>
      </div>

      <div class="copy">
        <p class="eyebrow">Personal portfolio</p>
        <h1>Anthony<br />Stephano</h1>
        <p class="role">Junior Web Developer &amp; UI/UX Designer</p>
        <p class="tagline">Let's move forward in the new world.</p>
      </div>

      <p class="foot">
        <span>Madagascar</span><span class="sep"></span>
        <span>anthonylockj@gmail.com</span><span class="sep"></span>
        <span>github.com/KennYParK-167</span>
      </p>
    </div>

    <!-- Same code + design motif as the hero illustration -->
    <svg class="art" viewBox="0 0 560 560" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id="og-dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill="#0f766e" opacity=".32" />
        </pattern>
        <filter id="og-shadow" x="-25%" y="-25%" width="150%" height="170%">
          <feDropShadow dx="0" dy="18" stdDeviation="15" flood-color="#10201d" flood-opacity=".15" />
        </filter>
      </defs>

      <rect x="44" y="60" width="472" height="448" rx="136" fill="#e4f2ef" transform="rotate(-5 280 284)" />
      <rect x="34" y="82" width="112" height="106" fill="url(#og-dots)" />
      <circle cx="450" cy="128" r="86" fill="none" stroke="#0f766e" stroke-opacity=".4" stroke-width="1.5" stroke-dasharray="3 9" stroke-linecap="round" />
      <circle cx="514" cy="68" r="8" fill="#0f766e" />
      <path d="M54 472h20M64 462v20" fill="none" stroke="#0f766e" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" />

      <g filter="url(#og-shadow)">
        <rect x="84" y="116" width="384" height="284" rx="20" fill="#ffffff" stroke="#c7d3d0" stroke-width="1.5" />
        <path d="M84 160h384" stroke="#e1e8e6" stroke-width="1.5" />
        <circle cx="110" cy="138" r="4.5" fill="#0f766e" />
        <circle cx="128" cy="138" r="4.5" fill="#c7d3d0" />
        <circle cx="146" cy="138" r="4.5" fill="#c7d3d0" />
        <text x="276" y="142" text-anchor="middle" font-family="'DejaVu Sans Mono', monospace" font-size="11" fill="#4f615d">portfolio.vue</text>

        <g font-family="'DejaVu Sans Mono', monospace" font-size="12.5" font-weight="500" fill="#10201d">
          <text x="112" y="202"><tspan fill="#0f766e">&lt;template&gt;</tspan></text>
          <text x="132" y="230"><tspan fill="#0f766e">&lt;section</tspan> <tspan fill="#4f615d">class</tspan>="hero"<tspan fill="#0f766e">&gt;</tspan></text>
          <text x="152" y="258"><tspan fill="#0f766e">&lt;h1&gt;</tspan>Anthony S.<tspan fill="#0f766e">&lt;/h1&gt;</tspan></text>
          <text x="152" y="286"><tspan fill="#0f766e">&lt;p&gt;</tspan>Let's move forward<tspan fill="#0f766e">&lt;/p&gt;</tspan></text>
          <text x="132" y="314"><tspan fill="#0f766e">&lt;/section&gt;</tspan></text>
          <text x="112" y="342"><tspan fill="#0f766e">&lt;/template&gt;</tspan></text>
        </g>
        <rect x="201" y="329" width="7" height="15" rx="2" fill="#0f766e" />
      </g>

      <g filter="url(#og-shadow)">
        <rect x="392" y="70" width="112" height="44" rx="22" fill="#0f766e" />
        <text x="448" y="97" text-anchor="middle" font-family="'Inter', sans-serif" font-size="14" font-weight="750" letter-spacing=".04em" fill="#ffffff">UI/UX</text>
      </g>

      <g filter="url(#og-shadow)">
        <rect x="40" y="380" width="196" height="116" rx="18" fill="#ffffff" stroke="#c7d3d0" stroke-width="1.5" />
        <text x="60" y="408" font-family="'Inter', sans-serif" font-size="10" font-weight="700" letter-spacing=".18em" fill="#4f615d">DESIGN</text>
        <circle cx="72" cy="447" r="11" fill="#0f766e" stroke="#ffffff" stroke-width="2" />
        <circle cx="92" cy="447" r="11" fill="#0f766e" opacity=".55" stroke="#ffffff" stroke-width="2" />
        <circle cx="112" cy="447" r="11" fill="#e4f2ef" stroke="#0f766e" stroke-width="1.5" />
        <path d="M136 458C152 430 174 470 214 438" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" />
        <path d="M136 458 154 438M214 438 196 462" fill="none" stroke="#c7d3d0" stroke-width="1.4" stroke-linecap="round" />
        <circle cx="136" cy="458" r="4" fill="#0f766e" stroke="#ffffff" stroke-width="1.5" />
        <circle cx="214" cy="438" r="4" fill="#0f766e" stroke="#ffffff" stroke-width="1.5" />
        <circle cx="154" cy="438" r="3" fill="#ffffff" stroke="#0f766e" stroke-width="1.5" />
        <circle cx="196" cy="462" r="3" fill="#ffffff" stroke="#0f766e" stroke-width="1.5" />
      </g>

      <g filter="url(#og-shadow)">
        <rect x="306" y="404" width="106" height="30" rx="15" fill="#0f766e" />
        <text x="359" y="423" text-anchor="middle" font-family="'Inter', sans-serif" font-size="11.5" font-weight="700" fill="#ffffff">Anthony S.</text>
        <path d="M288 394v36l9-9 5.5 12.5 6.5-3-5.5-12.5h12z" fill="#0f766e" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round" />
      </g>

      <g filter="url(#og-shadow)">
        <rect x="430" y="408" width="96" height="96" rx="26" fill="#0f766e" />
        <text x="478" y="466" text-anchor="middle" font-family="'DejaVu Sans Mono', monospace" font-size="29" font-weight="700" letter-spacing="-0.02em" fill="#ffffff">&lt;/&gt;</text>
      </g>
    </svg>
  </div>
</body>
</html>`

const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] })

try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)

  const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } })
  const jpeg = await sharp(png).jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: '4:4:4' }).toBuffer()

  await writeFile(OUTPUT, jpeg)
  console.log(`✓ public/og-image.jpg — 1200×630, ${(jpeg.length / 1024).toFixed(1)} KB`)
} finally {
  await browser.close()
}
