// node scripts/check-editions.mjs [--json] — 中文是底本，缺译入队，过期或损坏阻断。
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { posix as path } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertContentFile, collectPublishedFiles, mapMarkdownLinks, SITE_HOST } from '../.vitepress/sidebar.mjs'
import { isEditionSource, translations } from '../.vitepress/editions.mjs'
import { inlineLabs } from '../.vitepress/article-labs.mjs'

function field(header, name) {
  const lines = header.split('\n').filter(line => line.startsWith(name + ':'))
  if (lines.length !== 1 || !lines[0].startsWith(name + ': "')) return
  try { return JSON.parse(lines[0].slice(name.length + 1)) } catch { return }
}

// 只比较结构，允许翻译围栏中的图解、注释。代码示例中的标题、链接和锚点不参与比较。
function inspect(raw) {
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  const body = raw.slice(fm?.[0].length ?? 0)
  const headings = [], fences = [], code = [], rows = [], links = []
  let fence
  const prose = []
  for (const line of body.split(/\r?\n/)) {
    const marker = line.match(/^\s*(`{3,}|~{3,})(.*)$/)
    if (fence) {
      if (marker && marker[1].startsWith(fence) && !marker[2].trim()) fence = null
      else code.at(-1).push(line)
    } else if (marker) {
      fence = marker[1]
      fences.push(marker[2].trim())
      code.push([])
    } else {
      const heading = line.match(/^ {0,3}(#{1,6})\s+\S/)
      if (heading) headings.push(heading[1])
      if (/^\s*\|/.test(line)) rows.push(line.split(/(?<!\\)\|/).length - 1)
      prose.push(line.replace(/`+[^`\n]*`+/g, ''))
    }
  }
  const text = prose.join('\n')
  const anchors = [...text.matchAll(/<[^>]*?\sid=["']([^"']+)["']|\{#([^}\s]+)\}/g)].map(m => m[1] ?? m[2])
  // These components render their own IDs. A link to another edition is not a substitute.
  const labs = [...text.matchAll(/^<(\w+Lab) \/>$/gm)].map(([, component]) => component)
  for (const component of labs) {
    const lab = inlineLabs.find(item => item.component === component)
    if (!lab) throw new Error('未知实验 ' + component)
    anchors.push(lab.id)
  }
  for (const _ of text.matchAll(/^<C10Guard \/>$/gm)) anchors.push('c10')
  mapMarkdownLinks(body, (kind, href) => { links.push([kind, href]) })
  for (const [, tag, href] of text.matchAll(/<(a|img)\s+[^>]*?(?:href|src)=["']([^"']+)["']/gi)) {
    links.push([tag === 'img' ? 'image' : 'link', href])
  }
  for (const [, url] of text.matchAll(/<(https?:\/\/[^>\s]+)>/g)) links.push(['link', url])
  return { header: fm?.[1] ?? '', labs, headings, fences, code, rows, anchors, links, unclosed: !!fence }
}

// 只将已发布的同语页面代入中文链接。仓库文件、外链和插图保留原目标。
function targets(doc, file, locale, published, read) {
  return doc.links.map(([kind, href]) => {
    // 仓库文章里的绝对站点 URL 和相对链接同样按页面、语言及锚点核对。
    if (href.startsWith(SITE_HOST + '/')) href = href.slice(SITE_HOST.length)
    if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href)) return kind + ' ' + href
    const [, name, query, hash] = href.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/)
    let rel = name ? path.join(name.startsWith('/') ? '.' : path.dirname(file), decodeURIComponent(name)) : file
    if (rel === '..' || rel.startsWith('../')) throw new Error('链接越界 ' + href)
    if (published.has(rel + '.md')) rel += '.md'
    if (name.endsWith('/')) {
      const index = path.join(rel, 'index.md')
      const readme = path.join(rel, 'README.md')
      if (published.has(index)) rel = index
      else if (published.has(readme)) rel = readme
      // A repository directory without an entry page still has a GitHub tree link.
      else if (!hash && [...published].some(p => p.startsWith(rel))) return kind + ' ' + rel + (query ?? '')
    }
    if (locale && published.has(locale + '/' + rel)) rel = locale + '/' + rel
    if (!published.has(rel) && name.startsWith('/')) rel = 'public/' + rel
    if (!published.has(rel) || hash) {
      const raw = read(rel)
      if (raw == null) throw new Error('断链 ' + href)
      if (hash && rel.endsWith('.md') && !inspect(raw).anchors.includes(decodeURIComponent(hash.slice(1)))) {
        throw new Error('找不到显式锚点 ' + href)
      }
    }
    return kind + ' ' + rel + (query ?? '') + (hash ?? '')
  }).sort()
}

export function checkEditions(published, read, locales = translations) {
  const sources = [...published].filter(isEditionSource)
  const summary = {}, queue = [], errors = []
  for (const locale of locales) {
    const stats = summary[locale] = { translated: 0, missing: 0, stale: 0 }
    for (const target of published) {
      const source = target.slice(locale.length + 1)
      if (target.startsWith(locale + '/') && isEditionSource(source) && !published.has(source)) {
        errors.push(target + ' 缺少中文源文')
      }
    }
    for (const source of sources) {
      const target = locale + '/' + source
      const raw = read(source)
      const sourceHash = createHash('sha256').update(raw).digest('hex')
      const record = status => {
        stats[status]++
        queue.push({ locale, source, target, sourceHash, status })
      }
      if (!published.has(target)) {
        record('missing')
        continue
      }
      const fail = message => errors.push(target + ' ' + message)
      try {
        const original = inspect(raw), edition = inspect(read(target))
        if (field(edition.header, 'sourceHash') !== sourceHash) {
          record('stale')
          fail('sourceHash 缺失或过期，请先核对 ' + source)
        } else stats.translated++
        const description = field(edition.header, 'description')
        if (!description?.trim() || /[\r\n]/.test(description)) fail('description 应为非空单行 JSON 字符串')
        if (original.unclosed || edition.unclosed) fail('代码围栏未闭合')
        for (const key of ['headings', 'fences', 'rows', 'anchors', 'labs']) {
          if (JSON.stringify(original[key]) !== JSON.stringify(edition[key])) fail(key + ' 与源文不符')
        }
        if (source.startsWith('practice/') && JSON.stringify(original.code) !== JSON.stringify(edition.code)) {
          fail('实验的命令、代码或输出与原始记录不符')
        }
        for (const component of original.labs) {
          if (!inlineLabs.some(lab => lab.component === component && lab.route + '.md' === source) ||
              original.labs.indexOf(component) !== original.labs.lastIndexOf(component)) {
            fail('实验位置错误或重复 ' + component)
          }
        }
        const expected = targets(original, source, locale, published, read)
        const actual = targets(edition, target, null, published, read)
        for (let i = 0; i < Math.max(expected.length, actual.length); i++) {
          if (expected[i] === actual[i]) continue
          fail('链接目标不符，预期 ' + (expected[i] ?? '无') + '，实际 ' + (actual[i] ?? '无'))
          break
        }
      } catch (error) { fail(error.message) }
    }
  }
  return { summary, queue, errors }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = checkEditions(new Set(collectPublishedFiles()), file => {
    const abs = assertContentFile(file)
    return file.endsWith('.md') ? readFileSync(abs, 'utf8') : abs
  })
  if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2))
  else {
    for (const [locale, { translated, missing, stale }] of Object.entries(report.summary)) {
      console.log(locale + ' 已译 ' + translated + ' / 缺译 ' + missing + ' / 过期 ' + stale)
    }
    for (const error of report.errors) console.error(error)
  }
  if (report.errors.length) process.exitCode = 1
}
