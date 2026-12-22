#!/usr/bin/env node
/**
 * ─────────────────────────────────────────────────────────────────────────────
 * capture.mjs — refresh the project screenshots automatically
 * ─────────────────────────────────────────────────────────────────────────────
 * Usage:
 *   npm run capture                      capture all projects
 *   npm run capture -- --only=portfolio  capture one or more (comma separated)
 *
 * For each project:
 *   1. Opens the live URL with Playwright (Chromium, viewport 1440×900)
 *   2. Waits for fonts / network idle, grabs the above-the-fold screenshot
 *   3. Resizes it to 1200×750 and compresses it to WebP (target < 150 KB)
 *   4. Saves it to /public/projects/<id>.webp
 *
 * Fallbacks when a site cannot be reached:
 *   - other projects → thum.io screenshot service (still a real capture)
 *   - linux-app      → a clean generated placeholder card (terminal icon + name)
 * Existing files are never overwritten by a broken/empty capture.
 *
 * First time only: `npx playwright install chromium`
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUTPUT_DIR = path.join(ROOT, 'public', 'projects')

const VIEWPORT = { width: 1440, height: 900 }
const OUTPUT_WIDTH = 1200
const OUTPUT_HEIGHT = 750
const MAX_BYTES = 150 * 1024
const NAV_TIMEOUT = 60_000
const NETWORK_IDLE_TIMEOUT = 15_000

/** Project pages to capture — keep ids in sync with src/data/projects.js */
const TARGETS = [
  { id: 'portfolio', url: 'https://portfolio-anthony-s.netlify.app', settleMs: 3000 },
  { id: 'roddotxgram', url: 'https://roddotxgram-fs.netlify.app', settleMs: 3000 },
  { id: 'remind-task', url: 'https://remind-task.app-on.workers.dev', settleMs: 3000 },
  // Raha-Raha is hosted on Render's free tier: allow extra time for a cold start.
  { id: 'raha-raha', url: 'https://raha-raha.onrender.com', settleMs: 5000, navTimeout: 90_000 },
  // GitHub repository page (no live demo for Linux App).
  { id: 'linux-app', url: 'https://github.com/KennYParK-167/Linux_App', settleMs: 3000 },
]

/* ── CLI arguments ──────────────────────────────────────────────────────────── */
function parseOnlyArgument(argv) {
  let value = ''
  const eqArg = argv.find((arg) => arg.startsWith('--only='))
  if (eqArg) value = eqArg.slice('--only='.length)
  const index = argv.indexOf('--only')
  if (index !== -1 && argv[index + 1]) value = argv[index + 1]
  return value
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
}

const only = parseOnlyArgument(process.argv.slice(2))
const selected = only.length ? TARGETS.filter((target) => only.includes(target.id)) : TARGETS
const unknown = only.filter((id) => !TARGETS.some((target) => target.id === id))

if (unknown.length) {
  console.error(`Unknown project id(s): ${unknown.join(', ')}`)
  console.error(`Available ids: ${TARGETS.map((target) => target.id).join(', ')}`)
  process.exit(1)
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/* ── Image processing ───────────────────────────────────────────────────────── */
/**
 * Resize to 1200×750 and encode as WebP, lowering quality until the file is
 * under 150 KB. Returns { buffer, quality, bytes }.
 */
async function encodeWebp(input) {
  const resized = await sharp(input)
    .resize({ width: OUTPUT_WIDTH, height: OUTPUT_HEIGHT, fit: 'cover', position: 'top' })
    .png()
    .toBuffer()

  let quality = 86
  let buffer = null

  while (quality >= 40) {
    buffer = await sharp(resized).webp({ quality, effort: 6, smartSubsample: true }).toBuffer()
    if (buffer.length <= MAX_BYTES) break
    quality -= 4
  }

  return { buffer, quality }
}

/* ── Direct Playwright capture ──────────────────────────────────────────────── */
async function captureWithPlaywright(browser, target) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    locale: 'fr-FR',
    colorScheme: 'light',
    reducedMotion: 'reduce',
    ignoreHTTPSErrors: true,
  })

  const page = await context.newPage()

  try {
    const response = await page.goto(target.url, {
      waitUntil: 'domcontentloaded',
      timeout: target.navTimeout ?? NAV_TIMEOUT,
    })

    if (response && response.status() >= 400) {
      throw new Error(`Page responded with HTTP ${response.status()}`)
    }

    // Give SPAs, fonts and above-the-fold imagery time to settle.
    await page.waitForLoadState('networkidle', { timeout: NETWORK_IDLE_TIMEOUT }).catch(() => {})
    await page.evaluate(() => document.fonts?.ready).catch(() => {})
    await page.waitForTimeout(target.settleMs ?? 3000)

    return await page.screenshot({
      type: 'jpeg',
      quality: 95,
      fullPage: false,
      animations: 'disabled',
      caret: 'hide',
    })
  } finally {
    await context.close()
  }
}

async function captureDirect(browser, target) {
  const attempts = 2
  let lastError = null

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await captureWithPlaywright(browser, target)
    } catch (error) {
      lastError = error
      const reason = String(error?.message ?? error).split('\n')[0]
      console.warn(`  ↳ attempt ${attempt}/${attempts} failed: ${reason}`)
      if (attempt < attempts) await sleep(2500)
    }
  }

  throw lastError
}

/* ── Fallback 1: thum.io screenshot service (real capture of the live site) ── */
async function captureWithScreenshotService(target) {
  const serviceUrl = `https://image.thum.io/get/width/1200/crop/750/noanimate/${target.url}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 90_000)

  try {
    const response = await fetch(serviceUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortfolioScreenshotBot/1.0)' },
    })

    if (!response.ok) throw new Error(`Screenshot service responded with HTTP ${response.status}`)

    const contentType = response.headers.get('content-type') || ''
    if (!contentType.startsWith('image/')) {
      throw new Error(`Screenshot service returned "${contentType}" instead of an image`)
    }

    return Buffer.from(await response.arrayBuffer())
  } finally {
    clearTimeout(timer)
  }
}

/* ── Fallback 2: generated placeholder card for Linux App ──────────────────── */
function buildLinuxPlaceholder() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1514"/>
      <stop offset="1" stop-color="#11312d"/>
    </linearGradient>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="2" fill="#5eead4" opacity=".16"/>
    </pattern>
  </defs>
  <rect width="1440" height="900" fill="url(#bg)"/>
  <rect x="760" y="70" width="600" height="520" rx="160" fill="#5eead4" opacity=".08" transform="rotate(-8 1060 330)"/>
  <rect x="80" y="84" width="360" height="270" fill="url(#dots)"/>
  <circle cx="1210" cy="180" r="130" fill="none" stroke="#5eead4" stroke-opacity=".3" stroke-width="2" stroke-dasharray="4 14" stroke-linecap="round"/>

  <!-- Terminal window -->
  <rect x="690" y="250" width="600" height="380" rx="28" fill="#08100f" stroke="#2f4440" stroke-width="2"/>
  <path d="M690 314h600" stroke="#2f4440" stroke-width="2"/>
  <circle cx="728" cy="282" r="7" fill="#5eead4"/>
  <circle cx="752" cy="282" r="7" fill="#3a524d"/>
  <circle cx="776" cy="282" r="7" fill="#3a524d"/>
  <text x="990" y="288" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" font-size="16" fill="#8fa5a1">anthony@portfolio: ~/linux-app</text>
  <g font-family="DejaVu Sans Mono, monospace" font-size="20">
    <text x="732" y="372" fill="#5eead4">$</text>
    <text x="760" y="372" fill="#eef4f2">./linux-app --list</text>
    <text x="732" y="416" fill="#a3b4b0">→ editors, terminals, network tools…</text>
    <text x="732" y="458" fill="#a3b4b0">→ curated for everyday Linux use</text>
    <text x="732" y="522" fill="#5eead4">$</text>
    <rect x="760" y="503" width="13" height="25" rx="3" fill="#5eead4"/>
  </g>

  <!-- Linux terminal badge + project name -->
  <rect x="120" y="300" width="440" height="112" rx="28" fill="#5eead4"/>
  <text x="160" y="374" font-family="DejaVu Sans Mono, monospace" font-weight="bold" font-size="54" fill="#04211f">&gt;_</text>
  <text x="270" y="374" font-family="DejaVu Sans, sans-serif" font-weight="bold" font-size="46" fill="#04211f">Linux App</text>
  <text x="124" y="488" font-family="DejaVu Sans, sans-serif" font-size="27" fill="#a3b4b0">A repository of useful Linux software.</text>
  <text x="124" y="548" font-family="DejaVu Sans Mono, monospace" font-size="20" fill="#5eead4" opacity=".85">github.com/KennYParK-167/Linux_App</text>
  <text x="124" y="806" font-family="DejaVu Sans Mono, monospace" font-size="16" fill="#7f9692" letter-spacing="2">PLACEHOLDER PREVIEW · REFRESH WITH npm run capture</text>
</svg>`
}

async function buildPlaceholderBuffer() {
  return sharp(Buffer.from(buildLinuxPlaceholder())).png().toBuffer()
}

/* ── Save one project ───────────────────────────────────────────────────────── */
async function saveTargetImage(id, input) {
  const destination = path.join(OUTPUT_DIR, `${id}.webp`)
  const { buffer, quality } = await encodeWebp(input)

  await writeFile(destination, buffer)

  const metadata = await sharp(buffer).metadata()
  const kb = (buffer.length / 1024).toFixed(1)
  const warning = buffer.length > MAX_BYTES ? '  ⚠ over 150 KB' : ''

  console.log(
    `  ✓ ${path.relative(ROOT, destination)} — ${metadata.width}×${metadata.height}, ${kb} KB (WebP q${quality})${warning}`,
  )

  return buffer.length > MAX_BYTES
}

/* ── Main ───────────────────────────────────────────────────────────────────── */
async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true })

  console.log(`\nCapturing ${selected.length} project screenshot(s) → public/projects/\n`)

  let browser = null
  let hasFailures = false
  let hasOversize = false

  try {
    browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] })
  } catch (error) {
    console.warn('Could not launch Chromium — Playwright fallbacks will be used.')
    console.warn(`  ${String(error?.message ?? error).split('\n')[0]}`)
    console.warn('  Tip: run `npx playwright install chromium` and try again.\n')
  }

  for (const target of selected) {
    console.log(`▸ ${target.id} — ${target.url}`)

    let buffer = null
    let source = ''

    // 1) Real browser capture
    if (browser) {
      try {
        buffer = await captureDirect(browser, target)
        source = 'Playwright'
      } catch (error) {
        console.warn(`  ↳ direct capture failed: ${String(error?.message ?? error).split('\n')[0]}`)
      }
    }

    // 2) Fallback: screenshot service for live sites, generated card for Linux App
    if (!buffer) {
      if (target.id === 'linux-app') {
        buffer = await buildPlaceholderBuffer()
        source = 'generated placeholder'
      } else {
        try {
          buffer = await captureWithScreenshotService(target)
          source = 'thum.io'
        } catch (error) {
          console.warn(`  ↳ screenshot service failed: ${String(error?.message ?? error).split('\n')[0]}`)
        }
      }
    }

    if (!buffer) {
      hasFailures = true
      console.error(`  ✗ ${target.id}: no screenshot could be captured — existing file (if any) was kept.`)
      continue
    }

    try {
      const oversize = await saveTargetImage(target.id, buffer)
      hasOversize = hasOversize || oversize
      console.log(`    source: ${source}`)
    } catch (error) {
      hasFailures = true
      console.error(`  ✗ ${target.id}: could not encode/save image — ${String(error?.message ?? error).split('\n')[0]}`)
    }
  }

  if (browser) await browser.close()

  console.log('')

  if (hasFailures) {
    console.error('Some screenshots failed. The site(s) may be offline — re-run `npm run capture` later.')
    process.exitCode = 1
  } else if (hasOversize) {
    console.warn('Capture finished, but at least one file is still above 150 KB.')
  } else {
    console.log('All screenshots are ready in public/projects/. ✨')
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
