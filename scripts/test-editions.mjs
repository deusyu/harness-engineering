import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { inlineLabs, labLabels } from '../.vitepress/article-labs.mjs'
import { translations } from '../.vitepress/editions.mjs'
import { checkEditions } from './check-editions.mjs'

const source = 'concepts/01-repo-as-source-of-truth.md'
const target = 'ja/' + source
const hash = text => createHash('sha256').update(text).digest('hex')
const draft = (raw, body) => '---\ndescription: "日本語"\nsourceHash: "' + hash(raw) + '"\n---\n' + body

function report(files) {
  const published = new Set(Object.keys(files).filter(file => file.endsWith('.md')))
  return checkEditions(published, file => files[file], ['ja'])
}

function compare(raw, body, extra = {}) {
  return report({ [source]: raw, [target]: draft(raw, body), ...extra }).errors.join('\n')
}

test('缺译可等候，过期阻断，队列带当前底本指纹', () => {
  const raw = '# 新文\n'
  const files = { [source]: raw }
  const missing = report(files)
  assert.deepEqual(missing.errors, [])
  assert.deepEqual(missing.summary.ja, { translated: 0, missing: 1, stale: 0 })
  assert.deepEqual(missing.queue, [{ locale: 'ja', source, target, sourceHash: hash(raw), status: 'missing' }])
  const stale = report({ ...files, [target]: draft('# 旧文', '# 記事') })
  assert.equal(stale.queue[0].status, 'stale')
  assert.equal(stale.queue[0].sourceHash, hash(raw))
  assert.match(stale.errors[0], /ja\/concepts\/.*sourceHash/)
  assert.match(report({ [target]: '# 記事' }).errors[0], /缺少中文/)
})

test('description 限单行 JSON 字符串，正文不能冒充 frontmatter', () => {
  const raw = '# 文'
  for (const bad of ['" "', '"a\\nb"', '裸字', '"断引号', '"ok"\ndescription: "x"']) {
    const md = draft(raw, '# 記事').replace('"日本語"', bad)
    assert.match(report({ [source]: raw, [target]: md }).errors[0], /description/)
  }
  assert.match(report({ [source]: raw, [target]: draft(raw, raw).slice(4) }).errors.join(), /sourceHash/)
})

test('核对各级标题、表格形状、围栏和显式锚点，忽略代码示例', () => {
  const raw = '# A\n<a id="key"></a>\n## B\n|a\\|b|c|\n|---|---|\n~~~txt\n# no\n[x](bad.md)\n~~~'
  const body = raw.replace('a\\|b', 'd').replace('# no\n[x](bad.md)', 'code')
  assert.equal(compare(raw, body), '')
  for (const [before, after, error] of [
    ['## B', '### B', /headings/], ['d|c', 'd|c|e', /rows/], ['key', 'lost', /anchors/],
    ['~~~txt', '~~~js', /fences/], ['code\n~~~', 'code', /未闭合/],
  ]) assert.match(compare(raw, body.replace(before, after)), error)
})

test('优先同语，缺译回链中文，拒绝失效锚点和缺失文件', () => {
  const raw = '[文](b.md#k)'
  const other = 'concepts/b.md'
  const files = { [other]: '<a id="k"></a>' }
  assert.equal(compare(raw, '[文](../../concepts/b.md#k)', files), '')
  files['ja/' + other] = draft(files[other], files[other])
  assert.equal(compare(raw, '[文](/ja/concepts/b#k)', files), '')
  assert.match(compare(raw, '[文](../../concepts/b.md#k)', files), /链接目标/)
  assert.match(compare(raw, '[文](b.md#lost)', files), /显式锚点/)
  assert.match(compare(raw, '[文](bad.md)', files), /断链/)
})

test('保留外链、图片、引用定义和本地化互动组件', () => {
  const raw = '[a](https://example.org/)\n![x](pic.png)\n[b]: https://example.org/b\n<HandoffLab />'
  const body = raw.replace('pic.png', '../../concepts/pic.png')
  const files = { 'concepts/pic.png': 'image' }
  assert.equal(compare(raw, body, files), '')
  for (const broken of [raw, body.replace('![x]', '[x]'), body.replace('org/b', 'org/c'),
    body.replace('<HandoffLab />', '[実験](/concepts/01-repo-as-source-of-truth#handoff-lab)'),
    body.replace('HandoffLab', 'ReinLab'), body + '\n<HandoffLab />', body.replace('example.org/', 'example.net/')]) {
    assert.ok(compare(raw, broken, files))
  }
})

test('同语实验链接要保留真实锚点，代码示例不会注册实验', () => {
  const raw = '# 文\n<HandoffLab />\n[链接](#handoff-lab)'
  assert.equal(compare(raw, raw), '')
  assert.match(compare(raw, raw.replace('#handoff-lab', '#cleanup-lab')), /显式锚点/)
  assert.match(compare(raw, raw.replace('<HandoffLab />', '<a id="handoff-lab"></a>')), /labs/)
  assert.equal(compare('~~~\n<HandoffLab />\n~~~', '~~~\nexample\n~~~'), '')
})

test('队列覆盖原创文章和反馈，排除首页、外部译作和资料索引', () => {
  const { queue } = report({
    'thinking/notes.md': '# 观察', 'feedback/experiment.md': '# 复盘',
    'index.md': '# 首页', 'references/articles.md': '# 索引', 'works/other-translation.md': '# 译作',
  })
  assert.deepEqual(queue.map(item => item.target), ['ja/thinking/notes.md', 'ja/feedback/experiment.md'])
})

test('可翻译的 C10 演示必须保留一次，代码块内的示例不算', () => {
  const raw = '# 总览\n<C10Guard />'
  const body = '# 概要\n<C10Guard />'
  assert.equal(compare(raw, body), '')
  assert.match(compare(raw, '# 概要'), /anchors/)
  assert.match(compare(raw, body + '\n<C10Guard />'), /anchors/)
  assert.equal(compare('~~~\n<C10Guard />\n~~~', '~~~\nexample\n~~~'), '')
})

test('每种语言的实验都包含相同的阶段、选项、反馈函数和无障碍文案', async () => {
  function shape(value) {
    if (Array.isArray(value)) return value.map(shape)
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
    }
    if (typeof value === 'string') assert.ok(value.trim())
    return typeof value
  }
  for (const locale of translations) assert.deepEqual(shape(labLabels[locale]), shape(labLabels.root))
  for (const lab of inlineLabs) {
    const name = lab.id.replace(/-lab$/, '')
    const { default: copy } = await import('../.vitepress/theme/labs/' + name + '.mjs')
    for (const locale of translations) {
      assert.ok(lab[locale].question.trim() && lab[locale].description.trim())
      assert.deepEqual(shape(copy[locale]), shape(copy.root), locale + '/' + name)
    }
  }
})

test('实践报告和嵌套工具页入队，原始提示词等附件不入队', () => {
  const { queue } = report({
    'practice/demo/README.md': '# Demo',
    'practice/demo/PROMPT.md': '# Original prompt',
    'practice/demo/notes.md': '# Artifact',
    'tools/00-overview.md': '# Map',
    'tools/harnesses/demo.md': '# Tool',
  })
  assert.deepEqual(queue.map(item => item.source), [
    'practice/demo/README.md', 'tools/00-overview.md', 'tools/harnesses/demo.md',
  ])
})

test('实践目录、完整站点 URL 和同语文章链接等价，归档命令和输出不能漂移', () => {
  const demo = 'practice/demo/README.md'
  const manual = 'tools/harnesses/demo.md'
  const article = '# 例\n<HandoffLab />'
  const lab = 'concepts/01-repo-as-source-of-truth'
  const raw = '[试](https://harness.dyu.sh/' + lab + '#handoff-lab)\n~~~sh\nrun\n49\n~~~'
  const body = raw.replace('https://harness.dyu.sh/' + lab, '../../' + lab + '.md')
  const tools = '[档案](../../practice/) [实测](../../practice/demo/)'
  const files = {
    [source]: article, [target]: draft(article, article),
    [demo]: raw, ['ja/' + demo]: draft(raw, body),
    [manual]: tools, ['ja/' + manual]: draft(tools, '[元の資料](../../../practice/) [実験](../../practice/demo/README.md)'),
  }
  assert.deepEqual(report(files).errors, [])
  files['ja/' + demo] = draft(raw, raw)
  assert.match(report(files).errors.join(), /链接目标不符/)
  files['ja/' + demo] = draft(raw, body.replace('49', '41'))
  assert.match(report(files).errors.join(), /与原始记录不符/)
})
