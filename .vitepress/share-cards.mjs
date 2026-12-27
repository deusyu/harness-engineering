// 只在静态构建中加载绘图库。所有资源来自主题和锁定的 npm 包，不访问字体服务。
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { SITE_HOST, assertContentFile, buildModel } from './sidebar.mjs'
import { homeCopy, recommendations } from './theme/home-copy.mjs'
import { computeHomeData, recommendationFile } from './theme/home-data.mjs'
import { editionOf, editions } from './editions.mjs'
import { copy } from './edition-copy.mjs'
import { fitTitle } from './card-title.mjs'

const ink = '#18263a', blue = '#48698b', muted = '#46596d'
const require = createRequire(import.meta.url)
const domain = new URL(SITE_HOST).hostname
const plain = (value) => String(value ?? '').trim().replace(/\s+/g, ' ')

export async function createPainter() {
  const { createCanvas, loadImage, GlobalFonts } = await import('@napi-rs/canvas')
  for (const [family, name] of [['Book', 'noto-serif-sc'], ['Body', 'noto-sans-sc'],
    ['Mincho', 'noto-serif-jp'], ['Myeongjo', 'noto-serif-kr']]) {
    const dir = path.join(path.dirname(require.resolve('@fontsource-variable/' + name)), 'files')
    for (const file of fs.readdirSync(dir).sort()) {
      if (!file.endsWith('.woff2')) continue
      if (!GlobalFonts.registerFromPath(path.join(dir, file), family)) throw new Error('Cannot load ' + file)
    }
  }

  const sail = await loadImage(fs.readFileSync(assertContentFile('.vitepress/theme/sail.webp')))
  const canvas = createCanvas(1200, 630)
  const ctx = canvas.getContext('2d')
  let book = 'Book'
  ctx.imageSmoothingQuality = 'high'

  function font(size, weight = 600, tracking = size * .022, face = book) {
    ctx.font = weight + ' ' + size + 'px ' + face
    ctx.letterSpacing = tracking + 'px'
  }
  const measure = (s, size) => {
    font(size)
    return ctx.measureText(s).width
  }
  function draw(text, center, color = ink, x = 600, align = 'center') {
    ctx.textAlign = align
    ctx.fillStyle = color
    const m = ctx.measureText(text)
    if (m.width > 1064) throw new Error('Share card text overflows: ' + text)
    ctx.fillText(text, x, center + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  }

  function header(brand) {
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 1200, 630)
    // 与主题导航使用同一缰绳轮廓，保留 favicon 原文件。
    ctx.save()
    ctx.translate(61, 40)
    ctx.scale(.82, .82)
    ctx.lineCap = 'round'
    ctx.fillStyle = ctx.strokeStyle = ink
    ctx.beginPath()
    ctx.arc(16, 44, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(16, 44)
    ctx.bezierCurveTo(26, 20, 40, 18, 50, 28)
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(50, 28)
    ctx.lineTo(41, 26.5)
    ctx.moveTo(50, 28)
    ctx.lineTo(46.5, 36)
    ctx.strokeStyle = blue
    ctx.lineWidth = 4.5
    ctx.stroke()
    ctx.restore()
    font(30, 600, 1)
    draw(brand, 68, ink, 119, 'left')
    font(24, 400, 1)
    draw(domain, 68, muted, 1132, 'right')
  }

  function seascape(height) {
    // 与 B3 一致的取景，不拉伸帆船。长标题只收窄图高，保留画面下缘。
    const crop = sail.width * height / 1064
    ctx.drawImage(sail, 0, (sail.height - crop) * .73, sail.width, crop, 68, 567 - height, 1064, height)
  }

  return ({ home, title, label, summary = '', locale = 'root' }) => {
    book = ({ ja: 'Mincho', ko: 'Myeongjo' })[locale] ?? 'Book'
    ctx.lang = editions[locale].lang
    header(locale === 'root' ? '驭缰工程' : 'Harness Engineering')
    let layout
    if (home) {
      font(32, 400, 5)
      draw(label, 141, blue)
      font(73, 600, 3)
      draw(title, 230)
      seascape(252)
      layout = { lines: [title], size: 73, label }
    } else {
      // 概念页的英文对照名放进眉题，正文标题与推荐导读保留独立层级。
      const bilingual = title.match(/^(.+?)（([a-zA-Z][a-zA-Z :&-]+)）$/u)
      font(25, 500, 1.8)
      if (bilingual && ctx.measureText(label + '  ·  ' + bilingual[2]).width <= 980) {
        label += '  ·  ' + bilingual[2]
        title = bilingual[1]
      }
      const { lines, size } = fitTitle(title, measure)
      // 只排得下完整句子才显示摘要，不将半截段落硬塞进卡片。
      font(28, 400, .3, locale === 'root' ? 'Body' : book)
      const first = summary.match(/^.*?[。！？!?](?:[”」》])?/u)?.[0] ?? summary
      const excerpt = lines.length === 1 && first !== title && ctx.measureText(first).width <= 1000 ? first : ''
      layout = { lines, size, label, excerpt }
      const [kicker, top, step, height] = lines.length === 3 ? [125, 189, 65, 188]
        : lines.length === 2 ? [126, 197, 79, 225]
        : excerpt ? [132, 210, 0, 228] : [147, 226, 0, 250]
      font(25, 500, 1.8)
      draw(label, kicker, blue)
      font(size)
      lines.forEach((line, i) => draw(line, top + step * i))
      if (excerpt) {
        font(28, 400, .3, locale === 'root' ? 'Body' : book)
        draw(excerpt, 286, muted)
      }
      seascape(height)
    }
    return { png: canvas.toBuffer('image/png'), layout }
  }
}

export function createShareCards() {
  const { hero } = homeCopy(computeHomeData())
  const home = { home: true, title: hero.titleLead + hero.titleEm, label: hero.kicker }
  const fallback = { url: SITE_HOST + '/og.png', alt: hero.titleBrand + ' · ' + home.title }
  const sections = new Map(buildModel().map(section => [section.en.toLowerCase(), section.text]))
  const images = new Map()
  let painter

  function article({ relativePath: file, title, frontmatter: fm }) {
    const locale = editionOf(file)
    const num = path.basename(file).match(/^(\d{1,3})-/)?.[1]
    const section = /-translation\.md$/.test(file) ? '译文' : sections.get(file.split('/')[0])
    const sectionLabel = locale === 'root' ? section ?? hero.kicker
      : copy[locale][file.split('/')[1]] ?? editions[locale].name
    const label = [sectionLabel, num].filter(Boolean).join('  ·  ')
    const item = recommendations.find(r => recommendationFile(r.href) === file)
    const summary = [item?.excerpt, fm.description, fm.summary, fm.sourceSummary]
      .find(s => typeof s === 'string' && s.trim())
    return { title: plain(title), locale, label, summary: plain(summary) }
  }

  return {
    fallback,
    async render(page) {
      const file = page.relativePath
      const data = file === 'index.md' ? home : article(page)
      painter ??= createPainter()
      const { png, layout } = (await painter)(data)
      const name = createHash('sha256').update(png).digest('hex').slice(0, 16) + '.png'
      images.set(file, { name, png })
      const brand = editionOf(file) === 'root' ? '驭缰工程' : 'Harness Engineering'
      // Layout may fold whitespace. Keep the full title, including Japanese ideographic spaces, in both alt tags.
      const alt = data.home ? fallback.alt : [brand, plain(data.label), page.title].join(' · ')
      return { url: SITE_HOST + '/og/' + name, alt, layout }
    },
    write(out, published) {
      const dir = path.join(out, 'og')
      fs.mkdirSync(dir, { recursive: true })
      for (const { file } of published) {
        const image = images.get(file)
        if (!image) throw new Error('Share card missing: ' + file)
        fs.writeFileSync(path.join(dir, image.name), image.png)
        if (file === 'index.md') fs.writeFileSync(path.join(out, 'og.png'), image.png)
      }
    },
  }
}
