#!/usr/bin/env node
/**
 * harness-check：给一个仓库做「harness 体检」，按课程各讲打分。
 *
 * 设计约束：
 *   - 零依赖，只用 Node 标准库（Node >= 18），复制单个文件即可运行。
 *   - 只读、零网络：不执行仓库里的任何命令，只看文件是否存在、读少量配置。
 *   - 语言中立、判断宽松：分数是提示，不是标准。
 *
 * 用法：
 *   node harness-check.mjs [仓库目录]        # 人类可读报告
 *   node harness-check.mjs [目录] --json     # 机器可读（给 Agent 带教时验收用）
 *   node harness-check.mjs [目录] --min 60   # 低于 60 分时退出码为 1（可放进 CI）
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const VERSION = '0.1.0'

const SKIP_DIRS = new Set([
  '.git', 'node_modules', 'dist', 'build', 'out', 'target', 'vendor',
  '.venv', 'venv', '__pycache__', '.next', '.nuxt', '.turbo', '.cache', 'coverage',
])
const MAX_FILES = 50000
const MAX_READ_BYTES = 1024 * 1024

// ---------------------------------------------------------------------------
// 文件清单
// ---------------------------------------------------------------------------

/** 仓库内文件的相对路径（`/` 分隔）。优先用 git（遵守 .gitignore），否则手动遍历。 */
export function listFiles(root) {
  try {
    const out = execFileSync(
      'git',
      // 关掉 fsmonitor：仓库本地 git 配置可以借它执行任意命令，体检脚本必须只读
      ['-C', root, '-c', 'core.fsmonitor=false', 'ls-files', '--cached', '--others', '--exclude-standard', '-z'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }
    )
    // 在子目录里跑时 git 仍按该目录相对输出，正好是我们要的
    const files = out.split('\0').filter(Boolean)
    if (files.length > 0) return files.slice(0, MAX_FILES)
  } catch {
    /* 不是 git 仓库或没有 git：退回遍历 */
  }
  const files = []
  const walk = (dir) => {
    let ents
    try {
      ents = fs.readdirSync(path.join(root, dir), { withFileTypes: true })
    } catch {
      return
    }
    for (const ent of ents) {
      if (files.length >= MAX_FILES) return
      const rel = dir ? `${dir}/${ent.name}` : ent.name
      if (ent.isDirectory()) {
        if (!SKIP_DIRS.has(ent.name)) walk(rel)
      } else if (ent.isFile()) {
        files.push(rel)
      }
    }
  }
  walk('')
  return files
}

class Repo {
  constructor(root) {
    this.root = path.resolve(root)
    this.files = listFiles(this.root)
    this.set = new Set(this.files)
    this.cache = new Map()
  }
  has(rel) {
    return this.set.has(rel)
  }
  /** 匹配正则的文件（相对路径）。 */
  find(re) {
    return this.files.filter((f) => re.test(f))
  }
  read(rel) {
    if (this.cache.has(rel)) return this.cache.get(rel)
    let text = null
    try {
      const abs = path.join(this.root, rel)
      const st = fs.statSync(abs)
      if (st.isFile() && st.size <= MAX_READ_BYTES) text = fs.readFileSync(abs, 'utf8')
    } catch {
      text = null
    }
    this.cache.set(rel, text)
    return text
  }
  json(rel) {
    const t = this.read(rel)
    if (t == null) return null
    try {
      return JSON.parse(t)
    } catch {
      return null
    }
  }
  /** 第一个存在且内容匹配 re 的文件。 */
  grep(files, re) {
    for (const f of files) {
      const t = this.read(f)
      if (t != null && re.test(t)) return f
    }
    return null
  }
}

// ---------------------------------------------------------------------------
// 检查项
// ---------------------------------------------------------------------------

const MAP_FILES = [
  'AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.github/copilot-instructions.md',
  '.cursorrules', '.windsurfrules', '.clinerules',
]
const RUNNER_RE =
  /(^|[\s`$(])(npm|pnpm|yarn|bun|npx|make|just|task|pytest|python3? -m|uv run|poetry run|hatch run|tox|nox|go (test|build|vet|run)|cargo|mvn|gradle|\.\/gradlew|dotnet|bundle exec|rake|mix|deno|bash scripts\/|sh scripts\/|\.\/scripts\/)\b/m

const pass = (detail) => ({ status: 'pass', ratio: 1, detail })
const partial = (ratio, detail, hint) => ({ status: 'partial', ratio, detail, hint })
const fail = (hint, detail = '') => ({ status: 'fail', ratio: 0, detail, hint })

function mapFiles(repo) {
  const found = MAP_FILES.filter((f) => repo.has(f))
  found.push(...repo.find(/^\.cursor\/rules\/.+\.mdc?$/))
  return found
}

function packageJson(repo) {
  return repo.json('package.json')
}

function pyproject(repo) {
  return repo.read('pyproject.toml') ?? ''
}

function langs(repo) {
  const pkg = packageJson(repo)
  return {
    js: !!pkg || repo.find(/\.(m|c)?[jt]sx?$/).length > 0,
    ts: repo.has('tsconfig.json') || repo.find(/\.tsx?$/).length > 0,
    py: repo.has('pyproject.toml') || repo.has('setup.py') || repo.find(/\.py$/).length > 0,
    go: repo.has('go.mod'),
    rust: repo.has('Cargo.toml'),
    jvm: repo.has('pom.xml') || repo.find(/(^|\/)build\.gradle(\.kts)?$/).length > 0,
    dotnet: repo.find(/\.(csproj|fsproj|sln)$/).length > 0,
    swift: repo.has('Package.swift'),
  }
}

export const GROUPS = [
  {
    id: 'map',
    title: '地图：给 Agent 的说明书',
    lesson: '第 2 讲',
    checks: [
      {
        id: 'map.exists',
        title: '有给 Agent 的说明文件',
        max: 10,
        run(repo) {
          const found = mapFiles(repo)
          if (found.length) return pass(found.slice(0, 3).join('、'))
          return fail('在仓库根目录建一个 AGENTS.md（或 CLAUDE.md），写清项目是什么、怎么跑、有哪些约定。')
        },
      },
      {
        id: 'map.size',
        title: '说明文件短小，像目录不像百科',
        max: 5,
        run(repo) {
          const found = mapFiles(repo)
          if (!found.length) return fail('先有说明文件，再控制长度。')
          const main = found[0]
          const lines = (repo.read(main) ?? '').split('\n').length
          if (lines <= 150) return pass(`${main} 共 ${lines} 行`)
          if (lines <= 400)
            return partial(0.5, `${main} 共 ${lines} 行`, '控制在 150 行以内：只放索引和硬规则，细节拆到子目录或 docs/，用链接指过去。')
          return fail('说明文件太长，Agent 每次都要读完。只留索引和硬规则，其余拆出去。', `${main} 共 ${lines} 行`)
        },
      },
      {
        id: 'map.commands',
        title: '说明文件写了怎么跑构建和测试',
        max: 8,
        run(repo) {
          const found = mapFiles(repo)
          const hit = repo.grep(found, RUNNER_RE)
          if (hit) return pass(`${hit} 里有可执行的命令`)
          return fail('在说明文件里写出一条命令就能跑测试和检查，例如 `npm test`、`pytest`、`make check`。Agent 不会猜。')
        },
      },
      {
        id: 'map.disclosure',
        title: '渐进式披露：说明文件指向更深的文档',
        max: 7,
        run(repo) {
          const nested = repo.find(/.+\/(AGENTS|CLAUDE)\.md$/)
          if (nested.length) return pass(`子目录说明 ${nested.length} 份，如 ${nested[0]}`)
          const linker = repo.grep(mapFiles(repo), /\]\((?!https?:)[^)]+\.md[^)]*\)|(^|\s)@[\w./-]+\.md/m)
          if (linker) return pass(`${linker} 链接到了其他文档`)
          if (repo.find(/^docs\/.+\.md$/).length)
            return partial(0.5, '有 docs/ 目录', '在说明文件里用链接指向 docs/ 中的具体文档，Agent 才知道去哪里找。')
          return fail('把细节写成独立文档（docs/ 或子目录 AGENTS.md），说明文件只放链接。')
        },
      },
    ],
  },
  {
    id: 'gate',
    title: '守门：坏结果过不去',
    lesson: '第 3 讲',
    checks: [
      {
        id: 'gate.lint',
        title: '有 linter 配置',
        max: 8,
        run(repo) {
          const files = repo.find(
            /(^|\/)(eslint\.config\.[cm]?[jt]s|\.eslintrc(\.\w+)?|biome\.jsonc?|\.oxlintrc\.json|ruff\.toml|\.ruff\.toml|\.flake8|\.pylintrc|\.golangci\.(ya?ml|toml|json)|clippy\.toml|\.clippy\.toml|\.rubocop\.yml|\.swiftlint\.ya?ml|detekt\.ya?ml|\.credo\.exs|checkstyle\.xml|phpcs\.xml(\.dist)?|\.stylelintrc(\.\w+)?|\.markdownlint(\.\w+)?|\.shellcheckrc)$/
          )
          if (files.length) return pass(files.slice(0, 3).join('、'))
          if (/\[tool\.(ruff|pylint|flake8)/.test(pyproject(repo))) return pass('pyproject.toml 里有 lint 配置')
          const pkg = packageJson(repo)
          if (pkg && (pkg.eslintConfig || pkg.devDependencies?.eslint || pkg.devDependencies?.['@biomejs/biome']))
            return pass('package.json 里有 lint 依赖或配置')
          const l = langs(repo)
          if (l.go || l.rust)
            return partial(0.5, l.go ? 'Go 自带 go vet' : 'Rust 自带 clippy', '加一份 lint 配置（golangci-lint / clippy.toml），把团队规则写成机器能查的规则。')
          return fail('加一个 linter（如 ESLint、Biome、Ruff、golangci-lint），并把项目里反复出现的错误写成规则。')
        },
      },
      {
        id: 'gate.format',
        title: '有自动格式化',
        max: 4,
        run(repo) {
          const files = repo.find(
            /(^|\/)(\.prettierrc(\.\w+)?|prettier\.config\.[cm]?[jt]s|biome\.jsonc?|rustfmt\.toml|\.rustfmt\.toml|\.clang-format|\.swift-format|dprint\.jsonc?|\.scalafmt\.conf|\.php-cs-fixer(\.dist)?\.php)$/
          )
          if (files.length) return pass(files[0])
          if (/\[tool\.(black|ruff\.format|ruff)\]/.test(pyproject(repo))) return pass('pyproject.toml 里有格式化配置')
          const pkg = packageJson(repo)
          if (pkg && (pkg.prettier || pkg.devDependencies?.prettier)) return pass('package.json 里有 prettier')
          const l = langs(repo)
          if (l.go) return pass('Go 用 gofmt')
          if (l.rust) return pass('Rust 用 rustfmt')
          return fail('加一个格式化工具（Prettier、Black、Ruff format 等），让风格问题不再占用评审和 Agent 的注意力。')
        },
      },
      {
        id: 'gate.types',
        title: '有类型检查',
        max: 6,
        run(repo) {
          const l = langs(repo)
          if (l.go || l.rust || l.jvm || l.dotnet || l.swift) return pass('静态类型语言，编译即检查')
          if (repo.has('tsconfig.json')) {
            const t = repo.read('tsconfig.json') ?? ''
            if (/"strict"\s*:\s*true/.test(t)) return pass('tsconfig.json 开了 strict')
            return partial(0.5, '有 tsconfig.json，但没看到 strict: true', '打开 "strict": true，让类型系统替你拦住一类错误。')
          }
          const pyTypes =
            repo.has('mypy.ini') || repo.has('.mypy.ini') || repo.has('pyrightconfig.json') ||
            /\[tool\.(mypy|pyright|basedpyright)\]/.test(pyproject(repo))
          if (pyTypes) return pass('有 mypy / pyright 配置')
          if (l.py) return fail('Python 项目加上 mypy 或 pyright，并在 CI 里跑。')
          if (l.js) return fail('JavaScript 项目考虑迁到 TypeScript，或至少用 // @ts-check 加 JSDoc 类型。')
          return fail('没识别出项目语言。若是动态语言，加一个类型检查器。')
        },
      },
      {
        id: 'gate.tests',
        title: '有测试',
        max: 9,
        run(repo) {
          const tests = repo.find(
            /(^|\/)(tests?|__tests__|spec|specs)\/.+\.\w+$|(_test\.(go|py)|\.(test|spec)\.[cm]?[jt]sx?|(^|\/)test_[^/]+\.py|Tests?\.(java|kt|cs)|_spec\.rb|_test\.exs)$/
          )
          if (tests.length >= 3) return pass(`找到 ${tests.length} 个测试文件`)
          if (tests.length) return partial(0.6, `只找到 ${tests.length} 个测试文件`, '给最容易被 Agent 改坏的地方补测试，测试是 Agent 唯一能自己看到的「对错」。')
          return fail('还没有测试。先给核心路径写几个，测试失败是 Agent 最直接的反馈。')
        },
      },
      {
        id: 'gate.oneCommand',
        title: '一条命令就能跑测试和检查',
        max: 8,
        run(repo) {
          const l = langs(repo)
          const pkg = packageJson(repo)
          const scripts = pkg?.scripts ?? {}
          const makefile = ['Makefile', 'makefile', 'GNUmakefile'].map((f) => repo.read(f)).find((t) => t != null) ?? ''
          const just = repo.read('justfile') ?? repo.read('Justfile') ?? ''
          const task = repo.read('Taskfile.yml') ?? repo.read('Taskfile.yaml') ?? ''
          const runners = `${makefile}\n${just}\n${task}`
          const py = pyproject(repo)

          const hasTest =
            (scripts.test && !/no test specified/.test(scripts.test)) ||
            /^\s*['"]?test['"]?\s*:/m.test(runners) ||
            repo.has('tox.ini') || repo.has('noxfile.py') ||
            /\[tool\.(poe|hatch\.envs|pdm\.scripts|taskipy)/.test(py) ||
            l.go || l.rust
          const hasCheck =
            Object.keys(scripts).some((k) => /^(lint|check|typecheck|verify|ci)(:|$)/.test(k)) ||
            /^\s*['"]?(lint|check|verify|ci)['"]?\s*:/m.test(runners) ||
            repo.has('.pre-commit-config.yaml') || repo.has('tox.ini') || repo.has('noxfile.py')

          if (hasTest && hasCheck) return pass('测试和检查都有统一入口')
          if (hasTest) return partial(0.6, '有测试入口，没看到 lint/check 入口', '加一个 `lint` 或 `check` 命令，把 lint、类型检查、测试串在一起，Agent 改完跑一条就知道对不对。')
          if (hasCheck) return partial(0.4, '有检查入口，没看到测试入口', '加一个 `test` 命令（package.json scripts、Makefile 目标等）。')
          return fail('在 package.json scripts、Makefile 或 justfile 里定义 `test` 和 `check`，并写进说明文件。')
        },
      },
    ],
  },
  {
    id: 'mech',
    title: '机械化：规则自动执行',
    lesson: '第 3–4 讲',
    checks: [
      {
        id: 'mech.ci',
        title: '有 CI',
        max: 8,
        run(repo) {
          const ci = ciFiles(repo)
          if (ci.length) return pass(ci.slice(0, 2).join('、'))
          return fail('加一个 CI（如 GitHub Actions），让每次提交都自动跑检查，规则不靠记性。')
        },
      },
      {
        id: 'mech.ciRuns',
        title: 'CI 真的在跑测试或检查',
        max: 4,
        run(repo) {
          const ci = ciFiles(repo)
          if (!ci.length) return fail('先有 CI。')
          const hit = repo.grep(ci, /\b(test|lint|check|verify|typecheck|pytest|clippy|vet)\b/i)
          if (hit) return pass(`${hit} 里跑了检查`)
          return fail('CI 里加上测试和 lint 步骤，只构建不检查等于没有门。')
        },
      },
      {
        id: 'mech.precommit',
        title: '提交前自动检查（pre-commit 钩子）',
        max: 4,
        run(repo) {
          const files = repo.find(/^(\.pre-commit-config\.ya?ml|\.husky\/.+|\.githooks\/.+|lefthook\.ya?ml|\.lefthook\.ya?ml|\.lintstagedrc(\.\w+)?|lint-staged\.config\.[cm]?js)$/)
          if (files.length) return pass(files[0])
          const pkg = packageJson(repo)
          if (pkg && (pkg['lint-staged'] || pkg['simple-git-hooks'] || pkg.husky)) return pass('package.json 里配了提交钩子')
          return fail('加一个 pre-commit 钩子（pre-commit、husky、lefthook 等），在提交前就拦住问题。')
        },
      },
      {
        id: 'mech.agentHooks',
        title: 'Agent 钩子：Agent 改完自动跑检查',
        max: 4,
        run(repo) {
          const settings = repo.find(/^(\.claude\/settings(\.local)?\.json|\.cursor\/hooks\.json|\.gemini\/settings\.json|\.codex\/hooks\.json)$/)
          const hit = repo.grep(settings, /"hooks"\s*:/)
          if (hit) return pass(hit)
          if (repo.has('.cursor/hooks.json') || repo.has('.codex/hooks.json')) return pass('有 Agent 钩子配置')
          return fail('给 Agent 配一个钩子（如 Claude Code 的 PostToolUse），每次改完文件自动跑格式化或 lint，错误当场回给 Agent。')
        },
      },
    ],
  },
  {
    id: 'loop',
    title: '循环与熵：让 Agent 自己跑、自己收拾',
    lesson: '第 4–5 讲',
    checks: [
      {
        id: 'loop.plan',
        title: '有计划或进度文件，跨会话不失忆',
        max: 5,
        run(repo) {
          const files = repo.find(
            /^(PLAN|PLANS|PROGRESS|TODO|IMPLEMENTATION_PLAN|ROADMAP)\.md$|^progress\.(md|txt|json)$|^(docs\/)?(exec-plans|plans|specs)\/.+|^\.agent\/.+/i
          )
          if (files.length) return pass(files[0])
          return fail('建一个 PLAN.md 或 progress 文件，让 Agent 把做到哪、下一步是什么写下来，下次会话接着做。')
        },
      },
      {
        id: 'loop.runner',
        title: '有可复用的 Agent 工作流（循环、命令或技能）',
        max: 5,
        run(repo) {
          const files = repo.find(
            /(^|\/)(ralph\.ya?ml|PROMPT\.md|[^/]*loop[^/]*\.(sh|py|mjs|js|ts))$|^\.claude\/(commands|skills|agents)\/.+|^\.codex\/prompts\/.+|^\.github\/prompts\/.+|^\.cursor\/commands\/.+/i
          )
          if (files.length) return pass(files[0])
          return fail('把常做的事写成可复用的工作流：一个循环脚本、一个斜杠命令或一个技能，让 Agent 按同样步骤反复跑。')
        },
      },
      {
        id: 'entropy.custom',
        title: '有项目专属的约束检查（不止通用 lint）',
        max: 5,
        run(repo) {
          const files = repo.find(
            /(^|\/)(scripts?|tools?|bin)\/(check|verify|lint|guard|validate|audit)[-_][^/]+$|(^|\/)\.dependency-cruiser\.[cm]?js$|(^|\/)\.importlinter$|(^|\/)eslint-(rules|plugin)[^/]*\/|(^|\/)arch(itecture)?[-_]?tests?\//i
          )
          if (files.length) return pass(files[0])
          if (/\[tool\.importlinter\]/.test(pyproject(repo))) return pass('pyproject.toml 里有 import-linter')
          return fail('把 Agent 反复犯的错写成专属检查脚本（如 scripts/check-*.sh），让「下次注意」变成「下次过不去」。')
        },
      },
    ],
  },
]

function ciFiles(repo) {
  return repo.find(
    /^(\.github\/workflows\/.+\.ya?ml|\.gitlab-ci\.yml|\.circleci\/config\.yml|azure-pipelines\.yml|Jenkinsfile|\.buildkite\/.+|bitbucket-pipelines\.yml|\.drone\.yml|\.woodpecker(\.yml|\/.+))$/
  )
}

// ---------------------------------------------------------------------------
// 打分
// ---------------------------------------------------------------------------

export function checkRepo(root) {
  const repo = new Repo(root)
  let score = 0
  let max = 0
  const groups = GROUPS.map((g) => {
    let gs = 0
    let gm = 0
    const checks = g.checks.map((c) => {
      let r
      try {
        r = c.run(repo)
      } catch (e) {
        r = fail(`检查出错：${e.message}`)
      }
      const s = Math.round(c.max * r.ratio)
      gs += s
      gm += c.max
      return { id: c.id, title: c.title, status: r.status, score: s, max: c.max, detail: r.detail || '', hint: r.hint || '' }
    })
    score += gs
    max += gm
    return { id: g.id, title: g.title, lesson: g.lesson, score: gs, max: gm, checks }
  })
  const next = groups
    .flatMap((g) => g.checks.map((c) => ({ ...c, lesson: g.lesson })))
    .filter((c) => c.status !== 'pass')
    .sort((a, b) => b.max - b.score - (a.max - a.score))
    .slice(0, 3)
    .map((c) => ({ id: c.id, title: c.title, lesson: c.lesson, gain: c.max - c.score, hint: c.hint }))
  return { tool: 'harness-check', version: VERSION, root: repo.root, fileCount: repo.files.length, score, max, groups, next }
}

// ---------------------------------------------------------------------------
// 输出
// ---------------------------------------------------------------------------

function painter(enabled) {
  const wrap = (code) => (s) => (enabled ? `\x1b[${code}m${s}\x1b[0m` : s)
  return { green: wrap(32), yellow: wrap(33), red: wrap(31), dim: wrap(2), bold: wrap(1) }
}

function bar(score, max, width = 20) {
  const n = Math.round((score / max) * width)
  return '█'.repeat(n) + '░'.repeat(width - n)
}

export function formatReport(result, { color = false } = {}) {
  const c = painter(color)
  const icon = { pass: c.green('✓'), partial: c.yellow('△'), fail: c.red('✗') }
  const lines = []
  lines.push(c.bold(`harness 体检 · ${result.root}`))
  lines.push(`总分 ${c.bold(String(result.score))} / ${result.max}  ${bar(result.score, result.max)}`)
  lines.push('')
  for (const g of result.groups) {
    lines.push(`${c.bold(g.title)}  ${c.dim(g.lesson)}  ${g.score}/${g.max}`)
    for (const ch of g.checks) {
      const detail = ch.detail ? c.dim(`  ${ch.detail}`) : ''
      lines.push(`  ${icon[ch.status]} ${ch.title}${detail}`)
    }
    lines.push('')
  }
  if (result.next.length) {
    lines.push(c.bold('下一步（按能涨的分数排序）'))
    result.next.forEach((n, i) => {
      lines.push(`  ${i + 1}. ${n.title}  ${c.dim(`+${n.gain} 分 · ${n.lesson}`)}`)
      lines.push(`     ${n.hint}`)
    })
  } else {
    lines.push(c.green('全部通过。分数只是提示：真正的检验是 Agent 在你的仓库里少返工了多少。'))
  }
  return lines.join('\n')
}

const HELP = `harness-check ${VERSION}：给仓库做 harness 体检，按课程各讲打分（满分 100）。

用法：
  node harness-check.mjs [目录] [--json] [--min <分数>]

选项：
  --json        输出 JSON，方便 Agent 或脚本读取
  --min <分数>  总分低于该值时退出码为 1，可放进 CI
  -h, --help    显示帮助
  -v, --version 显示版本

只读、零网络、不执行仓库里的任何命令。`

export function main(argv) {
  let dir = '.'
  let json = false
  let min = null
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '-h' || a === '--help') {
      console.log(HELP)
      return 0
    }
    if (a === '-v' || a === '--version') {
      console.log(VERSION)
      return 0
    }
    if (a === '--json') json = true
    else if (a === '--min') {
      min = Number(argv[++i])
      if (!Number.isFinite(min)) {
        console.error('--min 需要一个数字')
        return 2
      }
    } else if (a.startsWith('-')) {
      console.error(`未知选项：${a}\n\n${HELP}`)
      return 2
    } else dir = a
  }
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    console.error(`不是目录：${dir}`)
    return 2
  }
  const result = checkRepo(dir)
  if (json) console.log(JSON.stringify(result, null, 2))
  else console.log(formatReport(result, { color: process.stdout.isTTY && !process.env.NO_COLOR }))
  if (min != null && result.score < min) return 1
  return 0
}

const self = fileURLToPath(import.meta.url)
let invoked = false
try {
  invoked = !!process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(self)
} catch {
  invoked = false
}
if (invoked) process.exitCode = main(process.argv.slice(2))
