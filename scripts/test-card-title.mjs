// 回归测试使用和构建相同的字体、字距、测量和出图逻辑。
import test from 'node:test'
import assert from 'node:assert/strict'
import { createPainter } from '../.vitepress/share-cards.mjs'

const draw = await createPainter()
const layout = title => draw({ label: '概念笔记', title, summary: '一条简短导读。第二句不入图。' }).layout

test('中英对照名保留在眉题，短标题带完整导读', () => {
  const card = layout('机械化执行（Mechanical Enforcement）')
  assert.match(card.label, /Mechanical Enforcement/)
  assert.deepEqual(card.lines, ['机械化执行'])
  assert.equal(card.excerpt, '一条简短导读。')
})

test('混排长标题在冒号处换行，英文名、版本号和中文词组完整', () => {
  for (const [a, b] of [
    ['Guides × Sensors 框架的产品化检验：', 'claude-code-harness v4.2 暴露的五个张力'],
    ['Agentic Harness Engineering：', '可观测性驱动的编码智能体 Harness 自动演化'],
  ]) {
    const card = layout(a + b)
    assert.deepEqual(card.lines, [a, b])
    assert.equal(card.excerpt, '')
  }
})

test('三行标题保留所有字，标点不落在下一行开头', () => {
  const title = '从一次看似成功的智能体交付开始，学习怎样把人工评审转成自动检查，再用真实的失败记录检验规则是否可靠'
  const { lines } = layout(title)
  assert.equal(lines.length, 3)
  assert.equal(lines.join(''), title)
  for (const line of lines) assert.doesNotMatch(line, /^[、，。；：！？）]/)
})

test('连续长标识符按完整字素拆分，只有超过三行才省略', () => {
  const term = 'e\u0301'.repeat(81)
  const { lines } = layout(term)
  assert.equal(lines.join(''), term)
  for (const line of lines) assert.doesNotMatch(line, /^\p{Mark}/u)
  const long = layout('一段无法全部放进图片的长标题，'.repeat(8))
  assert.equal(long.lines.length, 3)
  assert.match(long.lines[2], /…$/u)
  assert.ok(long.size >= 42)
})
