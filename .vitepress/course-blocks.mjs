/**
 * 课程交互块：讲义 Markdown 里写 `::: quiz` / `::: checklist` / `::: sort` / `::: progress`，
 * 构建期解析成主题组件（CourseQuiz / CourseChecklist / CourseSort / CourseProgress）。
 *
 * 设计约束（见 course/AGENTS.md）：
 *   - 题目、选项、卡片都写在讲义源文件里，组件只负责渲染——起草仍可交给智能体按模板生成。
 *   - 源文本本身就是可读的「题目 + 答案解析」：.md 副本与 llms 全文原样保留它，GitHub 上也能读。
 *   - 写错格式不静默：解析失败直接抛错让构建失败，报错信息里写明正确写法（lint 报错 = 修复指令）。
 *
 * 写法速查：
 *
 *   ::: quiz 题干（单选：恰好一个 [x]；多选：多个 [x]）
 *   - [ ] 选项 —— 为什么不对
 *   - [x] 选项 —— 为什么对
 *   :::
 *
 *   ::: checklist
 *   - [ ] 一条能客观判断做没做到的自检项（3–5 条）
 *   :::
 *
 *   ::: sort 小游戏标题
 *   - 卡片 | 前馈·计算性 | 放对后显示的解释
 *   :::
 *
 *   ::: progress 一句说明
 *   :::
 */

const SEP = ' —— '
export const QUADRANTS = ['前馈·计算性', '前馈·推理性', '反馈·计算性', '反馈·推理性']

const COMPONENT = {
  quiz: 'CourseQuiz',
  checklist: 'CourseChecklist',
  sort: 'CourseSort',
  progress: 'CourseProgress',
}

function fail(env, line, msg) {
  // VitePress 先剥掉 frontmatter 再交给 markdown-it，所以行号从 frontmatter 之后起算。
  const where = `${env?.relativePath ?? '(unknown)'} 正文第 ${line + 1} 行（frontmatter 之后起算）`
  throw new Error(`[course-blocks] ${where}: ${msg}\n（写法速查见 .vitepress/course-blocks.mjs 顶部注释与 course/AGENTS.md）`)
}

function listItems(body, env, firstLine, kind) {
  const items = []
  body.forEach((raw, i) => {
    const text = raw.trim()
    if (!text) return
    const m = text.match(/^[-*]\s+(.*)$/)
    if (!m) fail(env, firstLine + i, `::: ${kind} 里每一行都必须是以 "- " 开头的列表项，这一行不是：${text}`)
    items.push({ text: m[1], line: firstLine + i })
  })
  return items
}

function parseQuiz(md, env, header, items, startLine) {
  if (!header) fail(env, startLine, '::: quiz 后面要写题干，例如 "::: quiz 只有反馈、没有前馈会怎样？"')
  if (items.length < 2) fail(env, startLine, '::: quiz 至少要有 2 个选项')
  const options = items.map(({ text, line }) => {
    const m = text.match(/^\[([ xX])\]\s+(.*)$/)
    if (!m) fail(env, line, '选项要以 "[x] "（正确）或 "[ ] "（错误）开头')
    const idx = m[2].indexOf(SEP)
    if (idx === -1) fail(env, line, `选项要写成「选项${SEP}解析」，用前后带空格的 "——" 分隔；每个选项都要有解析`)
    const label = m[2].slice(0, idx).trim()
    const explain = m[2].slice(idx + SEP.length).trim()
    if (!label || !explain) fail(env, line, '选项文字和解析都不能为空')
    return { html: md.renderInline(label, env), explain: md.renderInline(explain, env), correct: m[1] !== ' ' }
  })
  const correct = options.filter((o) => o.correct).length
  if (correct === 0) fail(env, startLine, '::: quiz 至少要有一个 "[x]" 正确选项')
  return { question: md.renderInline(header, env), multi: correct > 1, options }
}

function parseChecklist(md, env, header, items, startLine) {
  if (items.length < 3 || items.length > 5) {
    fail(env, startLine, `::: checklist 要有 3–5 条（现在 ${items.length} 条）：太少起不到自检作用，太多读者不会勾完`)
  }
  return {
    caption: header ? md.renderInline(header, env) : '',
    items: items.map(({ text }) => md.renderInline(text.replace(/^\[[ xX]\]\s+/, ''), env)),
  }
}

function parseSort(md, env, header, items, startLine) {
  if (!header) fail(env, startLine, '::: sort 后面要写小游戏标题')
  if (items.length < 4) fail(env, startLine, '::: sort 至少要有 4 张卡片')
  const cards = items.map(({ text, line }, i) => {
    const parts = text.split('|').map((s) => s.trim())
    if (parts.length !== 3) fail(env, line, '卡片要写成「卡片文字 | 象限 | 解释」，正好三段')
    const [label, answer, explain] = parts
    if (!QUADRANTS.includes(answer)) {
      fail(env, line, `象限「${answer}」不认识，只能是：${QUADRANTS.join('、')}`)
    }
    if (!label || !explain) fail(env, line, '卡片文字和解释都不能为空')
    return { id: i, html: md.renderInline(label, env), answer, explain: md.renderInline(explain, env) }
  })
  for (const q of QUADRANTS) {
    if (!cards.some((c) => c.answer === q)) fail(env, startLine, `::: sort 里「${q}」一张卡片都没有，四格都要有卡片`)
  }
  return { title: md.renderInline(header, env), cards }
}

function parseProgress(md, env, header) {
  return { caption: header ? md.renderInline(header, env) : '' }
}

const PARSERS = { quiz: parseQuiz, checklist: parseChecklist, sort: parseSort, progress: parseProgress }

export function encodeData(data) {
  return Buffer.from(JSON.stringify(data), 'utf8').toString('base64')
}

export function courseBlocks(md) {
  md.block.ruler.before(
    'fence',
    'ha_course_block',
    (state, startLine, endLine, silent) => {
      if (state.sCount[startLine] - state.blkIndent >= 4) return false
      const first = state.src.slice(state.bMarks[startLine] + state.tShift[startLine], state.eMarks[startLine])
      const m = first.match(/^:::\s*(quiz|checklist|sort|progress)(?:\s+(.*))?$/)
      if (!m) return false
      let next = startLine + 1
      let closed = false
      const body = []
      for (; next < endLine; next++) {
        const line = state.src.slice(state.bMarks[next] + state.tShift[next], state.eMarks[next])
        if (/^:::\s*$/.test(line)) {
          closed = true
          break
        }
        body.push(state.src.slice(state.bMarks[next], state.eMarks[next]))
      }
      if (!closed) fail(state.env, startLine, `::: ${m[1]} 没有用单独一行的 ":::" 收尾`)
      if (silent) return true
      const kind = m[1]
      const header = (m[2] || '').trim()
      const items = kind === 'progress' ? [] : listItems(body, state.env, startLine + 1, kind)
      const data = PARSERS[kind](md, state.env, header, items, startLine)
      const token = state.push('html_block', '', 0)
      token.content = `<${COMPONENT[kind]} data="${encodeData(data)}" />\n`
      token.map = [startLine, next + 1]
      state.line = next + 1
      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] }
  )
}
