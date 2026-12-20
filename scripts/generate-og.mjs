#!/usr/bin/env node
/**
 * generate-og.mjs — builds public/og-image.jpg (1200×630) for social sharing.
 * Run with: npm run generate:og   (requires `npx playwright install chromium`)
 *
 * The card follows the site's editorial design system: near-black ink
 * background, warm off-white Inter Tight display type, a tiny teal accent and
 * the same meta-row / hairline rhythm as the hero section.
 * Update the text below if your title or contact details change.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DISPLAY_FONT_PATH = path.join(
  ROOT,
  'node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2',
)
const TEXT_FONT_PATH = path.join(
  ROOT,
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
)
const OUTPUT = path.join(ROOT, 'public/og-image.jpg')

const displayFont = (await readFile(DISPLAY_FONT_PATH)).toString('base64')
const textFont = (await readFile(TEXT_FONT_PATH)).toString('base64')

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Inter Tight';
    src: url(data:font/woff2;base64,${displayFont}) format('woff2');
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'Inter';
    src: url(data:font/woff2;base64,${textFont}) format('woff2');
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; }
  body {
    font-family: 'Inter', sans-serif;
    background: #0b0b0a;
    color: #f4f1e8;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 1200px;
    height: 630px;
    padding: 46px 64px 44px;
    overflow: hidden;
    background:
      radial-gradient(48% 58% at 92% 8%, rgba(94, 234, 212, 0.10) 0%, rgba(94, 234, 212, 0) 70%),
      #0b0b0a;
  }
  .top, .meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: .16em;
    text-transform: uppercase;
  }
  .top {
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(244, 241, 232, 0.18);
    color: #cfcbc0;
  }
  .top-left { display: flex; align-items: center; gap: 12px; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #5eead4; flex: none; }
  .year { font-family: 'Inter Tight', sans-serif; color: #f4f1e8; letter-spacing: .08em; }

  .copy { flex: 1; display: flex; flex-direction: column; justify-content: center; padding-top: 6px; }
  .greeting {
    display: flex; align-items: center; gap: 14px;
    color: #5eead4; font-size: 14px; font-weight: 650;
    letter-spacing: .2em; text-transform: uppercase;
    margin-bottom: 12px;
  }
  .greeting::before { content: ''; width: 34px; height: 1.5px; background: #5eead4; }
  h1 {
    font-family: 'Inter Tight', sans-serif;
    font-size: 188px;
    font-weight: 800;
    line-height: .84;
    letter-spacing: -0.058em;
    color: #f4f1e8;
    white-space: nowrap;
  }
  h1 .accent { color: #5eead4; }
  h1 .line { display: block; }

  .bottom {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 32px;
    padding-top: 20px;
    border-top: 1px solid rgba(244, 241, 232, 0.18);
  }
  .role {
    font-family: 'Inter Tight', sans-serif;
    font-size: 25px;
    font-weight: 650;
    letter-spacing: -0.02em;
    line-height: 1.2;
    color: #f4f1e8;
  }
  .tagline { margin-top: 6px; font-size: 17px; font-weight: 450; line-height: 1.4; color: #cfcbc0; }
  .meta { flex-direction: column; align-items: flex-end; gap: 6px; text-transform: none; letter-spacing: 0; font-size: 14px; font-weight: 500; color: #cfcbc0; }
  .meta .brand { font-family: 'Inter Tight', sans-serif; font-size: 22px; font-weight: 800; letter-spacing: -0.04em; color: #f4f1e8; }
  .meta .brand span { color: #5eead4; }
</style>
</head>
<body>
  <div class="page">
    <div class="top">
      <span class="top-left"><span class="dot"></span>Personal portfolio</span>
      <span class="year">2026</span>
    </div>

    <div class="copy">
      <p class="greeting">Hello, I'm</p>
      <h1>
        <span class="line">Anthony</span>
        <span class="line">Stephano<span class="accent">.</span></span>
      </h1>
    </div>

    <div class="bottom">
      <div>
        <p class="role">Junior Web Developer &amp; UI/UX Designer</p>
        <p class="tagline">Let's move forward in the new world. — Madagascar</p>
      </div>
      <div class="meta">
        <span class="brand">Anthony <span>S.</span></span>
        <span>anthonylockj@gmail.com</span>
      </div>
    </div>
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
