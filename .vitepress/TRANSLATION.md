# 按文章维护多语言阅读站

中文原稿沿用现有路径。英文、日文、韩文分别放进 `en/`、`ja/`、`ko/`，文件名与中文一致。例如 [中文总览](../concepts/00-overview.md) 对应 [English](../en/concepts/00-overview.md)、[日本語](../ja/concepts/00-overview.md)、[한국어](../ko/concepts/00-overview.md)。各语言首页按读者需要单独撰写导语，目录、摘要、阅读时长、侧栏和文章互链随构建更新。中文原站统计与 RSS 仍按中文内容计算。

翻译队列涵盖 `concepts/`、`thinking/`、`feedback/`、各实践目录的 `practice/*/README.md` 以及 `tools/` 下的工具地图和实测。实践报告里的命令、提示词、源码、运行输出和跨轮记录要与底本的代码围栏逐行一致。原始 `PROMPT.md`、脚本和配置仍然共用仓库档案，`AGENTS.md` 不进入阅读站。引用同语实践报告时链接到对应的 `README.md`，链接原始材料时回到仓库原路径。

## 领取和交付译稿

```sh
npm run docs:translations
node scripts/check-editions.mjs --json
```

第二条命令输出 `summary`、`queue`、`errors`。队列每项包括源文件 `source`、目标文件 `target`、语言 `locale`、中文底本的 SHA-256 `sourceHash` 和状态 `status`。缺译 `missing` 可以分批完成。过期 `stale` 和结构错误会使校验返回非零，JSON 仍可读取。

1. 按同一篇中文源稿分派各目标语言。优先译已上线文章引用的内容，例如总览链接的 [CS329Z 读后](../thinking/cs329z-two-layers-of-harness.md)。第三方作品与资料索引单独处理。先确认原作版本、图表来源和可发布的语种范围，已有英文原文时优先链接原作。
2. 沿用[翻译实践](../feedback/2026-04-14-translation-as-harness.md)里的分析、初稿、审校、修订流程。过程稿放在不发布的 `translate/`。长文沿二级标题拆分，保留整表、代码块、脚注和上下段语境。合并后单独复核否定、条件、数字、因果和引文归属。
3. 审校后将译稿放到 `target`，开头写 YAML。下面的占位值换成目标语言的独立摘要和已核对底本的指纹。两者都使用单行 JSON 双引号字符串。过期稿先看源文修订，再更新指纹。没有自动盖章命令。
4. 保留一个 H1、各级标题顺序、表格结构、代码围栏、显式锚点、图片和原文链接。代码中的人类可读注释可以翻译，命令、参数和变量名需逐项比对。结构检查无法判断语义或代码内容是否等价。
5. 已有同语译稿时使用同语相对链接。暂缺时链接中文源并标注语言。补齐译稿时一并更新指向中文的旧链接。
6. 原位保留 `<C10Guard />` 和随文实验标签（例如 `<ReinLab />`），每个标签独占一行。实验后紧接原文对应的二级或三级标题，供「继续阅读」定位。不要改写成跳回中文的链接。四语共用同一实验锚点。总览演示使用 [C10 文案](theme/c10/copy.mjs)，其他实验的标题、介绍和入口见 [article-labs.mjs](article-labs.mjs)，各阶段反馈、图表与控件见 [labs](theme/labs/) 下的同名模块。修改中文实验时同步核对三语文案，保留单位、示例和无障碍标签。

```yaml
---
description: "目标语言的一句话摘要"
sourceHash: "从队列复制已核对底本的 SHA-256"
---
```

| 中文 | English | 日本語 | 한국어 |
|---|---|---|---|
| 驭缰工程 | harness engineering | ハーネスエンジニアリング | 하네스 엔지니어링 |
| 智能体 | agent | エージェント | 에이전트 |
| 仓库 | repository | リポジトリ | 저장소 |
| 反馈回路 | feedback loop | フィードバックループ | 피드백 루프 |
| 合并 | merge | マージ | 병합 |

## 预览与检查

```sh
npm run docs:verify
npm run docs:build
npm run docs:verify:dist
npm run docs:verify:languages
npm run docs:verify:labs
npm run docs:preview
```

用构建后的预览检查自动判断。只在站外或地址栏首次进入无锚点的根首页时读取手选偏好、浏览器语言序列，最后按时区兜底。东京用日语，首尔用韩语，上海、乌鲁木齐、香港、澳门、台北用中文，其余用英文。仅手选写入本站 `he:language`，不查询 IP 或设备位置。分享中文首页可用 `/#ledger` 直达档案目录。文章和显式语言路径保持原样。无同篇译文时，语言菜单标明将前往目标语言首页。

语言配置见 [editions.mjs](editions.mjs)，界面文案见 [edition-copy.mjs](edition-copy.mjs)，首页判断见 [language-entry.js](language-entry.js)。新增语言时同步检查字体、分享图、导航、目录、搜索、打印出的 Markdown 和手机换行。前端验收按 [site-design](../.claude/skills/site-design/SKILL.md) 执行。
