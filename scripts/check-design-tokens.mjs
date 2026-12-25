#!/usr/bin/env node
// 设计 token 静态守卫（C15，Node 标准库，零依赖：CI 的 consistency 任务不装 npm 包）。
// 规则正文见 DESIGN.md；token 的唯一事实源是 .vitepress/theme/custom.css。
//
//   node scripts/check-design-tokens.mjs                    校验
//   node scripts/check-design-tokens.mjs --list             连同存量文件逐条列出
//   node scripts/check-design-tokens.mjs --lower-baseline   存量减少后收紧基线（只降不升）
//
// 例外写在声明的同一行：  top: 3px; /* token-ok: 原因 */   没有原因不算例外。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const THEME = '.vitepress/theme'
const TOKENS = `${THEME}/custom.css`
const DOC = 'DESIGN.md'
const BASELINE = 'scripts/design-tokens-baseline.json'

// 375 以下是窄屏手机；其余与 VitePress 默认主题自身的切换点一致，不另立一套。
const BREAKPOINTS = new Set([374, 767, 768, 959, 960, 1279, 1280])
const PRIMITIVE = /^--(space|type)-(\d+)$/
const SPACE = /^(margin|padding|scroll-margin|scroll-padding)(-|$)|^((row|column)-)?gap$/
const RADIUS = /^border-([a-z]+-)*radius$/
const SIZE = /^(min-|max-)?(width|height|inline-size|block-size)$/
const LENGTH = /(?<![\w.#-])-?(\d*\.?\d+)(px|rem|pt)\b/g

/** 拆出声明与 @media 条件。注释替换为等长空白，行号不变；token-ok 按行登记。 */
export function parse(css) {
  const allowed = new Set()
  const lineAt = (i) => css.slice(0, i).split('\n').length
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (comment, at) => {
    if (/token-ok:\s*[^\s*]/.test(comment)) allowed.add(lineAt(at))
    return comment.replace(/[^\n]/g, ' ')
  })
  const declarations = []
  const medias = []
  let start = 0
  let depth = 0
  let quote = ''
  for (let i = 0; i <= clean.length; i++) {
    const ch = clean[i]
    if (quote) {
      if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    else if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === undefined || (!depth && (ch === ';' || ch === '{' || ch === '}'))) {
      const raw = clean.slice(start, i)
      const text = raw.trim()
      const line = lineAt(start + raw.length - raw.trimStart().length)
      start = i + 1
      if (ch === '{') {
        if (text.startsWith('@media')) medias.push({ text, line })
        continue
      }
      const m = text.match(/^(--[\w-]+|[a-z-]+)\s*:\s*([\s\S]+)$/)
      if (m) declarations.push({ prop: m[1], value: m[2], line })
    }
  }
  return { declarations, medias, allowed }
}

export function findViolations(css, { tokenFile = false } = {}) {
  const { declarations, medias, allowed } = parse(css)
  const out = []
  const add = (line, message) => allowed.has(line) || out.push({ line, message })
  // 0 与 1px 细线放行。rem、pt 换个单位同样绕过刻度；em、% 随上下文缩放，不管。
  const raw = (value) => [...value.matchAll(LENGTH)].filter((m) => Number(m[1]) > (m[2] === 'px' ? 1 : 0)).map((m) => m[0])

  for (const { prop, value, line } of declarations) {
    if (prop.startsWith('--')) {
      // 只有 token 文件能定义带 px 的变量，否则局部变量会成为绕过刻度的后门。
      if (!tokenFile && raw(value).length) add(line, `${prop}: ${raw(value).join(' ')} — 局部变量须引用 token`)
      continue
    }
    if (SPACE.test(prop)) {
      if (raw(value).length) add(line, `${prop}: ${raw(value).join(' ')} — 间距用 var(--space-*)`)
    } else if (prop === 'font-size' || prop === 'font') {
      // font 简写只看字号，斜杠后的行高不受字号刻度约束。
      const size = prop === 'font' ? value.split('/')[0] : value
      if (raw(size).length) add(line, `${prop}: ${raw(size).join(' ')} — 字号用 var(--type-*) 或语义字号`)
    } else if (RADIUS.test(prop)) {
      if (raw(value).length) add(line, `${prop}: ${raw(value).join(' ')} — 圆角用 var(--corner-*)`)
    } else if (SIZE.test(prop) && /(?<![\d.])44px\b/.test(value)) {
      add(line, `${prop}: 44px — 触控区用 var(--touch)`)
    }
  }
  for (const { text, line } of medias)
    for (const m of text.matchAll(/width\s*(?::|[<>]=?)\s*(\d+)px/g))
      if (!BREAKPOINTS.has(Number(m[1]))) add(line, `@media ${m[1]}px — 不在断点清单 ${[...BREAKPOINTS].join('/')} 内`)
  return out
}

/** 名字即数值：--space-16 必须等于 16px，并与 DESIGN.md 的清单双向一致。 */
export function checkTokens(css, doc) {
  const { declarations } = parse(css)
  const defined = new Map(declarations.filter((d) => d.prop.startsWith('--')).map((d) => [d.prop, d.value]))
  const errors = []
  const names = new Set()
  for (const [name, value] of defined) {
    const m = name.match(PRIMITIVE)
    if (m && value !== `${m[2]}px`) errors.push(`${TOKENS}: ${name} 的值是 ${value}，应为 ${m[2]}px`)
    if (m || /^--(corner|type)-|^--touch$/.test(name)) names.add(name)
  }
  const documented = new Set(doc.match(/--(?:space|type|corner)-[a-z0-9]+(?:-[a-z0-9]+)*|--touch\b/g) ?? [])
  for (const n of names) if (!documented.has(n)) errors.push(`${DOC}: 缺少 ${n}`)
  for (const n of documented) if (!names.has(n)) errors.push(`${DOC}: ${n} 在 ${TOKENS} 中不存在`)
  return errors
}

function styles(file) {
  const source = fs.readFileSync(path.join(ROOT, file), 'utf8')
  if (!file.endsWith('.vue')) return source
  // 保留 <style> 之外的换行，让报错行号对得上源文件。
  let out = ''
  let at = 0
  for (const m of source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const from = m.index + m[0].indexOf('>') + 1
    out += source.slice(at, from).replace(/[^\n]/g, ' ') + m[1]
    at = from + m[1].length
  }
  return out
}

function main() {
  const list = process.argv.includes('--list')
  const lower = process.argv.includes('--lower-baseline')
  const baselinePath = path.join(ROOT, BASELINE)
  const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'))
  const files = fs.readdirSync(path.join(ROOT, THEME), { recursive: true })
    .map((f) => path.posix.join(THEME, String(f).split(path.sep).join('/')))
    .filter((f) => /\.(css|vue)$/.test(f)).sort()

  const errors = checkTokens(styles(TOKENS), fs.readFileSync(path.join(ROOT, DOC), 'utf8'))
  let debt = 0
  let shrunk = false
  for (const file of files) {
    const found = findViolations(styles(file), { tokenFile: file === TOKENS })
    const limit = baseline[file] ?? 0
    const lines = found.map((v) => `${file}:${v.line}  ${v.message}`)
    if (found.length > limit) {
      if (limit) errors.push(`${file}: 违规 ${found.length} 处，超过存量基线 ${limit}（基线只降不升）`)
      errors.push(...lines)
    } else {
      debt += found.length
      if (list) lines.forEach((l) => console.log(`[存量] ${l}`))
      if (found.length < limit) {
        shrunk = true
        if (lower) {
          if (found.length) baseline[file] = found.length
          else delete baseline[file]
        } else errors.push(`${file}: 违规已降到 ${found.length}，基线仍是 ${limit}；运行 --lower-baseline 收紧`)
      }
    }
  }
  if (lower && shrunk) fs.writeFileSync(baselinePath, JSON.stringify(baseline, null, 2) + '\n')
  if (errors.length) {
    errors.forEach((e) => console.error(e))
    process.exit(1)
  }
  console.log(`${files.length} style sources follow DESIGN.md tokens; ${debt} grandfathered value(s) in lab components`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main()
