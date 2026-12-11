// 运行：node --test practice/02-harness-check/
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { checkRepo, formatReport, GROUPS } from './harness-check.mjs'

const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), 'harness-check.mjs')

function fixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-check-'))
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(root, rel)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs, content)
  }
  return root
}

const byId = (result) => Object.fromEntries(result.groups.flatMap((g) => g.checks).map((c) => [c.id, c]))

test('权重加起来正好 100', () => {
  const total = GROUPS.flatMap((g) => g.checks).reduce((s, c) => s + c.max, 0)
  assert.equal(total, 100)
})

test('空目录 0 分，并给出下一步', () => {
  const r = checkRepo(fixture({}))
  assert.equal(r.score, 0)
  assert.equal(r.max, 100)
  assert.equal(r.next.length, 3)
  assert.ok(r.next.every((n) => n.hint))
})

test('配齐 harness 的 TypeScript 仓库满分', () => {
  const root = fixture({
    'AGENTS.md': '# 项目\n\n跑 `npm run check` 再提交。细节见 [架构](docs/architecture.md)。\n',
    'docs/architecture.md': '# 架构\n',
    'package.json': JSON.stringify({
      scripts: { test: 'vitest run', lint: 'eslint .', check: 'npm run lint && npm test' },
      devDependencies: { prettier: '^3' },
    }),
    'eslint.config.js': 'export default []\n',
    'tsconfig.json': '{ "compilerOptions": { "strict": true } }\n',
    'src/a.ts': 'export const a = 1\n',
    'src/a.test.ts': '',
    'src/b.test.ts': '',
    'src/c.test.ts': '',
    '.github/workflows/ci.yml': 'jobs:\n  ci:\n    steps:\n      - run: npm run check\n',
    '.husky/pre-commit': 'npx lint-staged\n',
    '.claude/settings.json': JSON.stringify({ hooks: { PostToolUse: [] } }),
    'PLAN.md': '# 计划\n',
    '.claude/commands/ship.md': '跑检查然后提交\n',
    'scripts/check-imports.mjs': '',
  })
  const r = checkRepo(root)
  const failed = Object.values(byId(r)).filter((c) => c.status !== 'pass')
  assert.deepEqual(failed.map((c) => c.id), [])
  assert.equal(r.score, 100)
  assert.equal(r.next.length, 0)
})

test('说明文件过长只给部分分或不给分', () => {
  const long = (n) => '- 规则\n'.repeat(n)
  assert.equal(byId(checkRepo(fixture({ 'AGENTS.md': long(300) })))['map.size'].status, 'partial')
  assert.equal(byId(checkRepo(fixture({ 'CLAUDE.md': long(800) })))['map.size'].status, 'fail')
})

test('npm 默认的占位 test 脚本不算测试入口', () => {
  const root = fixture({
    'package.json': JSON.stringify({ scripts: { test: 'echo "Error: no test specified" && exit 1' } }),
  })
  assert.equal(byId(checkRepo(root))['gate.oneCommand'].status, 'fail')
})

test('Go 项目：类型、格式化、一条命令测试都算有，lint 给部分分', () => {
  const root = fixture({ 'go.mod': 'module x\n', 'main.go': 'package main\n', 'main_test.go': '' })
  const c = byId(checkRepo(root))
  assert.equal(c['gate.types'].status, 'pass')
  assert.equal(c['gate.format'].status, 'pass')
  assert.equal(c['gate.lint'].status, 'partial')
  assert.equal(c['gate.oneCommand'].status, 'partial') // 有 go test，没有 lint/check 入口
})

test('Python 项目从 pyproject.toml 读出 ruff 和 mypy', () => {
  const root = fixture({
    'pyproject.toml': '[tool.ruff]\nline-length = 100\n\n[tool.mypy]\nstrict = true\n',
    'pkg/__init__.py': '',
    'tests/test_a.py': '',
  })
  const c = byId(checkRepo(root))
  assert.equal(c['gate.lint'].status, 'pass')
  assert.equal(c['gate.format'].status, 'pass')
  assert.equal(c['gate.types'].status, 'pass')
})

test('git 仓库里遵守 .gitignore，不把 node_modules 里的东西算进来', () => {
  const root = fixture({
    '.gitignore': 'node_modules/\n',
    'node_modules/x/AGENTS.md': '# 不该被算\n',
    'node_modules/x/eslint.config.js': '',
    'README.md': '# x\n',
  })
  try {
    execFileSync('git', ['init', '-q'], { cwd: root })
  } catch {
    return // 没有 git 时跳过
  }
  const c = byId(checkRepo(root))
  assert.equal(c['map.exists'].status, 'fail')
  assert.equal(c['gate.lint'].status, 'fail')
})

test('报告和命令行：--json 可解析，--min 不达标退出码为 1', () => {
  const root = fixture({ 'AGENTS.md': '# x\n' })
  const text = formatReport(checkRepo(root))
  assert.match(text, /总分 \d+ \/ 100/)
  const out = execFileSync(process.execPath, [CLI, root, '--json'], { encoding: 'utf8' })
  assert.equal(JSON.parse(out).tool, 'harness-check')
  assert.throws(
    () => execFileSync(process.execPath, [CLI, root, '--min', '90'], { stdio: 'ignore' }),
    (e) => e.status === 1
  )
  assert.throws(
    () => execFileSync(process.execPath, [CLI, root, '--bogus'], { stdio: 'ignore' }),
    (e) => e.status === 2
  )
})
