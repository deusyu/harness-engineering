/**
 * 构建产物契约校验（C14 在产物侧的延伸）：
 *
 *   1. 页面一一对应：dist 中的 .html 页面集合与发布页面模型
 *      （sidebar.mjs collectPublishedPages）完全一致。多出的页面意味着源目录
 *      泄露（例如某个本地目录忘了进 srcExclude），缺失意味着构建不完整。
 *   2. 机器可读副本：每个页面都有同路径 .md 副本（llms.txt 对外承诺的
 *      「URL + .md」契约，首页对应 /index.md）。
 *   3. 副本自足：.md 副本内的相对图片与相对 .md 链接必须在 dist 内可达
 *      ——改写管线漏掉的断链在这里现形。
 *   4. dist 内不得存在任何 symlink（防止上传产物间接携带仓库外文件）。
 *   5. 智能体出口存在：llms.txt / llms-full.txt / feed.xml / sitemap.xml。
 *   6. 正式主题直接出现在静态页面中，首页推荐和机器可读副本一致，产物不含预览控件。
 *   7. 分享图元数据、文件指纹和 PNG 尺寸一致，/og.png 保留首页图片的兼容副本。
 *   8. 各页简介完整且唯一，译文目录和原作出处在 HTML、Markdown、合订本里一致。
 *
 * 用法：npm run docs:build && node scripts/verify-dist.mjs
 * CI 在 build 与 upload 之间调用；任何断言失败都以非零码阻断部署。
 */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { computeHomeData } from '../.vitepress/theme/home-data.mjs'
import { homeCopy } from '../.vitepress/theme/home-copy.mjs'
import { labFor } from '../.vitepress/article-labs.mjs'
import { c10Copy } from '../.vitepress/theme/c10/copy.mjs'
import { editions, editionOf, alternatePaths, routeOf, originalFile } from '../.vitepress/editions.mjs'
import { pageDescriptions } from '../.vitepress/descriptions.mjs'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const { collectPages, collectPublishedPages, SITE_HOST } = await import(
  new URL('../.vitepress/sidebar.mjs', import.meta.url).href
)
// 独立解析路径：校验器用 VitePress 自带的 markdown 渲染器（生产站点同款）提取
// 副本里的链接，与构建期改写器（sidebar.mjs mapMarkdownLinks 的正则）不共享
// 实现——改写器的解析盲区会在这里以断链形式现形，而不是被同一套盲区放行。
const { createMarkdownRenderer } = await import('vitepress')

const DIST = path.resolve(HERE, '../.vitepress/dist')
if (!fs.existsSync(DIST)) {
  console.error('verify-dist: .vitepress/dist not found — run `npm run docs:build` first')
  process.exit(1)
}

const problems = []
const pages = collectPublishedPages()
const published = new Set(pages.map(p => p.file))
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8')
const htmlOf = (p) => p.file.replace(/\.md$/, '.html')
const mdOf = (p) => p.file

const expected = new Set(pages.map(htmlOf))
expected.add('404.html')

const actual = []
const symlinks = []
const previewOnly = /\bpreview-control\b|(?:\?|&(?:amp;)?)ui=sea-3\b/
const walk = (dir) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name)
    if (ent.isSymbolicLink()) {
      symlinks.push(path.relative(DIST, abs))
      continue
    }
    if (ent.isDirectory()) walk(abs)
    else if (ent.name.endsWith('.html')) actual.push(path.relative(DIST, abs))
    else if (/\.(js|css)$/.test(ent.name) && previewOnly.test(fs.readFileSync(abs, 'utf8'))) {
      problems.push(`local design preview leaked into ${path.relative(DIST, abs)}`)
    }
  }
}
walk(DIST)

for (const s of symlinks) problems.push(`symlink in dist (would upload external content): ${s}`)

const actualSet = new Set(actual)
for (const h of actual) {
  if (!expected.has(h)) problems.push(`unexpected page in dist (source leak?): ${h}`)
}
for (const h of expected) {
  if (h !== '404.html' && !actualSet.has(h)) problems.push(`page missing from dist: ${h}`)
}

const MD = await createMarkdownRenderer(path.resolve(HERE, '..'))
const descriptions = new Map()
const translations = pages.filter(p => /^works\/[^/]+-translation\.md$/.test(p.file))
const llmsFullPath = path.join(DIST, 'llms-full.txt')
const full = fs.existsSync(llmsFullPath) ? fs.readFileSync(llmsFullPath, 'utf8') : ''
const chapters = new Map(full.split(/\n\n---\ntitle: /).slice(1).map(chunk => {
  const [, url, content] = chunk.split(/\nurl: (\S+)\n---\n\n/, 3)
  return [url, content]
}))
for (const file of Object.keys(pageDescriptions)) {
  if (!pages.some(p => p.file === file)) problems.push(`stale page description: ${file}`)
}

// 直接读 SSR 结果，避免内联脚本中的页面数据被误认成可见的正文。附属页不强制带阅读工具。
const articles = new Set(Object.keys(editions).flatMap(collectPages).map(htmlOf))
const mdFile = path.join(DIST, 'index.md')
const homeMd = fs.existsSync(mdFile)
  ? fs.readFileSync(mdFile, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\s*/, '').trim()
  : ''
for (const file of actual) {
  const source = fs.readFileSync(path.join(DIST, file), 'utf8')
  const html = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  if (previewOnly.test(source)) problems.push(`local design preview leaked into ${file}`)
  checkHead(file, source, html)
  if (articles.has(file)) {
    if (!/class="[^"]*\bbook-head\b/.test(html)) problems.push(`reader missing from static article: ${file}`)
    if (html.match(/<h1\b/g)?.length !== 1) problems.push(`expected a single static article title: ${file}`)
  }
  const lab = labFor(file)
  if (lab && (html.split(`id="${lab.id}"`).length !== 2 || !html.includes(MD.utils.escapeHtml(lab.question)))) {
    problems.push(`missing or duplicated localized experiment #${lab.id} in ${file}`)
  }
  if (originalFile(file) === 'concepts/00-overview.html') {
    const { title, summary } = c10Copy[editionOf(file)]
    if (html.match(/id="c10"/g)?.length !== 1 || !html.includes(title) || !html.includes(summary)) {
      problems.push('missing localized C10 demo or accessible summary in ' + file)
    }
  }
  if (file === 'index.html') checkHome(source, html)
}

function checkHead(file, source, html) {
  // 只查静态 head，排除正文示例和内联页面数据。
  const tags = html.split('</head>', 1)[0].match(/<meta\b[^>]*>/gi) ?? []
  const meta = (key) => {
    const attr = key.startsWith('og:') ? 'property' : 'name'
    const matches = tags.filter((tag) => tag.includes(` ${attr}="${key}"`))
    const value = matches[0]?.match(/\scontent="([^"]*)"/)?.[1] ?? ''
    if (matches.length !== 1 || !value.trim()) problems.push(`expected one nonempty ${key} in ${file}`)
    return value
  }
  const image = meta('og:image')
  if (meta('og:image:type') !== 'image/png' ||
      !tags.find(tag => tag.includes('property="og:image'))?.includes('property="og:image"')) {
    problems.push(`og:image must precede its PNG attributes in ${file}`)
  }
  if (image !== meta('twitter:image')) problems.push(`share image URLs disagree in ${file}`)
  const alt = meta('og:image:alt')
  if (alt !== meta('twitter:image:alt')) problems.push(`share image alt texts disagree in ${file}`)
  if (meta('og:image:width') !== '1200' || meta('og:image:height') !== '630') {
    problems.push(`incorrect share image dimensions in ${file}`)
  }
  const head = source.split('</head>', 1)[0]
  const schemas = []
  for (const [, json] of head.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(json)
      schemas.push(data)
      if (data.image !== image) problems.push(`JSON-LD image mismatch in ${file}`)
    } catch {
      problems.push(`invalid JSON-LD in ${file}`)
    }
  }

  if (file === '404.html') {
    if (image !== `${SITE_HOST}/og.png`) problems.push('404 must use the homepage share image')
    return
  }
  const description = MD.utils.unescapeAll(meta('description'))
  if (description !== MD.utils.unescapeAll(meta('og:description')) ||
      schemas.some(data => data.description !== description)) {
    problems.push(`truncated or inconsistent description: ${file}`)
  }
  if (descriptions.has(description)) problems.push(`same description in ${descriptions.get(description)} and ${file}`)
  descriptions.set(description, file)
  const url = meta('og:url')
  const manuscript = file.replace(/\.html$/, '.md')
  const markdown = SITE_HOST + '/' + encodeURI(manuscript)
  const { lang, og } = editions[editionOf(manuscript)]
  const variants = alternatePaths(manuscript, published)
  if (!head.includes(`<html lang="${lang}"`) || meta('og:locale') !== og ||
      schemas.some(s => s.inLanguage !== lang) || url !== SITE_HOST + encodeURI(routeOf(manuscript)) ||
      !sitemap.includes(`<loc>${url}</loc>`)) problems.push(`incorrect locale or URL in ${file}`)
  const alternates = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
  const expected = Object.keys(variants).length > 1
    ? [...Object.entries(variants).map(([key, href]) => [editions[key].lang, SITE_HOST + href]),
       ['x-default', SITE_HOST + variants.root]] : []
  if (alternates.length !== expected.length ||
      expected.some(([tag, href]) => !alternates.some(([, t, h]) => t === tag && h === href))) {
    problems.push(`language alternates do not match available editions in ${file}`)
  }
  if (editionOf(manuscript) !== 'root') {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? ''
    if (file.endsWith('/index.html')) {
      const entries = collectPages(editionOf(manuscript))
      const labs = entries.map(({ file }) => labFor(file)).filter(Boolean)
      if (labs.some(lab => !html.includes(`href="/${lab.route}#${lab.id}"`))) {
        problems.push(`missing localized experiment link in ${file}`)
      }
      if (!entries.length || !html.includes('class="seascape"') ||
          (html.match(/class="reading-row"/g) ?? []).length !== entries.length ||
          entries.some(p => !html.includes(`href="${p.link}" class="reading-row"`) ||
            !chapters.get(url)?.includes(`](${SITE_HOST}${p.link})`))) {
        problems.push(`localized cover or reading list missing in ${file}`)
      }
    } else {
      if (!schemas.some(s => s.translationOfWork?.url === SITE_HOST + variants.root)) {
        problems.push(`missing original article in ${file}`)
      }
      if (main.replace(/<code\b[^>]*>[\s\S]*?<\/code>/g, '').includes('**')) {
        problems.push(`unrendered bold delimiters in ${file}`)
      }
    }
  }
  if (!head.includes(`rel="canonical" href="${url}"`) ||
      !head.includes(`rel="alternate" type="text/markdown" href="${markdown}"`)) {
    problems.push(`canonical or Markdown URL mismatch in ${file}`)
  }
  const article = schemas.find(data => data['@type'] === 'Article')
  if (meta('og:type') === 'article' && (!article?.author || article.url !== url)) {
    problems.push(`incomplete Article metadata: ${file}`)
  }
  if (file === 'works/translations.html' || translations.some(p => htmlOf(p) === file)) {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? ''
    checkTranslation(file, main, article, chapters.get(url) ?? '')
  }
  if (file !== 'index.html') {
    const title = meta('og:title').replace(/ \| Harness Engineering$/, '')
    if (!alt.includes(title)) problems.push(`share image alt missing full title in ${file}`)
  }
  const rel = image.startsWith(`${SITE_HOST}/`) ? image.slice(SITE_HOST.length + 1) : ''
  const hash = rel.match(/^og\/([0-9a-f]{16})\.png$/)?.[1]
  if (!hash) {
    problems.push(`invalid share image URL in ${file}: ${image}`)
    return
  }
  if (symlinks.includes('og') || symlinks.includes(rel)) return // walk 已报错，不读取链接目标
  const target = path.join(DIST, rel)
  if (!fs.lstatSync(target, { throwIfNoEntry: false })?.isFile()) {
    problems.push(`missing share image for ${file}: ${rel}`)
    return
  }
  const bytes = fs.readFileSync(target)
  // PNG 文件签名、首个 IHDR 块的长度与类型、宽高。
  if (bytes.length < 33 || bytes.toString('hex', 0, 16) !== '89504e470d0a1a0a0000000d49484452' ||
      bytes.readUInt32BE(16) !== 1200 || bytes.readUInt32BE(20) !== 630) {
    problems.push(`expected a 1200×630 PNG for ${file}: ${rel}`)
  }
  if (createHash('sha256').update(bytes).digest('hex').slice(0, 16) !== hash) {
    problems.push(`share image fingerprint mismatch for ${file}: ${rel}`)
  }
  if (file === 'index.html') {
    const alias = path.join(DIST, 'og.png')
    if (!fs.lstatSync(alias, { throwIfNoEntry: false })?.isFile() || !bytes.equals(fs.readFileSync(alias))) {
      problems.push('og.png must be a copy of the homepage share image')
    }
  }
}

function checkTranslation(file, main, article, chapter) {
  const md = path.join(DIST, file.replace(/\.html$/, '.md'))
  if (!fs.existsSync(md)) return // 副本缺失单独报错
  const copy = fs.readFileSync(md, 'utf8')
  if (file === 'works/translations.html') {
    for (const { link } of translations) {
      const slug = path.posix.basename(link)
      if (!main.includes(`href="./${slug}"`) || !copy.includes(`](./${slug}.md)`) ||
          !chapter.includes(`](${SITE_HOST}${link}.md)`)) problems.push(`missing translation in catalog: ${link}`)
    }
    return
  }
  const env = {}
  const header = copy.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/)?.[0] ?? ''
  MD.render(header, env)
  const source = article?.translationOfWork
  const original = env.frontmatter?.sourceUrl
  if (!source?.author || !URL.canParse(original) || source.url !== new URL(original).href ||
      JSON.stringify(source.author) !== JSON.stringify(article.author)) {
    problems.push(`incorrect translation attribution: ${file}`)
    return
  }
  const url = source.url.replaceAll('(', '%28').replaceAll(')', '%29')
  const credit = main.match(/<blockquote>([\s\S]*?)<\/blockquote>/)?.[1] ?? ''
  if (!credit.includes(`href="${MD.utils.escapeHtml(url)}"`) ||
      ![copy.slice(header.length), chapter].every(text => text.trimStart().split(/\r?\n\r?\n/, 2).join('\n').includes(`](${url})`))) {
    problems.push(`missing original link in HTML, Markdown or llms-full: ${file}`)
  }
}

function checkHome(source, html) {
  const { hero, reading, shift } = homeCopy(computeHomeData())
  const plain = (s) => MD.utils.unescapeAll(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, '')
  const headings = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/g) ?? []
  const title = homeMd.match(/^# (.+)$/m)?.[1] ?? ''
  if (headings.length !== 1 || !title.includes(hero.titleBrand) || plain(headings[0]) !== plain(title)) {
    problems.push('homepage must have one branded h1 matching index.md')
  }
  for (const tag of ['rel="canonical"', 'type="application/ld+json"']) {
    if (!source.includes(tag)) problems.push(`homepage SEO metadata missing: ${tag}`)
  }
  const footer = html.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0] ?? ''
  if (
    !/href="https:\/\/github\.com\/deusyu\/?"/.test(footer) ||
    !/href="https:\/\/translate\.dyu\.sh\/?"/.test(footer) ||
    !footer.includes('MIT') || !/©|&copy;|copyright/i.test(footer)
  ) {
    problems.push('homepage footer missing GitHub profile, related project or copyright notice')
  }
  const rows = html.match(/<a\b[^>]*class="[^"]*\breading-row\b[^"]*"[^>]*>[\s\S]*?<\/a>/g) ?? []
  const cover = html.match(/<a\b[^>]*class="seascape"[^>]*>\s*<img\b[^>]*src="(\/assets\/[^"]+)"/)?.[1]
  if (!cover || !fs.existsSync(path.join(DIST, cover))) problems.push('homepage cover asset missing')
  if (!rows.length || rows.length !== reading.items.length) problems.push('homepage recommendations missing')
  if (!plain(html).includes(plain(hero.lede)) || !homeMd.includes(hero.lede)) problems.push('homepage lead differs')
  // 两种流程在 HTML 和 Markdown 中都应紧跟导语，步骤顺序一致。
  const note = `${shift.noteLead}${shift.noteEm}，${shift.noteTail}`
  const flows = shift.columns.map(({ label, steps }) => [label, steps.join(' → ')])
  const comparison = note + flows.map(([label, steps]) => label + steps).join('')
  const comparisonMd = [note, '', ...flows.map(([label, steps]) => `- ${label}：${steps}`)].join('\n')
  if (!plain(html).includes(plain(comparison)) || !homeMd.includes(comparisonMd)) {
    problems.push('homepage workflow comparison missing or out of order in index.html / index.md')
  }
  const lines = homeMd.split('\n')
  for (const { href, title, excerpt, detail } of reading.items) {
    const row = plain(rows.find((r) => r.includes(`href="${href}"`)) ?? '')
    const line = lines.find((s) => s.includes(`[${title}](${SITE_HOST}${href})`)) ?? ''
    if (![title, excerpt, detail].every((s) => row.includes(plain(s)) && line.includes(s))) {
      problems.push(`recommendation missing or inconsistent in index.html / index.md: ${href}`)
    }
  }
}

// .md 副本存在性 + 自足性：副本内的相对链接/图片，以及指向本站的绝对链接
// （生成式首页副本与目录改写都输出 host 绝对 URL），都必须在 dist 内可达。
// 围栏与行内代码里的语法示例由 markdown 解析天然排除在校验之外。
const extractLinks = (raw) => {
  const found = []
  const walk = (tokens) => {
    for (const t of tokens) {
      if (t.type === 'link_open') found.push({ kind: 'link', href: t.attrGet('href') })
      if (t.type === 'image') found.push({ kind: 'image', href: t.attrGet('src') })
      // 裸 HTML 标签里的 src/href/srcset 不产出 link/image token——改写器也
      // 看不见它们，必须在这里补上校验面，否则两侧同盲。属性值带引号或不带
      // 引号都要认；srcset 是逗号分隔的 "URL 描述符" 对，逐项取 URL。
      if ((t.type === 'html_inline' || t.type === 'html_block') && t.content) {
        for (const m of t.content.matchAll(
          /(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi
        )) {
          found.push({ kind: 'html', href: m[1] ?? m[2] ?? m[3] })
        }
        for (const m of t.content.matchAll(/srcset\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
          for (const entry of (m[1] ?? m[2]).split(',')) {
            const url = entry.trim().split(/\s+/)[0]
            if (url) found.push({ kind: 'html', href: url })
          }
        }
      }
      if (t.children) walk(t.children)
    }
  }
  walk(MD.parse(raw, {}))
  return found
}

/**
 * href 分类：{ scope: 'external' } 不校验；{ scope: 'site', target } 在 dist 内
 * 校验；{ scope: 'relative', target } 相对链接（target 相对 baseDir 已解析，
 * baseDir 为 null 表示无所在目录的语境——llms-full——此时相对链接本身即违规）。
 * query 与锚点都不是文件路径的一部分，解析前剥离。
 */
const classifyHref = (baseDir, href) => {
  if (!href) return { scope: 'external' }
  const strip = (s) => s.split('#')[0].split('?')[0]
  if (href.startsWith(`${SITE_HOST}/`) || href === SITE_HOST) {
    return { scope: 'site', target: strip(href.slice(SITE_HOST.length + 1)) }
  }
  if (href.startsWith('/') && !href.startsWith('//')) {
    return { scope: 'site', target: strip(href.slice(1)) }
  }
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return { scope: 'external' }
  const t = strip(href)
  if (!t) return { scope: 'external' }
  return {
    scope: 'relative',
    target: baseDir === null ? null : path.posix.normalize(path.posix.join(baseDir, t)),
  }
}
for (const p of pages) {
  const copyRel = mdOf(p)
  const copyAbs = path.join(DIST, copyRel)
  if (!fs.existsSync(copyAbs)) {
    problems.push(`page has no same-path markdown copy: ${p.link} (expected /${copyRel})`)
    continue
  }
  const copy = fs.readFileSync(copyAbs, 'utf8')
  const lab = labFor(copyRel)
  if (lab) {
    const link = `${lab.question}](${SITE_HOST}/${lab.route}#${lab.id}) ${lab.description}`
    if (copy.includes(`<${lab.component}`) || !copy.includes(link) || !full.includes(link)) {
      problems.push(`missing localized link to #${lab.id} in Markdown or llms-full.txt for ${copyRel}`)
    }
  }
  if (originalFile(copyRel) === 'concepts/00-overview.md') {
    const { title, summary } = c10Copy[editionOf(copyRel)]
    const link = `[${title}](${SITE_HOST}${routeOf(copyRel)}#c10) ${summary}`
    if (copy.includes('<C10Guard') || !copy.includes(link) || !full.includes(link)) {
      problems.push('missing localized C10 link in Markdown or llms-full.txt for ' + copyRel)
    }
  }
  checkLinks(copy, path.posix.dirname(copyRel), `/${copyRel}`)
}

// llms-full.txt：合并文档没有所在目录，其中不允许任何相对链接（baseDir=null
// 时 classifyHref 直接判违规）；站内绝对链接照常在 dist 内校验。
if (fs.existsSync(llmsFullPath)) {
  if (!full.includes(homeMd)) problems.push('homepage differs between index.md and llms-full.txt')
  checkLinks(full, null, '/llms-full.txt')
}

// 代码完整性：构建期链接改写是逐行正则实现，理论上存在把缩进代码块/复杂
// code span 里的链接语法当真实导航改写的盲区（AST 校验器恰恰会忽略代码，
// 发现不了这种损坏）。这里用生产解析器对比源文件与副本的全部代码 token
// 序列——改写器动了任何代码内容，就在这儿大声失败，静默面清零。
const ROOT = path.resolve(HERE, '..')
const codeTokens = (raw) => {
  const out = []
  const walk = (tokens) => {
    for (const t of tokens) {
      if (t.type === 'fence' || t.type === 'code_block' || t.type === 'code_inline') {
        out.push(t.content)
      }
      if (t.children) walk(t.children)
    }
  }
  walk(MD.parse(raw, {}))
  return out.join('\u0000')
}
for (const p of pages) {
  if (p.file === 'index.md') continue // 首页副本为生成物，无源可比
  const srcAbs = path.join(ROOT, p.file)
  const copyAbs = path.join(DIST, mdOf(p))
  if (!fs.existsSync(srcAbs) || !fs.existsSync(copyAbs)) continue // 存在性已由前面断言
  if (codeTokens(fs.readFileSync(srcAbs, 'utf8')) !== codeTokens(fs.readFileSync(copyAbs, 'utf8'))) {
    problems.push(`copy rewrite corrupted a code region: /${mdOf(p)} (differs from ${p.file})`)
  }
}

function checkLinks(raw, baseDir, label) {
  for (const { kind, href } of extractLinks(raw)) {
    const c = classifyHref(baseDir, href)
    if (c.scope === 'external') continue
    if (c.scope === 'relative' && c.target === null) {
      problems.push(`llms-full.txt must not contain relative links (no base dir): ${href}`)
      continue
    }
    // 按路径段 decodeURIComponent——与编码出口（config.ts encodePath 的
    // encodeURIComponent）互为逆运算；decodeURI 不解码 %26 等保留字符，会把
    // 含 & 等合法文件名误报为 unreachable。
    const target = c.target
      .split('/')
      .map((seg) => {
        try {
          return decodeURIComponent(seg)
        } catch {
          return seg // 非法转义：按原文校验
        }
      })
      .join('/')
    // 页面路由（无扩展名）对应 .html；带扩展名的按文件本体校验；根 → index.html。
    const cand = !target || target.endsWith('/') ? target + 'index.html' : /\.[a-z0-9]+$/i.test(target) ? target : `${target}.html`
    // 解码后重新锁定 DIST 边界：编码过的 ../ 在解码后才现形，statSync 在
    // 仓库根找到文件不等于部署后可达——目标必须严格位于 dist 内。
    const abs = path.resolve(DIST, cand)
    const relToDist = path.relative(DIST, abs)
    let st = null
    try {
      st = fs.statSync(abs)
    } catch {
      /* missing */
    }
    if (relToDist.startsWith('..') || path.isAbsolute(relToDist) || !st || !st.isFile()) {
      problems.push(`unreachable ${kind}: ${label} → ${href}`)
    }
  }
}

for (const f of ['llms.txt', 'llms-full.txt', 'feed.xml', 'sitemap.xml']) {
  if (!fs.existsSync(path.join(DIST, f))) problems.push(`missing agent-facing output: /${f}`)
}

if (problems.length) {
  for (const p of problems) console.error(`verify-dist FAIL — ${p}`)
  process.exit(1)
}
console.log(
  `verify-dist: ${pages.length} published pages ↔ ${actual.length - 1} html pages (+404); every page has a self-contained same-path .md copy; no symlinks in dist; llms/feed/sitemap present`
)
