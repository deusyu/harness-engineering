import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { countLines, sampleText } from '../.vitepress/theme/evaluation.mjs'

test('从 Ralph 复原测试里的同一个样本开始', () => {
  const source = readFileSync(new URL('../practice/01-ralph-demo/test_wc.py', import.meta.url), 'utf8')
  const sample = sampleText(true, true)
  assert.ok(source.includes('f.write_text(' + JSON.stringify(sample) + ')'))
  assert.equal(sample.length, 24)
  assert.deepEqual(countLines(sample), { breaks: 2, lines: 2 })
})

test('四种换行组合中，只有末尾没有换行时两种验收标准才能区分实现', () => {
  for (const [middle, final, breaks, lines] of [
    [true, true, 2, 2],
    [true, false, 1, 2],
    [false, true, 1, 1],
    [false, false, 0, 1],
  ]) {
    const sample = sampleText(middle, final)
    assert.equal(sample.trim().split(/\s+/).length, 4)
    assert.deepEqual(countLines(sample), { breaks, lines })
  }
})

test('空样本不多算，连续换行保留空行', () => {
  assert.deepEqual(countLines(''), { breaks: 0, lines: 0 })
  assert.deepEqual(countLines('\n\n'), { breaks: 2, lines: 2 })
  assert.deepEqual(countLines('a\n\nb'), { breaks: 2, lines: 3 })
})
