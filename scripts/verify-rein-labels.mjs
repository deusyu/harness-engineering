#!/usr/bin/env node
// 首页缰绳插图的版式守卫（Node 标准库，零依赖）：
//   1. 每个文字标签的保守外框与曲线/箭头描边之间至少留 MIN_GAP 个 viewBox 单位；
//   2. 曲线上的节点圆心必须落在曲线上（偏差 ≤ MAX_DOT_OFFSET）；
//   3. 标签互不重叠，且不越出 viewBox。
// 字宽按保守上限估算（CJK 1em、ASCII 0.66em，另加 letter-spacing），浏览器实测
// 字宽都小于估算值，所以这里通过 ⇒ 真实渲染只会离曲线更远。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_GAP as MIN_GAP, labelBox, measureLabel, sampleStroke } from '../.vitepress/theme/rein-geometry.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const VUE = path.join(ROOT, '.vitepress/theme/HomeArchive.vue')
const MAX_DOT_OFFSET = 1.5

const { homeCopy } = await import(path.join(ROOT, '.vitepress/theme/home-copy.mjs'))
const stats = new Proxy({}, { get: () => 0 })
const c = homeCopy(stats)

const src = fs.readFileSync(VUE, 'utf8')
const svg = src.match(/<svg class="ha-rein[\s\S]*?<\/svg>/)?.[0]
if (!svg) fail('ha-rein <svg> not found in HomeArchive.vue')
const [, , vbW, vbH] = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number)

const style = (cls, prop) => {
  const m = src.match(new RegExp(`\\.${cls}\\s*\\{([^}]*)\\}`))
  const v = m?.[1].match(new RegExp(`${prop}:\\s*([\\d.]+)(px|em)`))
  return v ? Number(v[1]) : 0
}

// 曲线与箭头：支持 M / L / l / C（绝对），按描边半宽扩张。
const strokes = []
for (const m of svg.matchAll(/<path d="([^"]+)"[^>]*stroke-width="([\d.]+)"/g)) {
  try {
    strokes.push(...sampleStroke(m[1], Number(m[2])))
  } catch (err) {
    fail(err.message)
  }
}
const curve = strokes.filter((p) => p.curve)

const resolve = (expr) =>
  expr.replace(/^c\./, '').split(/\.|\[(\d+)\]/).filter(Boolean).reduce((o, k) => o?.[k], c)

const labels = []
for (const m of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" class="([^"]+)">\{\{\s*([^}]+?)\s*\}\}<\/text>/g)) {
  const text = resolve(m[4])
  if (typeof text !== 'string') fail(`cannot resolve label expression ${m[4]}`)
  const cls = m[3].split(/\s+/).find((k) => style(k, 'font-size'))
  labels.push(labelBox(text, Number(m[1]), Number(m[2]), style(cls, 'font-size'), style(cls, 'letter-spacing')))
}
if (!labels.length) fail('no labels parsed from ha-rein <svg>')

const errors = []
const report = []
for (const l of labels) {
  const { gap, outside } = measureLabel(l, strokes, vbW, vbH)
  report.push(`${l.text}: ${gap.toFixed(1)}`)
  if (gap < MIN_GAP) errors.push(`label "${l.text}" is ${gap.toFixed(1)} units from the curve (min ${MIN_GAP})`)
  if (outside) errors.push(`label "${l.text}" overflows the viewBox`)
}
for (let i = 0; i < labels.length; i++)
  for (let j = i + 1; j < labels.length; j++) {
    const [a, b] = [labels[i], labels[j]]
    if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) errors.push(`labels "${a.text}" and "${b.text}" overlap`)
  }
for (const m of svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)) {
  const [cx, cy] = [Number(m[1]), Number(m[2])]
  const off = Math.min(...curve.map((p) => Math.hypot(p.x - cx, p.y - cy)))
  if (off > MAX_DOT_OFFSET) errors.push(`node (${cx}, ${cy}) is ${off.toFixed(1)} units off the curve`)
}

if (errors.length) fail(errors.join('\n'))
console.log(`verify-rein-labels: ${labels.length} labels clear the curve by ≥ ${MIN_GAP} (${report.join('; ')}); all nodes on the curve`)

function fail(msg) {
  console.error(`verify-rein-labels: FAIL\n${msg}`)
  process.exit(1)
}
