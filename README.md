<h1 align="center">Harness Engineering</h1>

<p align="center">
  <b>中文指南</b> · <a href="README.en.md">English</a> &nbsp;·&nbsp; <a href="https://harness.dyu.sh">harness.dyu.sh ↗</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <a href="references/articles.md"><img alt="Articles" src="https://img.shields.io/badge/articles-85-green"></a>
  <a href="https://harness.dyu.sh/works/translations"><img alt="Translations" src="https://img.shields.io/badge/translations-42-orange"></a>
  <a href="https://harness.dyu.sh"><img alt="在线阅读" src="https://img.shields.io/badge/在线阅读-harness.dyu.sh-c2481d"></a>
  <a href="https://github.com/ai-boost/awesome-harness-engineering#tutorials--educational"><img alt="Mentioned in Awesome" src="https://img.shields.io/badge/mentioned%20in-awesome-fc60a8?logo=awesomelists"></a>
</p>

[![驭缰工程学习指南 · 远帆，点击进入中文学习档案](.vitepress/theme/sail.webp)](https://harness.dyu.sh)

<p align="center">
  <a href="concepts/00-overview.md">概念</a>&ensp;&nbsp;<a href="practice/01-ralph-demo/README.md">Ralph&nbsp;实验</a>&ensp;&nbsp;<a href="references/articles.md">文章索引</a>&ensp;&nbsp;<a href="https://harness.dyu.sh/works/translations">译文</a>
</p>

**Harness Engineering（驭缰工程）** 就是给 AI 编程智能体设计工作环境。工程师写清楚要做什么、怎样才算做对，再配好工具。智能体能自己跑检查，哪一项没过，就照着反馈改。

读完 [OpenAI 团队的 Codex 实验报告](https://openai.com/zh-Hans-CN/index/harness-engineering/)，我开始边学边试，把笔记、译文和实验记录整理成这份[中文学习档案](https://harness.dyu.sh)。维护这个仓库时，我用 [`AGENTS.md`](AGENTS.md) 给智能体指路，能自动核对的事就交给 [CI](.github/workflows/consistency.yml)。

## § 01　一句话理解

> **人类掌舵，智能体执行。**

比如，译文里引用了一张本地图片，[C10](scripts/check-consistency.sh#L357-L421) 就会检查仓库里有没有这个文件。

<p align="center">
  <a href="https://harness.dyu.sh/concepts/00-overview#c10">
    <picture>
      <source media="(max-width: 639px) and (prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/readme/c10-zh-dark-mobile.png">
      <source media="(max-width: 639px) and (prefers-reduced-motion: reduce)" srcset="assets/readme/c10-zh-light-mobile.png">
      <source media="(max-width: 639px) and (prefers-color-scheme: dark)" srcset="assets/readme/c10-zh-dark-mobile.gif">
      <source media="(max-width: 639px)" srcset="assets/readme/c10-zh-light-mobile.gif">
      <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/readme/c10-zh-dark.png">
      <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/c10-zh-light.png">
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/c10-zh-dark.gif">
      <img src="assets/readme/c10-zh-light.gif" width="800" alt="译文引用了缺失的 loop.png，C10 拦下提交。维护者补回图片后，复检通过。">
    </picture>
  </a>
</p>

[亲自试试漏图检查 →](https://harness.dyu.sh/concepts/00-overview#c10) · [查看静态图](assets/readme/c10-zh-light.png)

**要是译稿说原文一张图也没有呢？** 有一次，[原文有四张图，译稿却填了零](https://github.com/deusyu/harness-engineering/commit/90208d60687e47eb350606a584837e4cce7ab403)。C10 只看本地文件，没法回头数原文的图，这次检查照样过了。

后来我改了[翻译规范](works/AGENTS.md)。填零可以，得写下哪天查的、怎么查的。[C13](scripts/check-consistency.sh#L502-L537) 能查这条记录有没有日期。原文到底有几张图，还得人去看。

### 七项测试全过了，文件到底有几行？

我用 [Ralph Orchestrator 和 Claude Code](practice/01-ralph-demo/README.md) 写了个命令行计数器。我在[任务书](practice/01-ralph-demo/PROMPT.md)里要求它统计行数，却没说最后一行没有换行符该怎么算。

比如 `hello world\nsecond line`，中间只有一个换行符。[原来的 `wc.py`](practice/01-ralph-demo/wc.py) 数的是换行符，所以报 **1 行**。把末尾的 `second line` 也算上，就是 **2 行**。

[按实验记录复原的七项测试](practice/01-ralph-demo/test_wc.py)，两种算法都能过。

1. 你会算几行？[花 30 秒把答案写成第八项测试](https://harness.dyu.sh/thinking/evaluation-elephant-in-the-room#evaluation-lab)。
2. 再[换个智能体接手](https://harness.dyu.sh/concepts/01-repo-as-source-of-truth#handoff-lab)，看看它能不能从 `AGENTS.md` 找到这条约定。

## § 02　六大核心概念

[Agent Harness](concepts/06-harness-definition.md) 给模型提供工具、记忆和执行循环。做 Harness Engineering，团队还得想清楚怎么提要求、怎么验收，结果不对时又该怎么改。读[斯坦福 CS329Z 的讲义和作业](thinking/cs329z-two-layers-of-harness.md)时，我发现讲义教的是前一层，作业仓库恰好示范了后一层。

下面六点是我读 OpenAI 原文时记下的。哪些用得上，得看你手头的项目。

<details>
<summary><b>01&ensp; 仓库即记录系统</b></summary>

**换个智能体接手，它能找到上次的决定吗？**

如果智能体只能读仓库，Slack 里讨论过的事、Google Docs 里的方案、你记在脑子里的约定，它一概看不见。把决策、规范和计划都写进仓库，和代码一起做版本管理。

[阅读概念笔记 →](concepts/01-repo-as-source-of-truth.md)

</details>

<details>
<summary><b>02&ensp; 地图而非手册</b></summary>

**把 AGENTS.md 当目录用**

OpenAI 团队的 AGENTS.md 只有 100 行左右。智能体先从这里找到跟任务有关的文档，需要细节时再顺着链接读下去。把所有指令都塞进一个文件，既占上下文，维护起来也费劲，还很难自动检查。

[阅读概念笔记 →](concepts/00-overview.md)

</details>

<details>
<summary><b>03&ensp; 机械化执行</b></summary>

**把能自动检查的约定写成规则**

团队用自定义 linter 和结构测试守住共同的边界，具体怎么实现，留给智能体决定。报错时多写一句该怎么改，智能体就能照着提示自己修。

[阅读概念笔记 →](concepts/02-mechanical-enforcement.md)

</details>

<details>
<summary><b>04&ensp; 智能体可读性</b></summary>

**选技术时，也看看智能体能不能读懂**

那些看起来有点“无聊”的技术，API 稳定，训练数据里也有不少例子。碰上行为难以解释的上游依赖，有时自己写出要用的那一小部分，比再包一层更省事。还要让每个 git worktree 都能单独启动应用。

[阅读概念笔记 →](concepts/04-agent-readability.md)

</details>

<details>
<summary><b>05&ensp; 吞吐量改变合并理念</b></summary>

**有时等人看完 PR，比改错还贵**

在 OpenAI 那次实验里，Codex 提的 PR 多到人根本审不过来。团队尽快合并 PR，偶发失败的测试留到后面重跑。在这种情况下，出了问题再改，往往比等着更划算。

[阅读概念笔记 →](concepts/05-throughput-changes-merge.md)

</details>

<details>
<summary><b>06&ensp; 熵管理 = 垃圾回收</b></summary>

**仓库里的坏习惯，智能体也会学**

智能体照着现有代码写，坏写法也会跟着传开，技术债就这样越积越多。OpenAI 团队把“黄金规则”写进仓库，让后台任务定期找出偏离规则的代码，更新质量评分，发起重构 PR。

[阅读概念笔记 →](concepts/03-entropy-and-garbage-collection.md)

</details>

### OpenAI 的 Codex 实验数据

Ryan Lopopolo 在 2026 年 2 月 11 日的 [OpenAI 实验报告](https://openai.com/zh-Hans-CN/index/harness-engineering/)里写道，团队决定把所有代码都交给 Codex 写。下表只记录那次实验。换成人来写要花多久，团队做了个估算，见最后一行。

| 指标 | OpenAI 的 Codex 实验 |
|------|------|
| 团队规模 | 起初 3 名工程师，写作时已增至 7 名 |
| 时间跨度 | 5 个月 |
| 仓库规模 | 约 100 万行，包含应用、基础设施、工具和文档 |
| 创建并合并的 PR | 约 1,500 个 |
| 人均每日合并的 PR | 平均 3.5 个，团队扩充后吞吐量继续上升 |
| 单次运行 | 团队常观察到 Codex 在同一个任务上连续工作超过 6 小时 |
| 开发耗时 | 团队估计约为手写代码所需时间的 1/10 |

## § 03　学习路线

1. **理解核心概念**<br>
   8 篇[概念笔记](concepts/00-overview.md)，从 OpenAI 的实验读到控制论和[约束即产品](concepts/07-spec-as-product.md)。

2. **形成自己的观点**<br>
   我写了 12 篇随笔，还在继续。比如，[一个人开发，哪些做法值得借用？](thinking/harness-for-solo-developers.md)

3. **选一个小项目实践**<br>
   上面那个计数器，[Ralph 跑了四轮](practice/01-ralph-demo/README.md)，用时 321 秒，花了 0.31 美元。

4. **记录反馈迭代**<br>
   目前写了 1 篇[翻译流程复盘](feedback/2026-04-14-translation-as-harness.md)，里面有个小实验。[术语统一了，意思就对了吗？](https://harness.dyu.sh/feedback/2026-04-14-translation-as-harness#glossary-lab)

5. **输出可展示的作品**<br>
   这里有 42 篇翻译、1 篇[我写的综合分析](works/harness-engineering-chinese-interpretation.md)，还收录了 2 篇其他作者的中文文章。

[项目介绍 PPT 与海报](works/harness-engineering-intro-deck/) · [2026 年 11 月封面](works/harness-engineering-intro-deck/cover.jpg) · 含可编辑的 PPTD 源文件

<details>
<summary><b>仓库结构</b></summary>

智能体先读根目录的 [`AGENTS.md`](AGENTS.md)，再按任务找到相应目录里的约定。比如要补一篇译文，就接着读 [`works/AGENTS.md`](works/AGENTS.md)。

```
harness-engineering/
├── README.md              ← 你在这里
├── AGENTS.md              ← 仓库导航入口（给智能体看的）
│
├── concepts/              # Phase 1：概念笔记（8 篇）
│   ├── 00-overview.md     #   六大核心概念总览
│   ├── 01-repo-as-...     #   仓库即记录系统
│   ├── 02-mechanical-...  #   机械化执行
│   ├── 03-entropy-...     #   熵管理与垃圾回收
│   ├── 04-agent-...       #   智能体可读性
│   ├── 05-throughput-...  #   吞吐量改变合并理念
│   ├── 06-harness-...     #   Harness 精确定义（Fowler 控制论扩展）
│   └── 07-spec-as-product.md #   约束即产品（Symphony 延伸）
│
├── thinking/              # Phase 2：独立思考与质疑（12 篇）
├── practice/              # Phase 3：小项目实验（1 个 Ralph Demo）
├── feedback/              # Phase 4：踩坑与迭代心得（1 篇）
├── works/                 # Phase 5：可展示的作品（42 篇翻译 + 1 篇原创 + 2 篇外部中文收录）
├── tools/                 # 工具具像化：降低 6 维复杂度的杠杆库
├── prompts/               # 验证有效的提示词积累
└── references/            # 外部资源索引（85 篇文章深度摘要）
```

</details>

## § 04　研究资料库

我把[文章索引](references/articles.md)里的 85 篇文章分成三条脉络，另外列了 2 篇延伸阅读。每个编号都有单独的链接，点进去可以查作者、日期、原文和摘要。

| 研究脉络 | 收录与选读 |
|:---|:---|
| AI 时代的 Harness Engineering | 81 篇 · [Codex 的执行循环](references/articles.md#article-39)、[Ralph 的起源](references/articles.md#article-28)、[LangChain 的智能体评估清单](references/articles.md#article-10) |
| 云原生 Harness.io | 2 篇 · 同名 CI/CD 平台的[架构](references/articles.md#article-76)和 [RAG 交付流水线](references/articles.md#article-77) |
| 效率悖论与能力进化 | 2 篇 · [写得快，为什么交付没变快？](references/articles.md#article-78) · [METR 如何调整生产力实验](references/articles.md#article-79) |
| 延伸阅读 | 2 篇 · [上下文工程、人和智能体怎样协作](references/AGENTS.md#延伸阅读) |

引用时，可以顺着[官网文章索引](https://harness.dyu.sh/references/articles)找到原文。想让智能体读这些笔记，就把[纯文本目录](https://harness.dyu.sh/llms.txt)给它。里面有每篇笔记的 Markdown 链接，也能找到随文实验。

### 翻译作品

想找 Anthropic、Martin Fowler 或 LangChain 的文章，可以[按来源浏览中文译文](https://harness.dyu.sh/works/translations)。每篇都标了原作者，附有原文链接，方便对照着读。

<details>
<summary><b>42 篇核心文章的中文翻译</b></summary>

| 译文 | 原作者与来源 |
|:---|:---|
| ⭐ [渴望了八年，用 AI 三个月造出来](works/maganti-eight-years-building-ai-translation.md) | Lalit Maganti<br><sub>个人博客</sub> |
| [MiniMax Code：提升智能体效率的 Harness 工程](works/arxiv-minimax-code-translation.md) | MiniMax Code 团队<br><sub>arXiv</sub> |
| [Spaghetti<wbr>CodeBench：任务完成后，代码库还好维护吗？](works/arxiv-spaghetticodebench-translation.md) | Qiliang Liang 等<br><sub>arXiv</sub> |
| [用 ReviewBench 评测代码评审智能体](works/langchain-reviewbench-translation.md) | Nick Hollon<br><sub>LangChain</sub> |
| [agent loop 里的 TDD：走形式还是真价值？](works/fowler-tdd-in-agent-loop-translation.md) | Birgitta Böckeler<br><sub>martinfowler.<wbr>com</sub> |
| [Practical Loop Engineering（循环的日常落地）](works/osmani-practical-loop-engineering-translation.md) | Addy Osmani<br><sub>AddyOsmani.<wbr>com</sub> |
| [Zalando 的 Agentic 工程快照](works/zalando-agentic-engineering-translation.md) | Bartosz Ocytko<br><sub>Zalando Engineering</sub> |
| [What Is a Harness?（harness 是什么）](works/pi-what-is-a-harness-translation.md) | Earendil / Pi 团队<br><sub>earendil.com</sub> |
| [Compaction 在 Pi 里如何工作](works/pi-compaction-translation.md) | Earendil / Pi 团队<br><sub>earendil.com</sub> |
| [StarHarness：分层搜索演化企业环境 harness](works/arxiv-starharness-translation.md) | ServiceNow / Mila 等<br><sub>arXiv</sub> |
| [Claude 5 世代模型的上下文工程新规则](works/anthropic-context-engineering-claude5-translation.md) | Thariq Shihipar<br><sub>Anthropic / Claude</sub> |
| [更好的模型：更差的工具](works/ronacher-better-models-worse-tools-translation.md) | Armin Ronacher<br><sub>个人博客</sub> |
| [用 Rust 重写 Bun](works/bun-in-rust-translation.md) | Jarred Sumner<br><sub>Bun Blog</sub> |
| [用一支并行 Claude 团队构建 C 编译器](works/anthropic-c-compiler-translation.md) | Nicholas Carlini<br><sub>Anthropic</sub> |
| [规模化长时自主编码](works/cursor-scaling-agents-translation.md) | Wilson Lin<br><sub>Cursor</sub> |
| [我们如何在各产品中遏制 Claude](works/anthropic-how-we-contain-translation.md) | Max McGuinness 等<br><sub>Anthropic</sub> |
| [面向自我改进的 Harness Engineering](works/weng-harness-self-improvement-translation.md) | Lilian Weng<br><sub>Lil'Log</sub> |
| [循环工程（Loop Engineering）](works/osmani-loop-engineering-translation.md) | Addy Osmani<br><sub>个人博客</sub> |
| [正在到来的循环（The Coming Loop）](works/ronacher-coming-loop-translation.md) | Armin Ronacher<br><sub>个人博客</sub> |
| [为每个任务配一套 harness：动态工作流](works/anthropic-dynamic-workflows-translation.md) | Thariq Shihipar 等<br><sub>Anthropic / Claude</sub> |
| [METR：我们正在更改生产力实验设计](works/metr-uplift-update-translation.md) | Joel Becker 等<br><sub>METR</sub> |
| [Inside the Scaffold 论文](works/inside-the-scaffold-paper-translation.md) | Benjamin Rombaut<br><sub>Huawei / arXiv</sub> |
| [Meta-Harness 论文](works/meta-harness-paper-translation.md) | Yoonho Lee 等<br><sub>Stanford / arXiv</sub> |
| [Harness Engineering 正式版](works/fowler-harness-engineering-full-translation.md) | Birgitta Böckeler<br><sub>Martin Fowler</sub> |
| [Harness Engineering 备忘录](works/fowler-harness-engineering-memo-translation.md) | Birgitta Böckeler<br><sub>Martin Fowler</sub> |
| [Encoding Team Standards](works/fowler-encoding-team-standards-translation.md) | Rahul Garg<br><sub>Martin Fowler</sub> |
| [Feedback Flywheel](works/fowler-feedback-flywheel-translation.md) | Rahul Garg<br><sub>Martin Fowler</sub> |
| [Scaling Managed Agents](works/anthropic-managed-agents-translation.md) | Lance Martin 等<br><sub>Anthropic</sub> |
| [Agent Evaluation Checklist](works/langchain-agent-evaluation-checklist-translation.md) | Victor Moreira<br><sub>LangChain</sub> |
| [Agent-driven Development](works/github-agent-driven-development-translation.md) | Tyler McGoffin<br><sub>GitHub</sub> |
| [Continual Learning](works/langchain-continual-learning-translation.md) | Harrison Chase<br><sub>LangChain</sub> |
| [Codex 编排开源规范 Symphony](works/openai-codex-symphony-translation.md) | Kotliarskyi 等<br><sub>OpenAI</sub> |
| [Claude Code 架构（逆向工程版）](works/claude-code-architecture-reverse-translation.md) | Vikash Rungta<br><sub>Substack</sub> |
| [面向编码智能体的可维护性传感器](works/fowler-sensors-translation.md) | Birgitta Böckeler<br><sub>Martin Fowler</sub> |
| [结构化提示驱动开发 SPDD](works/fowler-spdd-translation.md) | Wei Zhang 等<br><sub>Martin Fowler</sub> |
| [智能体开发生命周期 ADLC](works/langchain-adlc-translation.md) | Harrison Chase<br><sub>LangChain</sub> |
| [Deep Agents 中的解释器](works/deep-agents-interpreter-translation.md) | Hunter Lovell<br><sub>LangChain</sub> |
| [Claude Code 质量回归复盘](works/anthropic-postmortem-translation.md) | Anthropic 工程团队<br><sub>Anthropic</sub> |
| [Agentic Harness Engineering 论文](works/arxiv-agentic-harness-engineering-translation.md) | Jiahang Lin 等<br><sub>复旦 / arXiv</sub> |
| [过度积极的编码智能体 论文](works/arxiv-overeager-coding-agents-translation.md) | Yubin Qu 等<br><sub>arXiv</sub> |
| [我是如何用 AI 写代码的](works/chris-ai-code-translation.md) | Chris Parsons<br><sub>个人博客</sub> |
| [我们如何构建 LangSmith Engine](works/langsmith-engine-translation.md) | Palash Shah<br><sub>LangChain</sub> |

</details>

## § 05　相关项目与资源

**同系列**　[translate-book](https://github.com/deusyu/translate-book) 是我做的另一个中文导读项目，见 [translate.dyu.sh](https://translate.dyu.sh/)。

**原始来源**　我最早读的是 Ryan Lopopolo 写的这篇文章，讲他们团队怎么用 Codex 开发软件。[中文版](https://openai.com/zh-Hans-CN/index/harness-engineering/) · [英文原文](https://openai.com/index/harness-engineering/)

### Ralph 系列

[Geoffrey Huntley 的 Ralph 循环](references/articles.md#article-28)是实践 Harness Engineering 的一种办法。每一轮，智能体都会重新读任务、改代码、检查结果。我做计数器实验时用的是 Ralph Orchestrator。

| 项目 | 循环怎么跑 |
|------|------|
| [snarktank/ralph](https://github.com/snarktank/ralph) | Bash 脚本每轮用新上下文启动智能体，逐项完成需求文档里的任务。 |
| [ralph-orchestrator](https://mikeyobrien.github.io/ralph-orchestrator/) | 用事件协调不同角色，在轮次之间保留记录。计数器实验里，规划、实现、评审和收尾各占一轮。 |
| [bmad-ralph](https://github.com/qianxiaofeng/bmad-ralph) | 结合 BMAD 和 Ralph，用多个 worktree 并行运行 Claude Code，用 SQLite 记录状态。 |

<details>
<summary><b>Ralph 六条信条与 Harness Engineering 的对应关系</b></summary>

| Ralph 信条 | Harness Engineering 对应概念 |
|-----------|---------------------------|
| Fresh Context Is Reliability | 智能体可读性 · 每一轮都重新读任务和记录 |
| Backpressure Over Prescription | 机械化执行 · 让智能体自己选做法，用检查拦下不合格的结果 |
| The Plan Is Disposable | 熵管理 · 计划过时了，再跑一轮规划就能重写 |
| Disk Is State, Git Is Memory | 仓库即记录系统 · 把进度写进文件，交给下一轮 |
| Steer With Signals, Not Scripts | 人类掌舵 · 给出方向，留出选择做法的余地 |
| Let Ralph Ralph | 智能体执行 · 人盯着整个循环，让智能体自己跑完每一轮 |

</details>

### 社区与延伸

- [vibe-coding-cn 收录记录](references/AGENTS.md#社区) — 中文 Vibe Coding 社区指南，原仓库链接已失效

- [Mitchell Hashimoto: Engineer the Harness](https://mitchellh.com/writing/my-ai-adoption-journey#step-5-engineer-the-harness) — 从一次错误出发，给智能体补一条规则或一个工具。见[文章索引第 29 条](references/articles.md#article-29)

- [OrcaPromptVault](https://github.com/Continuum-AI-Corp/OrcaPromptVault) 由 Continuum AI 维护，收集第三方系统提示词和工具 schema。它把通过本地代理采集的内容和从别处收录的转录材料分开标注。想比较不同 harness 的提示词和工具设计，可以查[采集说明](https://github.com/Continuum-AI-Corp/OrcaPromptVault/blob/main/docs/CAPTURES.md)和[来源索引](https://github.com/Continuum-AI-Corp/OrcaPromptVault/blob/main/docs/UPSTREAM.md)，部分采集记录还附了复现命令。

## § 06　仓库即 harness

> 我怎么决定收不收一篇文章？
>
> 我把挑文章的流程写成了一个 skill，叫 [`curate-research`](.claude/skills/curate-research/SKILL.md)。每次有一批候选文章，几个智能体分头评审。我看完评审意见，再决定收哪几篇、放在哪儿。收录后跑一遍 `scripts/check-consistency.sh`，用 C1–C15 这组检查来核对文章数、查找缺失的图片。
>
> 这也是我写[《约束即产品》](concepts/07-spec-as-product.md)时谈到的做法。评审规则放在仓库里，下一批文章来了还能接着用。

[awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering#tutorials--educational) 把这个仓库收在 Tutorials & Educational 一栏。[维护者提到](https://github.com/ai-boost/awesome-harness-engineering/pull/460#issuecomment-7096382171)，除了译文，还能在这里看到 `AGENTS.md` 和 CI 检查怎样配合。

### 开发须知

改完 README，在仓库根目录运行 `bash scripts/check-consistency.sh`。[这个脚本](scripts/check-consistency.sh)会核对文章数、译文数和表格格式。

<details>
<summary>展开查看 C1–C15 的检查范围</summary>

- **C1–C2** — 先查 `references/articles.md` 的编号是否连续，再拿文章总数核对两份 README 的徽章、`prompts/deep-research-tracker.md` 的开头和 `references/AGENTS.md` 的概览。
- **C3** — 分别数一遍 `concepts/`、`thinking/` 和 `feedback/` 里的 `*.md` 文件，跳过 `AGENTS.md`，再和 README 里的篇数核对。
- **C4** — 译文数以 `works/*-translation.md` 的文件数为准。两份 README 的徽章、表格摘要、Phase 5 注释、译文表行数和 AGENTS 快照都要对得上。
- **C5** — README 的仓库结构里要列全 `concepts/` 下的概念笔记。
- **C6** — `references/articles.md` 末尾“不计入 N 篇”里的 N 要和 C1 数出来的篇数一致。
- **C7** — 分别核对三条研究脉络的篇数。两份 README 的资料库表、`references/AGENTS.md` 的小标题和 `prompts/deep-research-tracker.md` 的明细要和文章索引一致。
- **C8** — 如果本地已经有了全文 `translate/<...>/sources/<slug>/source-full.md`，对应的 `01-analysis.md` 就不能还写着“仅摘要页”或“建议补抓全文”。Git 忽略了 `translate/`，所以 CI 和刚克隆的仓库会跳过这项检查。
- **C9** — 文章、译文和概念的数量会变。`concepts/`、`thinking/` 和 `feedback/` 的正文里，提到过去的数字要用“写作时点”“当时”“此前”“首批”“首轮”“截至”或“快照”限定。想让读者看到最新数字，就去掉篇数，改链 `references/articles.md`。
- **C10** — 每篇译文都得在 frontmatter 里写明 `sourceFigureCount`。正文嵌图数不能少于这个数，引用的本地图片也得找得到。检查全程不联网。原文不可得、还没核过图数时，填 `null` 会跳过这篇。
- **C11** — 受检 Markdown 表格的每一行都要和表头有相同的列数。
- **C12** — `references/articles.md` 的每个编号条目都得有 **作者：** 和 **日期：** 两个字段。
- **C13** — 译文填了 `sourceFigureCount: 0`，就得在 `sourceFigureAudit` 里按 `YYYY-MM-DD` 写下核对日期。怎么查的、结论对不对，由评审者复核，见[翻译规范中的示例](works/AGENTS.md#翻译)。
- **C14** — 文档站的侧边栏与首页统计由 `.vitepress/sidebar.mjs` 在构建时从文件系统生成。`index.md` 和 `.vitepress/` 不得手写文库计数。`npm run docs:verify` 检查每个一等内容页在侧边栏中恰好出现一次，并拒绝可能将仓库外文件带入产物的软链。
  - `npm run docs:build` 生成静态页面。首页的推荐、摘要和阅读时长与 Markdown 副本及 `llms-full.txt` 共用数据。
  - 构建时为首页和各发布页自动生成 1200 × 630 的远帆分享图。文章取完整标题，按渲染宽度换行，优先保留标题，空间足够时再放导读或摘要首句。图片写入 `.vitepress/dist/og/`，文件名随图片内容更新，`/og.png` 始终指向首页图。字体随 npm 依赖安装，构建时无需在线取字。
  - `npm run docs:verify:dist` 会比对 Open Graph、X 和已有结构化数据中的图片地址，检查图片尺寸、内容指纹和替代文本。
  - 它还会检查静态页面里有没有远帆封面、文章标题和阅读设置，核对首页导出内容，逐页确认 Markdown 副本是否一一对应、链接和图片能否打开。构建产物中不能有软链或预览控件。
  - 远帆图片加载失败时，首页回退到缰绳插图。`npm run docs:verify:rein` 检查每个标签离曲线描边至少 6 个 viewBox 单位、节点圆心落在曲线上、标签互不重叠且不越界。
- **C15** — 文档站样式只用 [`DESIGN.md`](DESIGN.md) 规定的 Design Tokens 和断点，写死的间距、字号和圆角会被拦下，例外须在同一行写明原因。`npm run docs:verify:design` 在真实 Chrome 里检查溢出、对齐、字号下限、触控高度和行长，并输出截图供人查看。

</details>

**本地可选启用 [pre-commit 钩子](.githooks/pre-commit)**

```bash
git config core.hooksPath .githooks
```

启用后，提交涉及 README、内容文档、译文图片、站点源码或检查脚本等受监控文件时，钩子会自动跑检查。仓库内任何路径的软链都会被拦下。

[GitHub Actions](.github/workflows/consistency.yml) 在每个 PR 和每次推送到 `main` 时运行同一脚本。`consistency / check` 是合并前的必需检查，独立于本地钩子。细则见 [`AGENTS.md`](AGENTS.md)。

## § 07　参与贡献

有些概念我还没写到，也想听听你在自己项目里试得怎么样。欢迎提 Issue 或 PR。

- 补一篇概念笔记（`concepts/`）
- 写下你的看法（`thinking/`）
- 讲讲你做过的实验（`practice/`）
- 推荐值得读的资料（`references/`）

### 联系方式

发现哪里写错了，想补充内容或推荐资料，可以直接提 [Issue](https://github.com/deusyu/harness-engineering/issues) 或 PR。想聊聊的话，也可以在这些地方找到我。

- X (Twitter)　[@0xdeusyu](https://x.com/0xdeusyu)
- Telegram　[@DeusThink](https://t.me/DeusThink)
- Telegram 交流群　[@talkdeusyu](https://t.me/talkdeusyu)
- Telegram 频道　[@lovedesuyu](https://t.me/lovedesuyu)
- Email　[rainman.deus@gmail.com](mailto:rainman.deus@gmail.com)

我在「婴宁」频道记下平时的见闻，还有跟 AI 聊天时想到的事。上面的群是频道的讨论区，也欢迎来聊 Harness Engineering。

### 支持项目

如果这些笔记帮你省了时间，欢迎[赞助我的开源工作](https://github.com/sponsors/deusyu)，支持我继续更新这份免费开放的档案。

[![Sponsor](https://img.shields.io/github/sponsors/deusyu?label=Sponsor&logo=github)](https://github.com/sponsors/deusyu)

觉得有用，也欢迎给仓库点个 Star。

### Star History

[![Star History Chart](https://api.star-history.com/svg?repos=deusyu/harness-engineering&type=Date)](https://star-history.com/#deusyu/harness-engineering&Date)

[MIT License](LICENSE)
