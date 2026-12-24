// 为没有摘要或首句过长的页面补充导读。稿件中的 description 优先。
// 键与 VitePress 的 pageData.relativePath 一致，保留源文件名和大小写。
/** @type {Record<string, string>} */
export const pageDescriptions = {
  'index.md':
    '通过中文笔记、译文和随文实验学习 Harness Engineering（驭缰工程）。试试怎样把一条规则交给下一个智能体，再看七项测试全过的计数器为什么仍有两种答案。',

  'concepts/00-overview.md':
    'Harness Engineering 是什么？从 OpenAI 的 Codex 实践出发，了解工程师怎样用 AGENTS.md、架构检查和反馈回路帮助智能体发现并修正偏差。',
  'concepts/01-repo-as-source-of-truth.md':
    '换个智能体，上一轮定下的规则还找得到吗？在交接实验里，把计数规则写进仓库文档，再从 AGENTS.md 链接过去，看看新会话能读到什么。',
  'concepts/02-mechanical-enforcement.md':
    '同一个错误出现两次，怎样在第三次拦住它？动手调整图中文字的位置，看边界检查如何指出偏差，给智能体一条能照着做的修复指令。',
  'concepts/03-entropy-and-garbage-collection.md':
    '智能体会沿用仓库里的旧写法。怎样用共享工具、边界校验和定期清理，减少重复代码，及时发现文档与实现之间的偏差？',
  'concepts/04-agent-readability.md':
    '怎样让编码智能体自己启动应用、查看日志、复查页面？从独立工作树、浏览器工具和监控指标入手，检查它实际能看到什么。',
  'concepts/05-throughput-changes-merge.md':
    '智能体提交 PR 的速度超过团队评审速度时，哪些检查还要阻塞合并？对照 Codex 和 Symphony 的做法，分析等待与返工各要付出多少代价。',
  'concepts/06-harness-definition.md':
    'Agent Harness 包含哪些组件？对照 LangChain、HumanLayer 和 Birgitta Böckeler 的分析，了解系统提示、工具、沙箱和编排循环如何配合。',
  'concepts/07-spec-as-product.md':
    '把同一份规范交给智能体，用不同语言实现，哪些歧义会暴露出来？看 OpenAI Symphony 如何用 SPEC.md 和 WORKFLOW.md 约定任务边界与团队流程。',

  'thinking/constraint-strength-ladder.md':
    '类型检查、测试、模型检查和形式化证明，各自能挡住哪种错，又会漏掉什么？从最怕的那种错开始选，再故意弄错一次，确认检查真的会报错。',
  'thinking/cross-article-insights.md':
    '对照多家团队的工程实践和 Ralph 实验，梳理它们对智能体瓶颈的不同判断。模型升级时，哪些约束该调整，怎样验证改动有效？',
  'thinking/cs329z-two-layers-of-harness.md':
    'Agent Harness 和 Harness Engineering 有什么区别？对照斯坦福 CS329Z 的讲义和作业仓库，看看智能体的运行环境、团队规则和验收方式分别由谁设计。',
  'thinking/evaluation-elephant-in-the-room.md':
    '七项测试全过，文件到底有几行？去掉末尾换行符，对照两种计数结果，再选定验收标准，看看第八项测试该怎么写。',
  'thinking/fix-the-process-not-the-code.md':
    'Bun 从 Zig 移植到 Rust 时，迁移规范、测试和对抗式评审怎样配合？遇到反复出现的错误，工程师该改代码生成流程中的哪一步？',
  'thinking/guides-sensors-meets-claude-code-harness.md':
    '把 claude-code-harness v4.2 的规则和检查放进 Guides × Sensors 矩阵，分析按条件触发的评审如何运作，以及行为验证还缺什么。',
  'thinking/harness-for-solo-developers.md':
    '个人开发者怎样用 Harness Engineering？结合业余项目的时间和预算，分析团队方案里哪些约束可以直接采用，哪些需要简化。',
  'thinking/harnessability-and-java.md':
    '为什么强类型和模块边界有助于智能体发现错误？以 Java 和 Spring Boot 为例，讨论框架约定的价值，以及升级版本和维护旧代码的成本。',
  'thinking/meta-harness-tensions.md':
    '托管智能体把会话、工具和执行环境拆开后，开发者还要维护什么？从上下文、协作、安全边界和成本审视 Anthropic 的架构选择。',
  'thinking/se-to-agent-engineering-mapping.md':
    '设计、测试和评审进入 AI Agent 工作流后会怎样变化？逐行修订一张软件工程对照表，区分工程师、智能体和系统各自的职责。',
  'thinking/software-project-complexity-in-the-ai-era.md':
    '代码量能说明 AI 接手一个项目有多难吗？从理解需求、查找上下文、理清状态依赖到验证改动，重新评估软件项目的复杂度。',
  'thinking/subagent-is-child-runtime.md':
    '子智能体能继承什么，完成任务后该带回哪些证据？模拟一次手机页面复查，看看工具权限、目标值和复现步骤怎样影响主智能体的判断。',
  'thinking/why-this-project-exists.md':
    '当 AI 能读懂和修改代码，工程师还需要解决什么？从评估项目复杂度到提取产品的关键约束，解释这份学习档案想验证的工程方法。',

  'practice/01-ralph-demo/PROMPT.md':
    'The original Ralph Orchestrator prompt for a Python command-line tool that counts lines, words and characters, with pytest checks and a completion signal.',
  'practice/01-ralph-demo/README.md':
    '用 Ralph Orchestrator 和 Claude Code 从零实现一个命令行计数器。查看四轮分工、七项测试、运行成本和可复验的代码。',
  'feedback/2026-04-14-translation-as-harness.md':
    '多个智能体分块翻译时，怎么让同一个术语前后一致？这份复盘记录共享术语表、分轮评审和中间稿解决了哪些问题，还留下哪些麻烦。',
  'tools/00-overview.md':
    '怎样判断一件工具能否降低 AI 接手项目的难度？按项目复杂度的不同维度查找候选工具，并查看 Ralph Orchestrator 的实测记录。',
  'tools/harnesses/ralph-orchestrator.md':
    'Ralph Orchestrator 如何组织多轮编码任务？结合一次命令行工具实验，分析角色分工、事件传递、测试和跨轮记录的作用与局限。',
  'prompts/deep-research-tracker.md':
    '怎样持续跟踪 Harness Engineering 和 AI 编程研究？这组提示词包含检索范围、已收录清单、去重要求和逐篇评审标准。',
  'references/articles.md':
    '按主题查找 Harness Engineering 的原文、中文译文和研究摘要。编号条目列出作者、日期与核心观点，可用固定链接引用。',

  'works/harness-engineering-chinese-interpretation.md':
    '智能体写代码的速度不断提高，工程团队为什么还要投入更多精力验证它的工作？Rainman 从早期译文和实验记录中梳理出几种不同的解释。',
  'works/harness-engineering-intro-deck/README.md':
    '驭缰工程项目介绍幻灯片与竖版海报的文件目录、设计说明和编辑方法。演示材料中的文库规模采用 2026 年 11 月快照。',
  'works/harness-engineering-intro-deck/poster/style.md':
    '驭缰工程竖版海报的设计简报，记录受众、信息顺序、版面、配色和字体选择，供编辑项目介绍材料时参考。',
  'works/dongxi-subagent-original.md':
    '马东锡 NLP 谈 Subagent 的工作方式。从一次工具调用开始，拆解子会话如何启动、继承哪些上下文，以及如何把结果交回主智能体。',
  'works/dotey-pachaar-anatomy-zh-cn-repost.md':
    'Akshay Pachaar 拆解 AI 智能体的编排循环、工具、记忆、上下文管理、提示词构建和输出解析。本文收录宝玉的中文译本。',
  'works/anthropic-managed-agents-translation.md':
    'Claude 执行长任务时，如果容器崩溃，工作怎样继续？Anthropic 工程团队介绍 Managed Agents 如何分离会话日志、智能体循环和执行沙箱。',
  'works/fowler-encoding-team-standards-translation.md':
    '资深工程师凭经验做出的评审判断，怎样教给编码智能体？Rahul Garg 介绍如何提取团队约定，写成生成代码和审查代码时能用的指令。',
  'works/fowler-feedback-flywheel-translation.md':
    '编码助手反复调用过时的 API，团队该改什么？Rahul Garg 介绍怎样从日常纠错中发现文档和指令的缺口，再检查调整是否有效。',
  'works/fowler-harness-engineering-full-translation.md':
    'Birgitta Böckeler 介绍怎样用引导和反馈帮助编码智能体工作，区分程序检查与模型判断，并解释 Harness Engineering 和上下文工程的关系。',
  'works/fowler-harness-engineering-memo-translation.md':
    'Birgitta Böckeler 的早期备忘录探讨团队如何共享 Harness 模板，以及智能体自主性提高后，技术选型和旧系统维护可能发生哪些变化。',
  'works/inside-the-scaffold-paper-translation.md':
    '编码智能体的脚手架有哪些不同设计？这篇论文从源代码比较控制循环、工具定义、状态管理和上下文策略，并说明研究局限。',
  'works/langchain-agent-evaluation-checklist-translation.md':
    'LangChain 的智能体评测清单中译。从选择运行、轨迹或线程作为评测单元开始，逐步检查数据集、评分器、迭代流程和上线准备。',
  'works/meta-harness-paper-translation.md':
    'Meta-Harness 怎样利用已有方案的代码、分数和执行轨迹搜索更好的 Harness？论文介绍搜索方法，以及分类、数学推理和编码任务上的实验结果。',

  'works/anthropic-how-we-contain-translation.md':
    'Anthropic 怎样限制智能体能访问的文件和网络？对照 Claude 的三种隔离方式，再看产品团队从哪些漏掉的风险中吸取了教训。',
  'works/bun-in-rust-translation.md':
    'Bun 团队怎样用 Claude Code 把 Zig 代码移植到 Rust？创始人 Jarred Sumner 复盘迁移规范、并行评审和跨平台测试，解释哪些回归仍然漏过了检查。',
  'works/cursor-scaling-agents-translation.md':
    '让数百个智能体在同一个代码库中工作，为什么一开始反而变慢了？Cursor 团队复盘共用锁的瓶颈，以及拆分规划、执行和评判后的实验结果。',
  'works/pi-compaction-translation.md':
    '编码智能体的会话快要超出上下文窗口时，哪些信息值得保留？Pi 团队介绍如何压缩旧消息、保留近期对话，以及重建提示缓存的代价。',
  'works/weng-harness-self-improvement-translation.md':
    'Lilian Weng 梳理智能体如何改进自己的提示词、工作流和 Harness 代码，讨论评估器能力不足、记忆管理和奖励劫持带来的限制。',
  'works/zalando-agentic-engineering-translation.md':
    'Zalando 的工程团队如何衡量 AI 编码对代码复杂度和评审时间的影响？文章介绍跨代码库对照、按风险分级评审和团队培训的做法。',
}
