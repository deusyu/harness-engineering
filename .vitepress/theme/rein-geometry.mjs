// 首页守卫和随文实验共用的 SVG 采样。坐标及间距均以 viewBox 为单位。
export function sampleStroke(d, width) {
  const strokes = []
  const half = width / 2
  const tok = d.match(/[MLlC]|-?[\d.]+/g)
  let cur = [0, 0]
  let cmd = ''
  const num = () => Number(tok.shift())
  while (tok.length) {
    if (/[MLlC]/.test(tok[0])) cmd = tok.shift()
    if (cmd === 'M') cur = [num(), num()]
    else if (cmd === 'L' || cmd === 'l') {
      const p = cmd === 'L' ? [num(), num()] : [cur[0] + num(), cur[1] + num()]
      for (let i = 0; i <= 50; i++) strokes.push({ x: cur[0] + ((p[0] - cur[0]) * i) / 50, y: cur[1] + ((p[1] - cur[1]) * i) / 50, half })
      cur = p
    } else if (cmd === 'C') {
      const [p1, p2, p3] = [[num(), num()], [num(), num()], [num(), num()]]
      for (let i = 0; i <= 400; i++) {
        const t = i / 400
        const k = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3]
        strokes.push({ x: k[0] * cur[0] + k[1] * p1[0] + k[2] * p2[0] + k[3] * p3[0], y: k[0] * cur[1] + k[1] * p1[1] + k[2] * p2[1] + k[3] * p3[1], half, curve: true })
      }
      cur = p3
    } else throw new Error(`unsupported path command near "${tok.slice(0, 3).join(' ')}"`)
  }
  return strokes
}

export function labelBox(text, x, y, size, spacing = 0) {
  const width = [...text].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e7f ? 1 : 0.66) * size + spacing * size, 0)
  return { text, x0: x, y0: y - size, x1: x + width, y1: y + 0.35 * size }
}

export function measureLabel(box, strokes, width, height) {
  let gap = Infinity
  for (const p of strokes) {
    const dx = Math.max(box.x0 - p.x, 0, p.x - box.x1)
    const dy = Math.max(box.y0 - p.y, 0, p.y - box.y1)
    gap = Math.min(gap, Math.hypot(dx, dy) - p.half)
  }
  const outside = box.x0 < 0 || box.y0 < 0 || box.x1 > width || box.y1 > height
  return { gap, outside }
}

// 复现旧图起点。两行文字只允许整体上下平移，远端箭头不影响这里的最近距离。
export const REIN_PATH = 'M60 212 C 250 208, 460 180, 620 136 C 720 108, 800 86, 862 68'
export const START_LABEL = { title: '人类', sub: '设计约束 · 握住缰绳' }
export const MIN_Y = 210
export const MAX_Y = 254
export const DEFAULT_GAP = 6

// 拖动或改规则时只查已采样的整数位置。不要预设正确位置为原修复的 Y = 240。
function samplePositions() {
  const strokes = sampleStroke(REIN_PATH, 3)
  return Array.from({ length: MAX_Y - MIN_Y + 1 }, (_, i) => {
    const y = MIN_Y + i
    const title = measureLabel(labelBox(START_LABEL.title, 78, y, 15), strokes, 960, 266)
    const sub = measureLabel(labelBox(START_LABEL.sub, 78, y + 18, 11.5, 0.06), strokes, 960, 266)
    return { y, gap: Math.min(title.gap, sub.gap), outside: title.outside || sub.outside }
  })
}

let positions
export function measure(y, minGap = DEFAULT_GAP, checkBounds = true) {
  y = Number(y)
  if (!Number.isInteger(y) || y < MIN_Y || y > MAX_Y) {
    throw new RangeError(`Expected an integer Y between ${MIN_Y} and ${MAX_Y}`)
  }
  positions ??= samplePositions()
  const { gap, outside } = positions[y - MIN_Y]
  let target = null
  for (const pos of positions) {
    if (!(pos.gap >= minGap) || (checkBounds && pos.outside)) continue
    if (target === null || Math.abs(pos.y - y) < Math.abs(target - y)) target = pos.y
  }
  return { gap, outside, ok: target === y, target }
}
