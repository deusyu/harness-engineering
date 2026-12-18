// 卡片中央 1020 px 可用。在同一字号下比较所有可断行点，优先保留词组与标点。
// 不靠字符数估计中西文字宽。测量、最终绘制使用同一套字体、字重和字距。
const width = 1020
const words = new Intl.Segmenter('zh-CN', { granularity: 'word' })
const glyphs = new Intl.Segmenter('zh-CN', { granularity: 'grapheme' })
const opening = /[（(《「“‘【/×↔]$/u
const closing = /^[、，。；：！？）,.;:!?)》」”’】%/×↔]/u

function breakCost(left, right) {
  if (opening.test(left.trimEnd()) || closing.test(right)) return Infinity
  // 留住英文复合词、版本号和破折号。
  if (/[\w./-]$/.test(left) && /^[\w./-]/.test(right)) return Infinity
  if (left.endsWith('—') && right.startsWith('—')) return Infinity
  if (/[：:！？，。；]$|——$/.test(left.trimEnd()) || /^[（(]/.test(right)) return 0
  if (/^[的了与和及或是性体库化者度级器—]/.test(right) || /[与和及或从之]$/.test(left.trimEnd())) return 550
  if (/[a-zA-Z0-9] $/.test(left) && /^[a-zA-Z0-9]/.test(right)) return 600
  return 390
}

export function fitTitle(text, measure) {
  text = text.trim().replace(/\s+/g, ' ')
  if (!text) throw new Error('A share card needs a title')
  const cache = new Map()
  const pixels = (s) => {
    if (!cache.has(s)) cache.set(s, measure(s, 60))
    return cache.get(s)
  }

  // 先单行，再平衡两行、三行。最小字号下仍放不下时才使用末行省略号。
  // 分词器可能把两个英文词和中间的中文冒号视为一个词，额外保留句读边界。
  const boundaries = new Set([...words.segment(text)].map(part => part.index))
  for (const mark of text.matchAll(/[：，。；！？]/gu)) boundaries.add(mark.index + 1)
  const choices = []
  for (const index of [...boundaries].sort((a, b) => a - b)) {
    if (!index || index >= text.length || text[index] === ' ') continue
    const cost = breakCost(text.slice(0, index), text.slice(index))
    if (isFinite(cost)) choices.push({ index, cost })
  }

  const singleMin = /[：，]|——/.test(text) ? 52 : 48
  for (const [count, max, min] of [[1, 67, singleMin], [2, 60, 47], [3, 48, 42]]) {
    const limit = width * 60 / min
    if (pixels(text) > count * (limit + 30)) continue
    let best
    function consider(lines, cost) {
      const sizes = lines.map(pixels)
      const longest = Math.max(...sizes)
      const shortest = Math.min(...sizes)
      if (longest > limit) return
      // 语义断点优先，再惩罚过度缩字、行长悬殊和过短的孤行。
      const score = cost + Math.max(0, longest - width) * .5 + (longest - shortest) * .25
        + Math.max(0, longest * .4 - shortest) * 4
      if (!best || score < best.score) best = { lines, longest, score }
    }
    function split(start, lines, cost) {
      if (lines.length === count - 1) return consider([...lines, text.slice(start)], cost)
      for (const point of choices) {
        if (point.index <= start) continue
        const s = text.slice(start, point.index).trim()
        if (pixels(s) > limit) break
        split(point.index, [...lines, s], cost + point.cost)
      }
    }
    split(0, [], 0)
    if (best) {
      const size = Math.min(max, Math.floor(width * 60 / best.longest))
      if (best.lines.every(s => measure(s, size) <= width)) return { lines: best.lines, size }
    }
  }

  // 超长标题优先在词界停下。只有连续标识符没有可用的词界时，才按完整字素拆分。
  const lines = []
  let rest = text
  for (let row = 0; row < 3 && rest; row++) {
    if (measure(rest, 42) <= width) {
      lines.push(rest)
      break
    }
    const suffix = row === 2 ? '…' : ''
    let end = 0
    for (const { index, segment } of glyphs.segment(rest)) {
      const next = index + segment.length
      if (measure(rest.slice(0, next) + suffix, 42) > width) break
      end = next
    }
    const offset = text.length - rest.length
    const near = choices.filter(p => p.index > offset && p.index <= offset + end)
    const preferred = near.filter(p => p.index >= offset + end * .68 && p.cost < 550)
    const cut = (preferred.at(-1) ?? near.at(-1))?.index - offset || end
    const line = rest.slice(0, cut).trimEnd()
    lines.push(suffix ? line.replace(/[、，。；：,;:]$/u, '') + suffix : line)
    rest = rest.slice(cut).trimStart()
  }
  return { lines, size: 42 }
}
