import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { homeCopy } from '../.vitepress/theme/home-copy.mjs'
import { MAX_Y, MIN_Y, REIN_PATH, START_LABEL, measure } from '../.vitepress/theme/rein-geometry.mjs'

test('实验使用首页缰绳图的起点和曲线', () => {
  const home = readFileSync(new URL('../.vitepress/theme/HomeArchive.vue', import.meta.url), 'utf8')
  assert.ok(home.includes(`<path d="${REIN_PATH}"`))
  assert.deepEqual(START_LABEL, homeCopy({}).hero.rein.start)
})

test('复现压线、间距不足、刚好放行、原修复和越界', () => {
  for (const [y, distance, target] of [
    [218, '-1.50', 235],
    [233, '4.97', 235],
    [235, '6.97', 235],
    [240, '11.95', 240],
    [248, '19.94', 243],
  ]) {
    const result = measure(y)
    assert.equal(result.gap.toFixed(2), distance)
    assert.equal(result.outside, y === 248)
    assert.equal(result.ok, y === target)
    assert.equal(result.target, target)
  }
})

test('放宽边界不改变测量，收紧间距会改变修复位置，无解时不推荐错误位置', () => {
  const edge = measure(248, 6, false)
  assert.deepEqual(edge, { ...measure(248), target: 248, ok: true })
  assert.equal(measure(233, 4).ok, true)
  assert.equal(measure(233, 5).ok, false)
  assert.equal(measure(229, 12).target, 241)
  assert.equal(measure(229, 15).target, null)
})

test('每个可选位置和间距都给出最近的合规位置', () => {
  for (const bounds of [true, false]) {
    for (let limit = 2; limit <= 12; limit++) {
      const results = Array.from({ length: MAX_Y - MIN_Y + 1 }, (_, i) => measure(MIN_Y + i, limit, bounds))
      const valid = results.map(({ gap, outside }) => gap >= limit && !(bounds && outside))
      for (const [i, { ok, target }] of results.entries()) {
        assert.equal(ok, valid[i])
        assert.ok(valid[target - MIN_Y])
        const move = Math.abs(target - (i + MIN_Y))
        assert.ok(valid.every((pass, j) => !pass || Math.abs(j - i) >= move))
      }
    }
  }
})
