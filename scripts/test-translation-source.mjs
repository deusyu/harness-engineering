import assert from 'node:assert/strict'
import test from 'node:test'
import { translationSource, withTranslationSource } from '../.vitepress/translation-source.mjs'

const source = {
  sourceTitle: 'Example',
  sourceUrl: 'https://example.org/article',
  sourceAuthor: 'Ada Lovelace',
  sourcePublishedAt: '2026-05-20T18:00:00.000Z',
  sourceLanguage: 'en',
}

test('作者与所属机构分开，多人按署名顺序逐个列出', () => {
  for (const sourceAuthor of [
    'A, B, and C (Institute, Lab)',
    'A、B、C（机构；团队）',
    'A; B; C',
  ]) {
    assert.deepEqual(translationSource({ ...source, sourceAuthor }).author,
      ['A', 'B', 'C'].map(name => ({ '@type': 'Person', name })))
  }
  assert.deepEqual(translationSource({ ...source, sourceAuthor: 'A (Research 团队)' }).author,
    { '@type': 'Person', name: 'A' })
})

test('团队保留机构署名，括号内的成员、账号和邮箱不作为作者', () => {
  for (const [sourceAuthor, name] of [
    ['MiniMax Code 团队（Bowen Mao 等，完整名单见附录 A）', 'MiniMax Code 团队'],
    ['Earendil Engineering（Pi 团队）', 'Earendil Engineering'],
    ['Earendil Product（Pi 团队，邮件联系）', 'Earendil Product'],
    ['Anthropic 工程团队 (@AnthropicAI)', 'Anthropic 工程团队'],
  ]) {
    assert.deepEqual(translationSource({ ...source, sourceAuthor }).author,
      { '@type': 'Organization', name })
  }
})

test('出处紧跟标题，保留 frontmatter 与正文，不把插图和脚注当成原文链接', () => {
  const prefix = '---\ntitle: 测试\n---\n\n# 测试\n\n'
  const body = '![图](https://example.org/article/fig.png)\n\n[脚注](https://example.org/article#note)'
  const expected = '> 原文 [Example](https://example.org/article) · Ada Lovelace · 2026-05-20\n\n'
  const result = withTranslationSource(prefix + body, source)
  assert.equal(result, prefix + expected + body)
  assert.equal(withTranslationSource(result, source), result)
  assert.equal(withTranslationSource(body, source), expected + body)
  assert.equal(translationSource(source).datePublished, source.sourcePublishedAt)
})

test('保留已有署名、许可和版本链接，纯文本原题只补链接', () => {
  const tail = '\n> 作者 Ada Lovelace\n> 发布于 2026 年 5 月 20 日\n> 许可 [示例](https://example.org/license)\n\n正文'
  const citation = '> 原文：[Example](https://example.org/article)' + tail
  assert.equal(withTranslationSource(citation, source), citation)
  assert.equal(withTranslationSource('> 原文：Example' + tail, source), citation)
  const partial = '> 原文 [Example](https://example.org/article)'
  assert.equal(withTranslationSource(partial, source), partial + '\n> Ada Lovelace · 2026-05-20')
  const byline = '# 标题\n\nAda Lovelace <sup>1</sup>\n\n正文'
  assert.equal(withTranslationSource(byline, source).split('Ada Lovelace').length, 2)
})

test('不臆测日期，不允许不可信协议，标题作纯文本处理', () => {
  const fm = { ...source, sourceTitle: 'Name [v2] {{x}} <img>', sourcePublishedAt: null }
  assert.equal('datePublished' in translationSource(fm), false)
  const result = withTranslationSource('正文', fm)
  assert.doesNotMatch(result, /null|undefined|\[v2\]|\{\{|<img>/)
  assert.throws(() => withTranslationSource('正文', { ...fm, sourceUrl: 'javascript:alert(1)' }))
})
