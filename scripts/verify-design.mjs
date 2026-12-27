#!/usr/bin/env node
// 渲染后的版式检查：在真实 Chrome 里打开构建产物，逐页逐宽度测量并截图。
// 静态规则由 check-design-tokens.mjs 管；这里只管「画出来之后才看得见」的问题。
//
//   npm run docs:build && npm run docs:verify:design
//   node scripts/verify-design.mjs --page concepts/02-mechanical-enforcement --out output/design-check
//   node scripts/verify-design.mjs --dist /path/to/other/dist     对比改动前后时用
//
// 机器能判定的（溢出、对齐、字号下限、触控高度、行长）在这里报错；
// 层级、留白节奏和整体观感必须由人或智能体打开截图看，脚本不替它下结论。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { labFor } from '../.vitepress/article-labs.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { values: args } = parseArgs({
  options: {
    dist: { type: 'string', default: '.vitepress/dist' },
    out: { type: 'string', default: 'output/design-check' },
    page: { type: 'string', multiple: true },
  },
})

// 首页、含随文实验的概念页、含表格与代码的长文，覆盖三种版式。
// 首页写成 index 或空串都算同一页：否则截图会另存一份，看图的人会对着旧的 home-*.png 验收。
const PAGES = (args.page ?? ['', 'concepts/02-mechanical-enforcement', 'works/pi-what-is-a-harness-translation'])
  .map((page) => (page === 'index' ? '' : page))
// 720 和 900 落在断点之间：只看断点两端，会漏掉区间里的退步。1280 是三栏同时出现的最窄宽度，最挤。
const WIDTHS = [320, 390, 720, 768, 900, 1024, 1280, 1440]
const MIN_FONT = 12
const MIN_TOUCH = 44
const MAX_LINE = 46 // 中文每行字数上限

const out = path.resolve(ROOT, args.out)
fs.mkdirSync(out, { recursive: true })
const server = await preview({
  root: ROOT,
  configFile: false,
  logLevel: 'error',
  build: { outDir: path.resolve(ROOT, args.dist) },
  preview: { host: '127.0.0.1', port: 0 },
})
const browser = await chromium.launch({ channel: 'chrome' })
const problems = []

/** 在页面里执行。只返回可序列化的测量结果。 */
function measure({ minFont, minTouch, maxLine, mobile }) {
  const found = []
  const name = (el) => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] : ''
    return el.tagName.toLowerCase() + (cls ? '.' + cls : '') + ` "${(el.textContent || el.ariaLabel || '').trim().slice(0, 14)}"`
  }
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getClientRects().length > 0
  const root = document.documentElement
  if (root.scrollWidth > root.clientWidth) found.push(`横向溢出 ${root.scrollWidth - root.clientWidth}px`)

  const small = new Map()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement
    if (!walker.currentNode.data.trim() || el.closest('svg, script, style, .visually-hidden, .ha-sr') || !visible(el)) continue
    const size = parseFloat(getComputedStyle(el).fontSize)
    if (size < minFont) small.set(name(el), size)
  }
  for (const [el, size] of small) found.push(`字号 ${size}px 低于 ${minFont}px：${el}`)

  // 同一版心里的块必须共用一条左边线；缩进只用来表达从属关系。
  const edges = (label, selector) => {
    const lefts = new Map()
    for (const el of document.querySelectorAll(selector)) {
      if (!visible(el)) continue
      const x = Math.round(el.getBoundingClientRect().left)
      if (!lefts.has(x)) lefts.set(x, name(el))
    }
    if (lefts.size > 1 && Math.max(...lefts.keys()) - Math.min(...lefts.keys()) > 1)
      found.push(`${label}左边线不齐：${[...lefts].map(([x, el]) => `${x}px ${el}`).join(' / ')}`)
  }
  edges('首页章节', '.ha .reading, .ha .ha-sec, .ha .ha-band-in')
  edges('正文', '.book-head, .vp-doc > div > :is(h1, h2, h3, p, table, blockquote, div[class*=language-], .article-lab)')

  for (const p of document.querySelectorAll('.vp-doc > div > p')) {
    if (!visible(p)) continue
    const chars = p.getBoundingClientRect().width / parseFloat(getComputedStyle(p).fontSize)
    if (chars > maxLine) {
      found.push(`行长 ${chars.toFixed(0)} 字，超过 ${maxLine} 字`)
      break
    }
  }

  if (mobile)
    for (const el of document.querySelectorAll('button, [role=button], .VPNavBarTitle a, .VPLocalNav a, .pager-link')) {
      if (!visible(el) || el.closest('.vp-doc div[class*=language-]')) continue
      const box = el.getBoundingClientRect()
      if (box.height < minTouch - 0.5) found.push(`触控高度 ${box.height.toFixed(0)}px 低于 ${minTouch}px：${name(el)}`)
    }
  return found
}

/** 展开随文实验（默认收起，收起时量不到里面），再滚一遍全页，让懒加载的图片就位。 */
async function settle(page, route) {
  const lab = labFor(route)
  if (lab) {
    const root = page.locator('#' + lab.id)
    if (!(await root.locator('.lab-content').count())) await root.locator('.lab-toggle').click()
    await root.locator('.lab-content').waitFor()
  }
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((done) => setTimeout(done, 40))
    }
    scrollTo({ top: 0, behavior: 'instant' })
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
    await document.fonts.ready
  })
}

async function shoot(page, file, fullPage) {
  await page.screenshot({ path: path.join(out, file), fullPage, animations: 'disabled' })
}

try {
  const base = server.resolvedUrls.local[0]
  for (const route of PAGES) {
    const slug = route ? route.replace(/\W+/g, '-') : 'home'
    for (const width of WIDTHS) {
      for (const colorScheme of ['light', 'dark']) {
        const mobile = width < 768
        const page = await browser.newPage({ locale: 'zh-CN',
          viewport: { width, height: 900 }, colorScheme, reducedMotion: 'reduce', isMobile: mobile, hasTouch: mobile,
        })
        await page.goto(base + route, { waitUntil: 'networkidle' })
        page.setDefaultTimeout(8000)
        await settle(page, route)
        const where = `${slug} · ${width}px · ${colorScheme}`
        const found = await page.evaluate(measure, { minFont: MIN_FONT, minTouch: MIN_TOUCH, maxLine: MAX_LINE, mobile })
        problems.push(...found.map((f) => `${where}：${f}`))
        // 深色只换颜色、不换尺寸，留手机和桌面两张就够看。
        if (colorScheme === 'light' || width === 390 || width === 1440)
          await shoot(page, `${slug}-${width}-${colorScheme}.png`, true)
        await page.close()
      }
    }
  }
  // 搜索弹层与宋体正文不在默认视图里，单独各拍一张。
  for (const width of [390, 1440]) {
    const mobile = width < 768
    const page = await browser.newPage({ locale: 'zh-CN', viewport: { width, height: 900 }, reducedMotion: 'reduce', isMobile: mobile, hasTouch: mobile })
    await page.goto(base + PAGES.at(-1) + '?font=serif', { waitUntil: 'networkidle' })
    await shoot(page, `serif-${width}.png`, false)
    await page.locator('.DocSearch-Button').first().click()
    await page.locator('.search-input').fill('harness')
    await page.locator('.VPLocalSearchBox .result').first().waitFor()
    await shoot(page, `search-${width}.png`, false)
    await page.close()
  }
} finally {
  await browser.close()
  server.httpServer.close()
}

console.log(`截图：${path.relative(process.cwd(), out) || out}`)
if (problems.length) {
  // 同一问题会在多个宽度和配色下重复出现，合并后更好读。
  const grouped = new Map()
  for (const p of problems) {
    const [where, message] = [p.slice(0, p.indexOf('：')), p.slice(p.indexOf('：') + 1)]
    grouped.set(message, [...(grouped.get(message) ?? []), where])
  }
  for (const [message, where] of grouped) console.error(`✗ ${message}\n    ${where.join('\n    ')}`)
  process.exit(1)
}
console.log(`✓ ${PAGES.length} 页 × ${WIDTHS.length} 个宽度 × 明暗两色：无溢出，左边线对齐，字号、触控高度和行长达标`)
