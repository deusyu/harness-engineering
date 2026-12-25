// check-design-tokens.mjs 的单元测试：守卫自己也要被证伪，确认它真的会红。
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkTokens, findViolations } from './check-design-tokens.mjs'

const count = (css, options) => findViolations(css, options).length

test('间距、字号、圆角和触控高度的裸像素都会被拦下', () => {
  assert.equal(count('.a { margin: 0 0 19px; }'), 1)
  assert.equal(count('.a { padding-inline: calc(var(--space-8) + 3px); }'), 1)
  assert.equal(count('.a { gap: 14px }'), 1)
  assert.equal(count('.a { font-size: clamp(14px, 2vw, 16px); }'), 1)
  assert.equal(count('.a { font: 600 21px/1.5 serif; }'), 1)
  assert.equal(count('.a { border-radius: 7px; }'), 1)
  assert.equal(count('.a { min-height: 44px; }'), 1)
  assert.equal(count('.a { & .b { margin-top: -22px; } }'), 1)
})

test('换成 rem 或 pt 也绕不过去', () => {
  assert.equal(count('.a { margin: 1.17rem; }'), 1)
  assert.equal(count('.a { font-size: 11pt; }'), 1)
  assert.equal(count('.a { padding: 0rem .5em; }'), 0)
})

test('局部变量不能成为绕过刻度的后门，token 文件除外', () => {
  assert.equal(count('.a { --gap: 5px; }'), 1)
  assert.equal(count(':root { --space-4: 4px; }', { tokenFile: true }), 0)
})

test('token、1px 细线、行高、尺寸和相对单位不误报', () => {
  assert.equal(count('.a { margin: 0 var(--space-16); border: 1px solid; inset: 3px; }'), 0)
  assert.equal(count('.a { font: 400 var(--type-15)/24px serif; margin-bottom: -1px; }'), 0)
  assert.equal(count('.a { padding: .13em .3em; width: 17px; border-radius: 50%; }'), 0)
  assert.equal(count(".a::after { content: 'margin: 9px;'; } /* gap: 9px; */"), 0)
})

test('断点只认清单，容器查询不受限', () => {
  assert.equal(count('@media (max-width: 680px) { .a { color: red } }'), 1)
  assert.equal(count('@media (width < 700px) { .a { color: red } }'), 1)
  assert.equal(count('@media (min-width: 768px) and (max-width: 959px) { .a { color: red } }'), 0)
  assert.equal(count('@container lab (width < 520px) { .a { color: red } }'), 0)
})

test('例外必须写原因，且只对同一行有效', () => {
  assert.equal(count('.a { gap: 9px; /* token-ok: 光学对齐 */ }'), 0)
  assert.equal(count('.a { gap: 9px; /* token-ok: */ }'), 1)
  assert.equal(count('.a {\n /* token-ok: 光学对齐 */\n gap: 9px; }'), 1)
})

test('违规行号指向源文件的真实行', () => {
  assert.equal(findViolations('.a {\n  /* 说明\n     两行 */\n  gap: 9px;\n}')[0].line, 4)
})

test('token 名实不符、与 DESIGN.md 不同步都会报错', () => {
  assert.equal(checkTokens(':root { --space-16: 15px; }', '`--space-16`').length, 1)
  assert.equal(checkTokens(':root { --space-16: 16px; }', '').length, 1)
  assert.equal(checkTokens(':root { --space-16: 16px; }', '`--space-16` `--space-99`').length, 1)
  assert.equal(checkTokens(':root { --space-16: 16px; }', '`--space-16`').length, 0)
})
