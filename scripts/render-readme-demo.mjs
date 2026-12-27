#!/usr/bin/env node
// From the project root after npm ci, with Playwright Chromium, ffmpeg and ffprobe:
// node scripts/render-readme-demo.mjs
// Build the real article, then record its C10 component offline. No Git commands are run by the demo.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { motion } from '../.vitepress/theme/c10/motion.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const out = join(root, 'assets/readme')
const read = name => readFileSync(join(root, name), 'utf8')
const fps = 12, seconds = motion.duration / 1000
const formats = {
  wide:   { width: 800, height: 450, suffix: '' },
  narrow: { width: 400, height: 574, suffix: '-mobile' }
}
assert(seconds >= 8 && seconds <= 12 && Number.isInteger(seconds * fps))
if (!process.argv.includes('--use-dist')) {
  execFileSync('npm', ['run', 'docs:build'], { cwd: root, stdio: 'inherit' })
}
const overview = read('.vitepress/dist/concepts/00-overview.html')
const fragment = overview.match(/<section id="c10"[^>]*>[\s\S]*?<\/section>/)?.[0]
assert(fragment, 'Build the current overview before recording C10')
const css = read('.vitepress/theme/custom.css') + read('.vitepress/theme/c10/guard.css')
const moduleUrl = name => 'data:text/javascript;base64,' +
  Buffer.from(read('.vitepress/theme/c10/' + name + '.mjs')).toString('base64')

// Replace text only in the detached recording. The website and timeline stay shared.
const english = {
  '漏了一张图，能提交吗？': 'Can you commit with a missing image?',
  '反馈回路': 'Feedback loop', '译文节选': 'Translated excerpt',
  '智能体根据检查结果，修正下一步行动。': 'The agent uses feedback to adjust its next step.',
  '执行': 'Act', '检查': 'Check', '修正': 'Revise',
  '图 1　执行、检查与修正': 'Figure 1. Act, check, revise',
  '提交前': 'Before commit', '译文写好了': 'Translation ready',
  '文中引用了图 1，': 'The text cites Figure 1,', '图片却没放进仓库。': 'but the file is missing.',
  '提交译文': 'Commit translation',
  '配图检查': 'Image check', '提交被拦下': 'Commit blocked',
  '找不到图片文件': 'File not found', '补回原图': 'Restore image',
  '维护者操作': 'Maintainer', '把文件放回': 'Saving to',
  '维护者已补图': 'Image restored', '复检通过': 'Check passed',
  '图 1 已恢复，可以提交了。': 'Figure 1 is back.\nReady to commit.',
  '本例已启用提交前检查': 'Hook enabled for this example'
}

// Size the type for the narrower GitHub column, keeping the two-to-one split.
const frameCss = `
  :root.dark { --he-paper: #0d1117 }
  body { margin: 0; height: 100vh; display: grid; place-items: center; background: var(--he-paper) }
  #c10 { width: calc(100% - 2 * var(--space-32)); margin: 0; padding: 0; border: none }
  @media (max-width: 767px) {
    #c10 { width: calc(100% - 2 * var(--space-8)) }
    #c10 .c10-heading { align-items: center; justify-content: center; text-align: center }
    #c10 .c10-heading h3 { font-size: var(--type-22); text-wrap: balance }
    #c10 .c10-paper p, #c10 .c10-index, #c10 .c10-caption { font-size: var(--type-15) }
    #c10 .c10-entry p, #c10 .c10-action, #c10 .c10-entry code { font-size: var(--type-17) }
    #c10 .c10-entry h4 { font-size: var(--type-22) }
    #c10 .c10-entry p br { display: inline }
    #c10 .c10-baseline { font-size: var(--type-14) }
  }
  @media (min-width: 768px) {
    #c10 .c10-heading h3 { font-size: 28px }
    #c10 .c10-heading h3 em, #c10 .c10-paper h4 { font-size: var(--type-22) }
    #c10 .c10-story { grid-template-columns: minmax(0,2fr) minmax(0,1fr); gap: var(--space-40) }
    #c10 .c10-entry h4 { font-size: var(--type-24) }
    #c10 .c10-index, #c10 .c10-paper p, #c10 .c10-caption, #c10 .c10-baseline,
    #c10 .c10-entry code, #c10 .c10-empty code { font-size: var(--type-17) }
    #c10 .c10-article-header span { font-size: var(--type-15) }
    #c10 .c10-entry p, #c10 .c10-entry .c10-action, #c10 .c10-index i { font-size: var(--type-18) }
    #c10 .c10-paper { padding: var(--space-16) var(--space-20) }
    #c10 .c10-figure { height: auto; aspect-ratio: 350 / 118 }
    #c10 .c10-empty svg { width: 56px; height: 42px }
    #c10 .c10-baseline { margin-top: var(--space-16) }
    #c10 .c10-file { font-size: var(--type-17) }
    #c10 .c10-file-source { width: 152px }
  }
  #c10 .c10-success p { white-space: pre-line }
`

async function record(browser, lang, theme, format, tmp) {
  const { width, height, suffix } = format
  const name = 'c10-' + lang + '-' + theme + suffix
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: 2, colorScheme: theme, offline: true
  })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.setContent(`<!doctype html><html lang="${lang}" class="${theme}">
    <meta charset="utf-8"><style>${css}\n${frameCss}</style><body>${fragment}</body></html>`)
  await page.evaluate(async ({ lang, english, player, animator }) => {
    const root = document.querySelector('#c10')
    root.querySelector('.c10-access').remove()
    root.querySelector('nav').hidden = true
    if (lang === 'en') {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const key = walker.currentNode.data.trim()
        if (Object.hasOwn(english, key)) {
          walker.currentNode.data = walker.currentNode.data.replace(key, english[key])
        }
      }
      root.querySelector('.c10-fixing h4').textContent = 'Restoring image'
      const untranslated = root.innerText.match(/[\p{Script=Han}]+/gu)
      if (untranslated) throw Error('Translate new C10 copy: ' + untranslated.join(', '))
    }
    await document.fonts.ready
    window.__DEMO_CAPTURE__ = true
    const [{ createProductDemo }, { mountGuard }] = await Promise.all([import(player), import(animator)])
    mountGuard(root, createProductDemo)
    const rect = root.getBoundingClientRect()
    if (rect.top < 0 || rect.bottom > innerHeight || document.body.scrollWidth > innerWidth ||
      [...root.querySelectorAll('.c10-entry, .c10-paper, .c10-heading')].some(el => el.scrollWidth > el.clientWidth + 1)) {
      throw Error('C10 text exceeds its recording frame')
    }
  }, { lang, english, player: moduleUrl('player'), animator: moduleUrl('motion') })
  async function shot(ms) {
    await page.evaluate(time => window.demoTimeline.seek(time), ms)
    const png = await page.screenshot()
    assert.deepEqual(errors, [])
    return png
  }
  const first = await shot(0)
  const stops = []
  for (const ms of motion.stops) stops.push(await shot(ms))
  assert(!stops[0].equals(stops[1]) && !stops[1].equals(stops[2]))
  assert(first.equals(await shot(motion.duration)), 'The loop must return to frame zero')
  writeFileSync(join(tmp, name + '.png'), stops.at(-1))
  if (!process.argv.includes('--stills')) {
    for (let i=0; i<seconds*fps; i++) {
      writeFileSync(join(tmp, String(i).padStart(4,'0') + '.png'), await shot(i*1000/fps))
    }
    encode(tmp, name, format)
  }
  await page.close()
  console.log(name, 'OK')
}

function encode(tmp, name, format) {
  const width = 800, height = width * format.height / format.width
  const file = name + '.gif'
  const scale = `scale=${width}:${height}:flags=lanczos`
  const ffmpeg = (...args) => execFileSync('ffmpeg', [
    '-nostdin','-v','error','-y','-framerate',String(fps),'-i','%04d.png',...args
  ], { cwd: tmp, stdio: 'inherit' })
  ffmpeg('-vf',scale+',palettegen','-frames:v','1','palette.png')
  ffmpeg('-i','palette.png','-filter_complex',`[0:v]${scale}[a];[a][1:v]paletteuse=dither=none`,'-loop','0',file)
  const gif = readFileSync(join(tmp, file))
  const {streams} = JSON.parse(execFileSync('ffprobe', [
    '-v','error','-count_frames','-show_streams','-of','json',file
  ], { cwd: tmp }))
  assert.equal(streams.length,1)
  const [s] = streams
  assert(s.codec_name === 'gif' && s.width === width && s.height === height)
  assert(+s.nb_read_frames === fps*seconds && Math.abs(+s.duration - seconds) < .02)
  assert(gif.length < 5_000_000 && gif.includes(Buffer.from('NETSCAPE2.0\x03\x01\x00\x00\x00')))
}

mkdirSync(out,{recursive:true})
const tmp = mkdtempSync(join(out,'.capture-'))
const browser = await chromium.launch({ headless: true })
try {
  const variants = ['zh','en'].flatMap(lang => ['light','dark'].map(theme => [lang,theme]))
  const targets = process.argv.includes('--mobile-only') ? [formats.narrow] : Object.values(formats)
  for (const format of targets) {
    for (const [lang,theme] of variants) await record(browser, lang, theme, format, tmp)
  }
  for (const format of targets) {
    for (const [lang,theme] of variants) {
      for (const ext of process.argv.includes('--stills') ? ['png'] : ['png','gif']) {
        const file = `c10-${lang}-${theme}${format.suffix}.${ext}`
        renameSync(join(tmp,file),join(out,file))
      }
    }
  }
} finally {
  await browser.close()
  rmSync(tmp,{recursive:true,force:true})
}
