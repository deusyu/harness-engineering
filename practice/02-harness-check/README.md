# 实验 02：harness 体检——给仓库的约束系统打分

> 验证概念：机械化执行、智能体可读性、渐进式披露
> 日期：2026-12-11
> 用途：课程「驭缰工程入门」的验收工具，替代手动勾选的自检清单

## 目标

课程每一讲都让学员给自己的仓库加一层 harness。以前学完一讲只能自己打勾，做没做、做对没有，页面上看不出区别。

这个实验把自检清单换成一条命令：在任何仓库里跑一下，就能看到它的 harness 现在有多完整、下一步加什么最划算。课程的 Agent 带教也会调用它来验收每一讲。

## 怎么用

只需要 Node 18 以上，零依赖，单个文件：

```bash
# 在本仓库里
node practice/02-harness-check/harness-check.mjs /path/to/your-repo

# 或者只下载这一个文件
curl -fsSLO https://raw.githubusercontent.com/deusyu/harness-engineering/main/practice/02-harness-check/harness-check.mjs
node harness-check.mjs /path/to/your-repo
```

| 选项 | 作用 |
|------|------|
| `--json` | 输出 JSON，给 Agent 或脚本读 |
| `--min 60` | 总分低于 60 时退出码为 1，可以放进 CI 防止 harness 退化 |

它只读文件、不联网、不执行你仓库里的任何命令。在 git 仓库里会遵守 `.gitignore`。

## 查什么（满分 100）

| 分组 | 对应 | 检查项 | 分值 |
|------|------|--------|------|
| 地图：给 Agent 的说明书 | 第 2 讲 | 有 AGENTS.md / CLAUDE.md 等说明文件 · 控制在 150 行内 · 写了怎么跑测试 · 链到更深的文档 | 30 |
| 守门：坏结果过不去 | 第 3 讲 | linter · 格式化 · 类型检查 · 测试 · 一条命令跑测试和检查 | 35 |
| 机械化：规则自动执行 | 第 3–4 讲 | 有 CI · CI 真的在跑检查 · pre-commit 钩子 · Agent 钩子 | 20 |
| 循环与熵 | 第 4–5 讲 | 计划或进度文件 · 可复用的 Agent 工作流 · 项目专属的约束检查 | 15 |

判断刻意宽松，并且语言中立：JavaScript/TypeScript、Python、Go、Rust、JVM、.NET 等常见生态的配置文件都认。Go、Rust 这类自带格式化和类型系统的语言直接算通过。

## 拿本仓库自测

写作时点（2026-12-11），本仓库这个以 Markdown 为主的学习档案跑出来 61 分：

- 地图 30/30：根目录 AGENTS.md 59 行，9 个子目录各有自己的 AGENTS.md。
- 守门 5/35：没有 linter、格式化和类型检查，测试只有 Ralph Demo 里的一个文件。
- 机械化 16/20：有 CI 和 `.githooks/pre-commit`，缺 Agent 钩子。
- 循环与熵 10/15：有 `.claude/skills/` 工作流和 `scripts/check-consistency.sh`，缺计划文件。

守门分数低是合理的：文档仓库的「守门」由 C1–C14 一致性检查承担，通用的 lint 和类型检查本来就用不上。**分数是提示，不是标准**，真正的检验是 Agent 在你的仓库里少返工了多少。

## 局限

- 只看文件在不在、配置里有没有关键字，不验证规则写得好不好、测试有没有用。
- 存在但没有启用的配置（比如 CI 被关掉）也会被算分。
- 识别规则是一份白名单，冷门工具可能认不出来。认不出来时欢迎提 issue 或 PR。

## 复验

```bash
node --test practice/02-harness-check/harness-check.test.mjs
```

文件说明见 [AGENTS.md](AGENTS.md)，代码见 [harness-check.mjs](harness-check.mjs)。
