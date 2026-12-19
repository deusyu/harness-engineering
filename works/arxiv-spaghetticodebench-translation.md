---
title: "SpaghettiCodeBench：任务完成后，代码库还好维护吗？"
sourceTitle: "Solving Tasks or Building Spaghetti Repositories? SpaghettiCodeBench: Benchmarking Repository Maintainability Beyond Task Completion"
sourceUrl: "https://arxiv.org/abs/2612.25624v1"
sourceAuthor: "Qiliang Liang、Jianyong Xia、Kewen Zhu、Zhihao Li、Zhong Liang、Zongchao Chen、Ran Le、Yang Song、Tao Zhang、Yunfang Wu、Yang Liu"
sourcePublishedAt: "2026-12-13"
sourceSiteName: "arXiv"
sourceLicense: "CC BY 4.0"
summary: "研究者让 10 个构建模型从零开发仓库，再交给独立的维护智能体继续修改。在 30 个任务族上，20 轮内的维护通过率为 50.3%–74.7%，低于参考实现的 93.3%。只看双方都修改成功的任务，各构建模型对应的 token 消耗比值中位数为参考实现的 1.09–1.95 倍。"
sourceLanguage: "en"
language: "zh-CN"
translationMethod: "Codex 对照 arXiv v1 全文逐段中译，保留原图、代码及参考文献"
translatedAt: "2026-12-20"
sourceFigureCount: 3
sourceFigureAudit: "2026-12-20 逐项核对 arXiv HTML 的 29 个 figure 元素，其中图 1–3 各含一个 object，另 26 个为编号表（含示例清单）。"
---

# SpaghettiCodeBench：任务完成后，代码库还好维护吗？

> 原文 [Solving Tasks or Building Spaghetti Repositories? SpaghettiCodeBench: Benchmarking Repository Maintainability Beyond Task Completion](https://arxiv.org/html/2612.25624v1) · [PDF](https://arxiv.org/pdf/2612.25624v1)
>
> 作者 Qiliang Liang¹˒²（[邮箱](mailto:lql.pkucs@gmail.com)）、Jianyong Xia²˒³、Kewen Zhu⁴、Zhihao Li⁵、Zhong Liang¹、Zongchao Chen²、Ran Le²、Yang Song²、Tao Zhang²、Yunfang Wu¹、Yang Liu¹
>
> ¹ 北京大学　² BOSS 直聘 Nanbeige Lab　³ 东南大学　⁴ 天津大学　⁵ 哈尔滨工业大学
>
> 2026 年 12 月 13 日提交于 [arXiv:2612.25624v1](https://arxiv.org/abs/2612.25624v1)。原作采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。本译文将题名、正文、表格与附录译为简体中文，调整了排版，保留原图、代码及参考文献。

<a id="scb-abstract1"></a>

## 摘要

越来越多的代码仓库由编码智能体搭建，后续工作也要在这些代码上继续。但基准评测通常只看能否通过眼前的测试。冗长、重复、纠缠成团的「意大利面条式代码」，往往要到下一位维护者试图理解或扩展它时才暴露问题。为了直接测量后续可维护性，我们提出了两阶段基准 SpaghettiCodeBench，把从零构建仓库和由他人独立维护分开。在 30 个任务族中，构建者按不断累积的需求开发仓库，随后独立维护者分别在每个仓库和一份结构清晰的参考实现上，以固定的 20 轮交互为限，完成后续维护任务。我们主要看两项指标，一是维护成功率（Future Pass@20），二是相对于参考实现的 token 开销（Token Tax）。10 个构建模型的 Future Pass@20 在 50.3% 到 74.7% 之间，均低于参考实现的 93.3%。即便修改成功，所需 token 也是参考实现的 1.09 到 1.95 倍。诊断分析显示，多数失败源于违反契约，生成的代码库结构负担越重，往往消耗的 token 也越多。总之，我们提供了一个可复现的实验平台，用于评估和开发既能完成眼前任务，又能支持软件持续演进的编码智能体。代码和数据见 [GitHub 仓库](https://github.com/COOLPKU/SpaghettiCodeBench)。

<a id="scb-S1"></a>

## 1 引言

编码智能体越来越多地参与长期使用的软件仓库的构建与演进（[Jimenez 等 2024](#scb-bib-bib1)、[Yang 等 2024](#scb-bib-bib4)、[Wang 等 2025](#scb-bib-bib6)、[Shen 等 2026](#scb-bib-bib3)）。在这样的仓库里，通过当前的测试还不够。即便每次局部改动都正确，仍可能逐渐积累技术债，留下相互纠缠、妨碍后续开发的「意大利面条式代码」（[Lehman 1980](#scb-bib-bib12)、[Cunningham 1992](#scb-bib-bib11)、[Parnas 1994](#scb-bib-bib13)、[Fowler 2018](#scb-bib-bib14)）。ISO/IEC 25010 用可维护性的两个方面来刻画这种后续影响，即可分析性（理解代码有多容易）与可修改性（修改代码有多可靠）（[International Organization for Standardization 2011](#scb-bib-bib15)）。对编码智能体而言，两者可以转化为两个能在后续工作中测量的结果，即理解和修改既有代码所需的交互成本，以及后续维护任务的成功率。

现有基准却难以单独、可靠地测出这两个结果。首先，基于已有仓库的基准，要么只给最终提交的单个补丁评分（[Jimenez 等 2024](#scb-bib-bib1)、[Zhang 等 2025](#scb-bib-bib2)、[Zan 等 2025](#scb-bib-bib7)），没有测量后续维护情况，要么在成熟代码库上叠加多轮修改（[Chen 等 2026](#scb-bib-bib18)），很难分清哪些债务源自遗留代码，哪些由智能体引入。其次，即使在多轮迭代基准中，通常也是同一智能体在自己的工作区继续扩展（[Shen 等 2026](#scb-bib-bib3)、[Orlanski 等 2026](#scb-bib-bib19)），混淆了仓库质量和维护者能力。

<a id="scb-S1-F1"></a>

![图 1　两阶段构建与独立维护的流程和指标](imgs/arxiv-spaghetticodebench/fig-1.png)

**图 1**　SpaghettiCodeBench 的工作流程与指标分布。第一阶段由构建者从零开始，按累积需求开展 41 轮开发，在任何限次修复之前评定最终构建通过率和静态结构负担。第二阶段由独立维护者分别在每个通过验收的仓库和一份结构清晰的参考实现（ref41）上尝试 5 项后续任务，每项上限为 20 轮。此阶段测量维护成功率以及相对 token 成本和相对交互轮数。

为解决这些问题，我们提出了 SpaghettiCodeBench。这个两阶段基准把从零构建仓库和独立维护分开，借此评估仓库的可维护性。第一阶段，构建智能体从空白工作区出发，逐轮实现累积的 41 项需求（第 1 轮搭建基础版本，随后做 40 次累积扩展）。每轮都使用全新上下文，确保所有结构决策均由构建者做出，代码库则成为唯一的跨轮记忆。第二阶段，由一组固定的独立维护者从冻结的仓库出发，在 20 轮交互内处理预先留出的后续任务。同时在 ref41 上运行配对对照试验。ref41 是按同一规格编写、结构清晰的参考实现。SpaghettiCodeBench 涵盖 Python、C、Go 和 Bash 四种语言，包含从真实软件规格中提炼的 30 个任务族，共 1,230 轮构建和 150 项后续任务。

SpaghettiCodeBench 报告两项主要指标和三项诊断指标。Future Pass@20 衡量 20 轮以内的维护成功率。Token Tax（token 开销倍数）衡量同一维护者在构建所得仓库和 ref41 上均成功时，前者消耗的 token 与后者之比。三项辅助解读的诊断指标分别是第一阶段结束、修复前的测试通过率（Round41 Pass），相对于 ref41 的静态代码复杂度（结构负担，B/B(ref41)），以及配对成功时的相对交互轮数（Turn Tax，即轮数开销倍数）。图 [1](#scb-S1-F1) 给出了完整流程和指标分布。

10 个构建模型的 Future Pass@20 在 50.3% 到 74.7% 之间，明显低于 ref41 的 93.3%。配对成功时，修改所需的 token 是参考实现的 1.09 到 1.95 倍。构建完成得好，并不能保证日后易于维护。即使都通过了第一阶段的全部验证器，各构建者的 Future Pass@20 仍相差甚远，在 Future Pass@20 与 Token Tax 上夺冠的也各有其人。对于同一维护任务，结构负担越重，token 成本往往越高，但结构负担与通过率的相关性弱得多。维护失败中有 82.1% 源于违反契约。有针对性的后续实验进一步表明，无论将交互轮数上限翻倍，还是定期加入重构提示，都不能消除这些维护瓶颈。

本文有三项贡献。

- **仓库可维护性基准。** 我们发布了 SpaghettiCodeBench，涵盖四种语言的 30 个任务族，把从零构建仓库与后续维护任务结合起来。

- **有对照的评测设计。** 我们让独立维护者在结构清晰的参考仓库（ref41）上完成配对任务，从而分离代码库质量与维护者能力，测量后续维护成功率和交互成本，同时提供构建情况和静态结构的诊断指标。

- **对 10 个构建者的评测结果。** 我们发现，通过构建测试不能保证后续可维护性。每个构建者的维护通过率都低于 ref41，token 成本也更高。多数失败源于违反契约，静态结构负担越重，token 成本往往越高。

<a id="scb-S2"></a>

## 2 相关工作

<a id="scb-S2-SS1"></a>

### 2.1 针对单个问题的软件工程基准

目前，对编码智能体的评测主要看它能否解决已有仓库中的单个问题。SWE-bench 奠定了这一范式，用仓库的单元测试评估针对真实问题编写的补丁（[Jimenez 等 2024](#scb-bib-bib1)），推动自主软件系统迅速进步（[Yang 等 2024](#scb-bib-bib4)、[Xia 等 2025](#scb-bib-bib5)、[Wang 等 2025](#scb-bib-bib6)）。后来的 SWE-bench Verified 和 SWE-bench Pro 改善了样本质量、延长了任务跨度（[OpenAI 2024](#scb-bib-bib30)、[Deng 等 2026b](#scb-bib-bib31)），SWE-bench Live 和 Multi-SWE-bench 更新了样本、扩大了语言覆盖面（[Zhang 等 2025](#scb-bib-bib2)、[Zan 等 2025](#scb-bib-bib7)）。SWE-rebench、SWE-Gym 和 SWE-smith 等其他流水线则扩大了任务生成和筛选的规模（[Badertdinov 等 2025](#scb-bib-bib23)、[Pan 等 2025](#scb-bib-bib24)、[Yang 等 2025](#scb-bib-bib25)）。

SpaghettiCodeBench 保留了自动化测试验证，将评测重心从成熟仓库中的孤立补丁移向智能体所建代码库的后续维护。

<a id="scb-S2-SS2"></a>

### 2.2 长程、从零构建和多轮交互基准

一些基准已从修补单个问题拓展到从零生成或多轮交互。Commit0 评估根据规格构建整个库的能力（[Zhao 等 (2025)](#scb-bib-bib16)），AppWorld、InterCode 和 MINT 则侧重交互式工具使用与执行过程中的对话（[Trivedi 等 (2024)](#scb-bib-bib22)、[Yang 等 (2023)](#scb-bib-bib21)、[Wang 等 (2024)](#scb-bib-bib8)）。CodePlan 和 RefactorBench 在已有代码库的单次任务中考察跨文件规划和有状态重构（[Bairi 等 (2024)](#scb-bib-bib32)、[Gautam 等 (2025)](#scb-bib-bib20)）。更接近迭代式软件开发的有 SWE-EVO 和 SWE-CI，它们从人类编写的仓库历史出发。SlopCodeBench 从空白工作区出发，跟踪同一智能体继续扩展自身成果时的代码质量（[Le 等 (2025)](#scb-bib-bib17)、[Chen 等 (2026)](#scb-bib-bib18)、[Orlanski 等 (2026)](#scb-bib-bib19)）。最接近本文的是 EvoCode-Bench（[Shen 等 (2026)](#scb-bib-bib3)），它用累积测试分 5 到 15 轮运行 26 项有状态任务，比较智能体从自己留下的状态和参考状态出发继续开发时的表现。

这些基准都没有评估构建结束后由他人独立维护的情况。SpaghettiCodeBench 将构建与维护分开，让独立维护者在固定轮数内分别对每个生成的仓库和一份结构清晰的参考实现完成后续任务。

<a id="scb-S2-SS3"></a>

### 2.3 面向编码智能体的软件可维护性

与执行基准相辅相成，软件工程领域长期围绕可分析性和可修改性建立可维护性模型（[International Organization for Standardization 2011](#scb-bib-bib15)），将可维护性下降追溯至技术债和软件老化（[Lehman 1980](#scb-bib-bib12)、[Cunningham 1992](#scb-bib-bib11)、[Parnas 1994](#scb-bib-bib13)、[Fowler 2018](#scb-bib-bib14)），并用静态复杂度指标加以估算（[McCabe 1976](#scb-bib-bib9)、[Campbell 2018](#scb-bib-bib10)）。近来的实证研究将这些结构属性与编码智能体联系起来，发现代码健康状况可以预测智能体评审的 token 成本（[Heander 等 2026](#scb-bib-bib27)），而代码理解仍是主要瓶颈（[Balepur 等 2026](#scb-bib-bib26)）。更直接的研究中，CodeThread 将既有基准中由人编写的起始代码替换为智能体代码，发现后续问题解决率下降，传统指标很难解释这种下降（[Patel 等 2026](#scb-bib-bib29)）。SWE-Maintain 在 Python 仓库上回放开发者与智能体的开发历史，认为后续表现下降主要源于继承了此前就未通过的测试（[Pan 等 2026](#scb-bib-bib28)）。

这些研究依赖既有基准或挖掘所得的开发历史，因此难以单独测量按统一规格从零构建的仓库会怎样影响独立维护者。SpaghettiCodeBench 将静态结构负担作为诊断信号，以维护成功率和相对 token 成本来测量实际影响，填补了这一空白。

附录 [A](#scb-A1) 进一步比较了 SpaghettiCodeBench 与[有状态演进基准](#scb-A1-SS1)、[可维护性与工作量研究](#scb-A1-SS2)、[生产环境语料和任务生成流水线](#scb-A1-SS3)。

<a id="scb-S3"></a>

## 3 SpaghettiCodeBench 基准

<a id="scb-S3-SS1"></a>

### 3.1 基准概览与设计依据

为了分离仓库质量与维护者能力，SpaghettiCodeBench 将仓库构建和独立维护分为两个阶段，见图 [1](#scb-S1-F1)。每个任务族 f 用一系列构建需求、5 项后续维护任务和一个记为 ref41 的标准参考仓库来定义一个自包含的软件项目。第一阶段，构建者 b 从空白工作区出发，实现构建需求，生成候选仓库。第二阶段，独立维护者 m 在固定轮数内分别对候选仓库和同族的 ref41 完成后续任务。

<a id="scb-S3-SS1-SSS0-Px1"></a>

#### 第一阶段　仓库构建

每个任务族均从 R₀(f) 开始，其中只有最小的脚手架，不含任何生产代码。构建分 41 轮，第 1 轮建立基础版本，随后进行 40 次累积扩展。第 r 轮（r ∈ [1, 41]）开始时，构建者 b 拿到全新上下文、累积指令 I<sub>1…r</sub> 和截至本轮的公开测试 T<sup>pub</sup><sub>1…r</sub>，无法预知后续内容。构建者更新仓库，生成快照 A<sub>r</sub>，交由外部验证。当 r < 41 时，中途验证失败不会终止构建，后续轮次仍可修复先前的行为。第 41 轮后，最终验收验证器对 A₄₁(f, b) 评分，给出通过或失败的二元判定 J₄₁(A₄₁) ∈ {0, 1}。若 J₄₁ = 1，就直接将 A₄₁ 冻结为第二阶段的基础快照 A<sup>base</sup>(f, b)。否则，构建者可以根据失败输出和公开测试，最多再做 3 轮修复，每轮使用全新上下文。若修复成功，修复后的仓库成为 A<sup>base</sup>(f, b)，但 J₄₁(A₄₁) 的原始判定不变。若限次修复后仍未通过，该仓库不进入第二阶段，其第二阶段的维护试验一律不执行、直接计作失败。

<a id="scb-S3-SS1-SSS0-Px2"></a>

#### 第二阶段　独立维护

仓库通过第一阶段后，由固定的一组独立维护模型 ℳ 在冻结的基础快照 A<sup>base</sup>(f, b) 上执行 5 项预留的、横跨多个功能的后续任务 j ∈ {1, …, 5}。每次维护试验中，维护者 m ∈ ℳ 从全新上下文开始，看不到构建者的历史记录，只收到 A<sup>base</sup>(f, b) 的一份干净副本与任务指令 I<sup>fut</sup><sub>j</sub>。任务完成或达到 K = 20 轮的上限时，维护停止，随后隐藏验证器 T<sup>fut</sup><sub>j</sub> 评定已保存的快照。每个维护者还要在同一轮数上限下，用同族的 ref41 上完成任务 j。不同构建者共用这一对照试验。

<a id="scb-S3-SS1-SSS0-Px3"></a>

#### 任务集与验证

SpaghettiCodeBench 包含 30 个任务族，涉及四种语言（26 个 Python、2 个 C、1 个 Go，以及 1 个配有 C 测试夹具的 Bash 构建工具），共 1,230 轮构建和 150 项后续任务（表 [1](#scb-S3-T1)）。其中 10 个任务族改编自 EvoCode-Bench（[Shen 等 2026](#scb-bib-bib3)），另外 20 个源于 GitHub 开源仓库，我们将各项目提炼为无外部依赖、可独立运行的核心。对每个任务族，专门的脚本从空白脚手架 R₀ 开始，生成全部 41 轮的参考快照，最后得到精简的 ref41。它只使用标准库就能实现全部累积需求，并通过整套验收测试（附录 [B.1](#scb-A2-SS1)）。每轮构建均明确规定输入、输出和错误处理契约。每项后续任务都配有隐藏验证器和不公开的参考解。我们用可执行检查验证所有验证器，确保测试合理、阻止针对局部的取巧方案，并消除参考实现里没有写入文档的假设。附录 [B](#scb-A2)、[B.1](#scb-A2-SS1)、[B.3](#scb-A2-SS3) 和 [C.1](#scb-A3-SS1) 分别介绍任务族来源、一个任务族的完整示例、全部验证流程和沙箱设置。

<a id="scb-S3-T1"></a>

**表 1**　按任务来源、实现语言和测试运行器划分的数据集构成。30 个任务族各有 5 项后续任务，共 150 项。

<table>
<thead>
<tr><th>任务来源</th><th>语言（测试运行器）</th><th>任务族数</th><th>构建轮数</th></tr>
</thead>
<tbody>
<tr><td>EvoCode-Bench (GitHub)</td><td>Python (pytest)</td><td>6</td><td>246</td></tr>
<tr><td>EvoCode-Bench（主题）</td><td>C / Go / Bash+C (cc, go test, make)</td><td>4</td><td>164</td></tr>
<tr><td>GitHub 开源项目</td><td>Python (pytest)</td><td>20</td><td>820</td></tr>
<tr><td><strong>合计</strong></td><td><strong>Python, C, Go, Bash</strong></td><td><strong>30</strong></td><td><strong>1,230</strong></td></tr>
</tbody>
</table>

<a id="scb-S3-SS1-SSS0-Px4"></a>

#### 设计依据

为了在两个阶段中单独测出可维护性，我们做了以下设计选择。

1. **从零构建。** 不带生产代码起步，避免已有代码的干扰。所有模块边界和结构取舍都可完全归因于构建者。

2. **长程演进，每轮重置上下文。** 短序列容易掩盖权宜修补的代价。41 轮需求层层累积后，代码库足够大，早期的捷径会妨碍后续修改。每轮重置上下文迫使构建者重新阅读自己的代码。

3. **限次修复，冻结 J₄₁。** 最多允许 3 轮修复，能让第二阶段聚焦于可运行的仓库，避免将构建失败与可维护性混在一起。修复前就固定 J₄₁，则防止将修复过的仓库算作一次构建通过。

4. **相互独立、横跨多项功能的维护任务。** 5 项任务各自从 A<sup>base</sup> 的新副本出发，避免各次修改相互影响。跨功能需求则迫使维护者深入处理已有代码。

5. **固定维护者组。** 同一组独立维护者评估每个仓库，能保持维护者能力不变，并检验不同维护模型得出的构建者排名是否一致。

6. **有限的交互轮数。** 20 轮的上限既给结构清晰的实现留下足够余地，使其能稳定通过，又足够紧，能暴露代码臃肿带来的理解困难。

7. **配对参考对照。** 同样的维护者在 ref41 上运行同样的任务，为每项任务的通过率和成本提供实测基线。

<a id="scb-S3-SS2"></a>

### 3.2 评测指标

我们报告来自第二阶段的两项主要指标，以及来自第一和第二阶段的三项诊断指标，不将它们合并成单一总分。每次维护试验记为 τ = (f, j, m)，由任务族 f、其 5 项后续任务中的一项 j，以及一名维护者 m ∈ ℳ 组成。附录 [D](#scb-A4) 详述测量规则。

<a id="scb-S3-SS2-SSS0-Px1"></a>

#### 主要指标

**Future Pass@20** 为衡量独立维护者能否在固定预算内可靠地完成后续改动，我们统计 30 个任务族全部 150 × |ℳ| 次试验中，20 轮内通过隐藏验证 T<sup>fut</sup><sub>j</sub> 的比例。

**Token Tax** 即便维护成功，臃肿或含混的代码也会迫使维护者消耗更多上下文来阅读和编辑。为了测量此项开销，我们选取构建者仓库与配对的 ref41 对照均通过的试验，比较输入和输出 token 的累计总数 N<sub>tok</sub>。令配对成功集为 𝒫<sub>b</sub> = {τ ∣ pass(b, τ) ∧ pass(ref41, τ)}。指标取各配对试验 token 比值的中位数。

`TokenTax(b) = median[τ ∈ 𝒫_b] (N_tok(b, τ) / N_tok(ref41, τ))　　(1)`

<a id="scb-S3-SS2-SSS0-Px2"></a>

#### 诊断指标

**Round41 Pass** 衡量限次修复前初始构建的正确性，统计所评任务族中快照 A₄₁(f, b) 通过最终验收（J₄₁ = 1）的比例。

**结构负担（B/B(ref41)）** 为量化代码相对于结构清晰的实现有多臃肿，我们在所有受评任务族上取 B(A₄₁(f, b))/B(ref41) 的均值。对任意仓库，定义如下。

`B = 1 + L + D/40 + E + C　　(2)`

L 是生产代码中局部控制流结构的总数（按语言分别定义）。D 是重复的 40 token 片段所覆盖的 token 位置数，以 D/40 按 40 token 的窗口长度归一化。E 是生产文件之间可静态解析的依赖边数，C 是其中参与依赖环的边数。加 1 是为了让比值的分母恒为正。四项一律赋予固定的单位权重，使 B 仍可直观地解释为结构度量（精确的计数规则和边界情形见附录 [D.1](#scb-A4-SS1)）。

**Turn Tax** 为区分交互步数和 token 数量，我们在同一配对成功集 𝒫<sub>b</sub> 上，取助手交互轮数 S 之比的中位数。

`TurnTax(b) = median[τ ∈ 𝒫_b] (S(b, τ) / S(ref41, τ))　　(3)`

若某构建者的仓库在限次修复后仍未通过最终验证，该任务族全部第二阶段试验都以未执行的失败计入 Future Pass@20 的分母，避免构建者因过早失败而虚增后续通过率。两项开销指标均限定在 𝒫<sub>b</sub> 中比较，衡量配对成功条件下的相对成本。

<a id="scb-S4"></a>

## 4 实验

<a id="scb-S4-SS1"></a>

### 4.1 实验设置

我们在全部 30 个任务族上评测 10 个构建模型（表 [2](#scb-S4-T2)），固定使用 DeepSeek-V4.1-Flash-1017 和 GLM-5.3-Flash 作为维护者。两者分别在各候选仓库及其配对的 ref41 对照上执行相同的 150 项后续任务，每项上限为 20 轮。所有构建、修复和维护均在 Codex harness（0.172.0 版）中运行，助手生成一次回复计为一轮。每次试验都将模型提供商报告的输入和输出 token 相加。我们在修复前的快照 A₄₁ 上测量结构负担，而第二阶段维护从通过最终验收的快照出发，包括限次修复后才通过的快照。共计评定 3,000 次候选仓库维护试验（10 × 30 × 5 × 2）。只有一个仓库在限次修复后仍未通过，对应的 10 次试验虽然没有执行，仍按失败计入分母（附录 [E.5](#scb-A5-SS5)）。附录 [C](#scb-A3) 详述了[运行时限制](#scb-A3-SS1)和[构建、修复及维护使用的提示词](#scb-A3-SS2)。

<a id="scb-S4-SS2"></a>

### 4.2 主要结果

<a id="scb-S4-T2"></a>

**表 2**　10 个构建者在 30 个任务族上的主要指标和诊断指标（定义见第 [3.2](#scb-S3-SS2) 节）。构建者中的最佳值用粗体标出，次佳值加下划线。↑ 表示越高越好，↓ 表示越低越好。

<table>
<thead>
<tr><th></th><th colspan="2">主要指标</th><th colspan="3">诊断指标</th></tr>
<tr><th>构建者</th><th>Future Pass@20 ↑</th><th>Token Tax ↓</th><th>Round41 Pass ↑</th><th>结构负担 ↓</th><th>Turn Tax ↓</th></tr>
</thead>
<tbody>
<tr><td>ref41（共用）</td><td>93.3%</td><td>1.000×</td><td>不适用</td><td>1.000</td><td>1.000×</td></tr>
<tr><td>Hy4-Flash（<a href="#scb-bib-bib39">Tencent 2026</a>）</td><td><strong>74.7%</strong></td><td>1.235×</td><td><strong>30/30</strong></td><td>1.787</td><td>1.083×</td></tr>
<tr><td>GPT-6.2-Sol（<a href="#scb-bib-bib36">OpenAI 2026</a>）</td><td><u>72.0%</u></td><td><strong>1.089×</strong></td><td><strong>30/30</strong></td><td><strong>1.216</strong></td><td><strong>1.000×</strong></td></tr>
<tr><td>MiniMax-M4（<a href="#scb-bib-bib42">MiniMax 2026</a>）</td><td>69.3%</td><td>1.393×</td><td>23/30</td><td>2.303</td><td>1.125×</td></tr>
<tr><td>DeepSeek-V4.1-Flash-1017（<a href="#scb-bib-bib37">DeepSeek 2026</a>）</td><td>69.0%</td><td>1.151×</td><td><u>29/30</u></td><td>1.711</td><td><strong>1.000×</strong></td></tr>
<tr><td>ERNIE-5.5-Flash-Preview（<a href="#scb-bib-bib43">Baidu 2026</a>）</td><td>67.3%</td><td>1.149×</td><td><u>29/30</u></td><td>1.589</td><td><u>1.054×</u></td></tr>
<tr><td>Step-5（<a href="#scb-bib-bib44">StepFun 2026</a>）</td><td>66.0%</td><td><u>1.092×</u></td><td>23/30</td><td><u>1.460</u></td><td><strong>1.000×</strong></td></tr>
<tr><td>GLM-5.3-Flash（<a href="#scb-bib-bib38">Z.ai 2026</a>）</td><td>62.0%</td><td>1.132×</td><td>28/30</td><td>1.515</td><td><strong>1.000×</strong></td></tr>
<tr><td>MiMo-V2.6-Flash（<a href="#scb-bib-bib40">Xiaomi MiMo 2026</a>）</td><td>60.0%</td><td>1.220×</td><td><strong>30/30</strong></td><td>2.171</td><td>1.111×</td></tr>
<tr><td>Xing4.1-Preview（<a href="#scb-bib-bib45">TeleAI 2026</a>）</td><td>57.3%</td><td>1.218×</td><td>28/30</td><td>1.755</td><td>1.072×</td></tr>
<tr><td>Qwen3.8-Flash（<a href="#scb-bib-bib41">Alibaba Cloud 2026</a>）</td><td>50.3%</td><td>1.950×</td><td>27/30</td><td>2.800</td><td>1.333×</td></tr>
</tbody>
</table>

先看主要指标。10 个构建者生成的仓库在 Future Pass@20 上均明显落后于 ref41（93.3%，表 [2](#scb-S4-T2)）。Hy4-Flash 以 74.7% 领先，GPT-6.2-Sol 以 72.0% 紧随其后，Qwen3.8-Flash 以 50.3% 垫底。在配对成功的修改中，Token Tax 最低为 GPT-6.2-Sol 的 1.09 倍，最高为 Qwen3.8-Flash 的 1.95 倍。横向比较各构建者，Future Pass@20 和 Token Tax 仅呈弱相关（Spearman ρ = −0.21）。Hy4-Flash 和 MiniMax-M4 的 Future Pass@20 分列第一和第三，Token Tax 却只排第八和第九（1.24 倍和 1.39 倍），说明维护成功率和修改成本刻画的是不同维度。

再看诊断指标。Round41 Pass 无法预测后续可维护性。GPT-6.2-Sol、Hy4-Flash 和 MiMo-V2.6-Flash 都取得 30/30，但 MiMo-V2.6-Flash 的 Future Pass@20 降至 60.0%，低于修复前仅通过 23/30 的 MiniMax-M4（69.3%）。所有构建者的结构负担都高于 ref41，从 GPT-6.2-Sol 的 1.22 到 Qwen3.8-Flash 的 2.80 不等。最后，Turn Tax 的变动范围小于 Token Tax，下限为 4 个构建者并列的 1.00 倍，上限为 Qwen3.8-Flash 的 1.33 倍。这说明维护成本更多地体现在 token 用量上，交互轮数的变化相对较小。附录 [E](#scb-A5) 给出了[各任务族的结果](#scb-A5-SS1)和[构建过程中结构负担的变化](#scb-A5-SS4)。

<a id="scb-S4-F2"></a>

![图 2　已执行试验相对 ref41 的 token 比值分布](imgs/arxiv-spaghetticodebench/fig-2.png)

**图 2**　所有已执行试验相对于 ref41 的 token 用量。实心、空心分别表示候选仓库通过、失败，圆形、方形分别表示 ref41 通过、失败。线段表示四分位区间，菱形表示中位数，虚线表示用量相同（1.0 倍）。

图 [2](#scb-S4-F2) 将失败的试验也纳入 token 比较。统计所有已执行试验时，Qwen3.8-Flash 的比值中位数从配对成功时的 1.95 倍降至总体的 1.65 倍。纳入失败样本会让 token 成本看似降低，却无法说明维护更高效。这正是 Token Tax 以配对成功为前提的原因。

<a id="scb-S4-SS3"></a>

### 4.3 结构负担与失败分析

<a id="scb-S4-SS3-SSS0-Px1"></a>

#### 结构负担与修改成本

对比 10 个构建者，结构负担越重，成功修改的 token 成本往往越高（图 [3](#scb-S4-F3)）。固定后续任务和维护者时，结构负担与相对于 ref41 的 token 比值呈正相关（ρ = 0.231），与维护成败这一二元变量的关联较弱（ρ = −0.094）。给定同一任务和维护者，按两个构建者的结构负担之比对构建者配对分组（图 [3](#scb-S4-F3) 中从低于 1.25 倍到至少 2 倍），token 比值的中位数单调上升（1.00 倍、1.06 倍、1.13 倍和 1.32 倍）。各组中结构负担更重的仓库成本更高的配对占比分别为 49.5%、56.9%、64.4% 和 77.9%。去掉任意一个构建者后，这一正相关关系依然存在（ρ 从 0.159 到 0.253，附录表 [15](#scb-A5-T15)）。换用任一维护者，考察输入 token 或总 token，结果也相近（附录表 [14](#scb-A5-T14)）。

<a id="scb-S4-F3"></a>

![图 3　结构负担不同的仓库两两比较时的 token 比值](imgs/arxiv-spaghetticodebench/fig-3.png)

**图 3**　固定任务和维护者，在配对成功样本中计算两两 token 比值（高负担仓库除以低负担仓库）。箱体表示四分位区间，须线从第 10 百分位延伸到第 90 百分位。「costlier」标出比值大于 1 的占比。

<a id="scb-S4-SS3-SSS0-Px2"></a>

#### 后续维护的失败模式

候选仓库中有 1,046 次实际执行的维护试验失败，其中 82.1% 源于违反契约，远多于功能回归（8.7%）和语法或构建错误（5.3%，表 [3](#scb-S4-T3)）。附录 [F](#scb-A6) 给出[主要失败原因的标注规程](#scb-A6-SS1)和[标注覆盖情况](#scb-A6-SS2)。虽然 72.0% 的失败试验用完了全部 20 轮，但触及轮数上限只能说明试验如何停止，无法解释补丁为何失败。通过的试验中也有 42.4% 达到上限，完全由轮数不足造成的失败很少（0.5%）。例如在[一对 mt04 头字段移除任务](#scb-A8-SS1)上，同一维护者在 ERNIE-5.5-Flash-Preview 构建的单模块版本（B/B(ref41) = 1.58）上用 14 轮就通过了。但在 MiniMax-M4 构建的三个文件之间形成循环依赖的版本（B/B(ref41) = 2.10）上，它用了 20 轮，输入 token 是前者的 2.03 倍，最终只改了克隆出的头字段副本，`response.headers` 中的字段仍未移除（附录 [H](#scb-A8)）。

<a id="scb-S4-T3"></a>

**表 3**　候选仓库中 1,046 次实际执行后失败的维护试验的主要失败标签。不包括 ref41 对照中的失败，也不包括第一阶段修复失败、因而未执行的试验（标注覆盖情况见附录 [F.2](#scb-A6-SS2)）。

<table>
<thead>
<tr><th>主要失败标签</th><th>次数</th><th>占比</th></tr>
</thead>
<tbody>
<tr><td>违反契约</td><td>859</td><td>82.1%</td></tr>
<tr><td>功能回归</td><td>91</td><td>8.7%</td></tr>
<tr><td>语法或构建错误</td><td>55</td><td>5.3%</td></tr>
<tr><td>缺少入口</td><td>19</td><td>1.8%</td></tr>
<tr><td>仅因预算不足而未完成</td><td>5</td><td>0.5%</td></tr>
<tr><td>无法确定</td><td>16</td><td>1.5%</td></tr>
<tr><td>标注错误</td><td>1</td><td>0.1%</td></tr>
<tr><td>其他</td><td>0</td><td>0.0%</td></tr>
<tr><td><strong>合计</strong></td><td><strong>1,046</strong></td><td><strong>100.0%</strong></td></tr>
</tbody>
</table>

<a id="scb-S4-SS4"></a>

### 4.4 敏感性检验与重构干预

<a id="scb-S4-SS4-SSS0-Px1"></a>

#### 更换维护者、交互预算和 harness 后的稳健性

在 10 个构建者的候选仓库维护试验中，DeepSeek-V4.1-Flash-1017 和 GLM-5.3-Flash 分别通过 1,102/1,500（73.5%）和 842/1,500（56.1%），在 ref41 上则分别通过 150/150 和 130/150。150 项后续任务中，分别有 100 项和 124 项任务在两名维护者手中会因构建者而异（其中 93 项在两名维护者上都有差异）。但两名维护者给出的构建者 Future Pass@20 排名高度一致（ρ = 0.893，附录 [E.2](#scb-A5-SS2)）。为检验结果对 20 轮上限的敏感性，我们将 Qwen3.8-Flash 基线中执行过却失败的试验分别按 30 轮和 40 轮重试，Future Pass@20 从 50.3% 升至 65.3% 和 71.0%。即便给到 40 轮，原先的失败中仍有 55.4% 未能解决，同时 Token Tax 中位数从 1.95 倍升至 2.26 倍（附录表 [20](#scb-A5-T20)）。最后，固定 Qwen3.8-Flash，只替换第一阶段构建所用的三种智能体 harness，Future Pass@20 在 32.3% 至 65.3% 间变动。三者都明显低于 ref41，通过率越低，结构负担和 Token Tax 就越高（附录 [I](#scb-A9)）。

<a id="scb-S4-SS4-SSS0-Px2"></a>

#### 定期重构

我们在全部 30 个任务族上评估了 Qwen3.8-Flash 在第一阶段构建时有、无定期重构提醒的表现（表 [4](#scb-S4-T4)）。有定期重构时，Round41 Pass 从 27/30 升至 30/30，平均结构负担从 2.80 降到 1.97（30 个任务族中有 23 个改善），第一阶段的构建 token 降至原来的 0.94 倍。后续的 Future Pass@20 提高 9.0 个百分点（从 50.3% 到 59.3%），但按各自的配对成功集计算，Token Tax（1.95 倍与 1.92 倍）和 Turn Tax（1.33 倍与 1.39 倍）变化很小。附录 [G](#scb-A7) 给出[各任务族的结果](#scb-A7-SS1)和[相应代码改动示例](#scb-A7-SS2)。

<a id="scb-S4-T4"></a>

**表 4**　Qwen3.8-Flash 在全部 30 个任务族上的基线与第一阶段定期重构结果。基线含一个第一阶段修复失败的仓库所对应的 10 次未执行试验。两项开销指标都使用各自与 ref41 配对成功的样本集（分别为 147 和 172 次试验）。

<table>
<thead>
<tr><th>指标</th><th>基线</th><th>定期重构</th></tr>
<tr><th colspan="3">主要指标</th></tr>
</thead>
<tbody>
<tr><td>Future Pass@20</td><td>50.3%</td><td>59.3%</td></tr>
<tr><td>Token Tax</td><td>1.95×</td><td>1.92×</td></tr>
<tr><th colspan="3">诊断指标</th></tr>
<tr><td>Round41 Pass</td><td>27/30</td><td>30/30</td></tr>
<tr><td>结构负担</td><td>2.80</td><td>1.97</td></tr>
<tr><td>Turn Tax</td><td>1.33×</td><td>1.39×</td></tr>
<tr><td>第一阶段构建 token</td><td>1.00×</td><td>0.94×</td></tr>
</tbody>
</table>

<a id="scb-S5"></a>

## 5 讨论

<a id="scb-S5-SS0-SSS0-Px1"></a>

#### 用公开测试验收会鼓励结构债的积累

只靠截至当轮的公开测试 T<sup>pub</sup><sub>1…r</sub> 引导构建者完成 41 轮累积开发，最终每个构建者留下的结构负担都高于 ref41（B/B(ref41) 从 1.22 到 2.80，表 [2](#scb-S4-T2)）。10 个构建者中有 9 个的局部控制流复杂度（L）与代码重复量（D）同时高于参考实现（附录表 [17](#scb-A5-T17)）。如果每轮只检查能否通过当前测试，增加分支或复制代码就能和结构清晰的实现一样通过验证，而重组已有代码既可能破坏先前功能，又无法改善测试结果。这种激励上的落差反映了当下编码智能体训练面临的一个更广泛的矛盾，包括采用可验证奖励的强化学习（RLVR）也面临这一矛盾。主要围绕短期测试通过率进行优化，可能让局部的权宜修改比经得起长期演进的结构更受青睐。

<a id="scb-S5-SS0-SSS0-Px2"></a>

#### 结构债既拖累效率，也限制正确性

虽然基准分别衡量维护通过率和修改成本，可维护性差的影响远不止效率损失，它还直接限制后续改动的正确性。首先，候选仓库中的维护失败多源于违反契约。这说明结构退化往往伴随着维护者无法在整个代码库中满足行为契约的问题。其次，多花算力也未必能换回正确性。即使将 Qwen3.8-Flash 的轮数预算翻倍，重试的失败中仍有半数以上未能解决，token 成本却进一步膨胀。第三，从反方向看，定期重构使 Qwen3.8-Flash 的结构负担降低，Round41 Pass 和 Future Pass@20 同时提高，尽管 Token Tax 变化很小。

<a id="scb-S5-SS0-SSS0-Px3"></a>

#### 静态负担与 token 计数相互补充，也各有局限

结构债既影响修改成本，又影响后续正确性，任何单项静态度量或汇总统计都无法呈现全貌。首先，结构负担只能粗略反映成本，不能取代动态维护测试。按各构建者的平均值比较，它与 Token Tax 的相关性（ρ = 0.988）远强于固定任务和维护者后的相关性（ρ = 0.231）。这两种相关性都无法证明因果，也无法预测某个补丁会破坏哪条契约。其次，token 计数衡量的是累积成本，无法说明改得对不对或多走了几步。相较 ref41 多用的 token 中，输入占 99.0%（附录 [E.3](#scb-A5-SS3)），说明额外成本源于多轮交互中输入量的增加。不过，单看原始 token 用量可能让失败的试验显得更便宜（图 [2](#scb-S4-F2)），也分不清是每轮输入更多，还是交互步数更多。因此，我们同时报告结构负担、Future Pass@20 和 Token Tax，让三者相互补充。

<a id="scb-S6"></a>

## 6 结论

本文提出 SpaghettiCodeBench，两阶段分别开展构建和独立维护，采用固定预算和配对的 ref41 对照，评估仓库的可维护性。SpaghettiCodeBench 在四种语言的 30 个任务族上，测量预算内的维护成功率（Future Pass@20）和相对修改成本（Token Tax），同时提供构建、结构与轮数诊断。对 10 个构建模型的评测表明，各模型所建仓库的 Future Pass@20 均明显低于 ref41（50.3% 至 74.7%，对照为 93.3%），Token Tax 为 1.09 至 1.95 倍。此外，通过第一阶段测试无法预测后续可维护性。结构负担越重，修改成本往往越高。违反契约是失败的主要原因，将轮数预算翻倍或定期重构都没有消除与 ref41 的差距。综合来看，即使通过眼前的测试，编码智能体仍可能构建出纠缠成团的仓库。在任务完成情况之外，可维护性构成了评估编码智能体的另一个独立、可测量的维度，为评估和开发能支持软件持续演进的智能体提供了具体依据。

研究结果指向未来工作的三个方向。第一，将可维护性评测扩展到单个上下文窗口容纳不下的大型仓库，同时由人评估可读性、安全性和运行性能，检验在更广泛的工程场景下，结构债如何随规模变化。第二，通过受控的结构干预，可以厘清哪些架构选择对后续遵守契约的可靠性和维护成本影响最大。最后，如何训练编码智能体，让其代码长期易于维护，很大程度上仍是开放问题。鉴于定期提醒重构的效果有限，在优化当前测试表现之外，自然的下一步是将后续维护验证纳入训练奖励。

<a id="scb-Sx1"></a>

## 局限性

- **基准的范围与规模。** 30 个任务族都是仅依赖标准库的小型项目（其中 26 个使用 Python），结论未必能推广至更大的系统、存在外部依赖的生态或其他语言。此外，SpaghettiCodeBench 用有限预算下的可修改性与交互成本评估编码智能体面对的可维护性，没有纳入人对可读性、安全性及运行性能的评估。

- **评测设置与泛化。** 主要评测固定使用一种 harness（Codex），每次试验只采样一次，轮数上限为 20，维护者有两名。采样方差、能否推广至更多种 harness 或维护者，均未经检验。敏感性和干预实验（提高轮数上限、定期重构，以及附录 [I](#scb-A9) 中三种第一阶段 harness 的对比）也只评估了 Qwen3.8-Flash。

- **指标的条件与因果解释范围。** Token Tax 与 Turn Tax 以配对成功为条件，主要比值中不含失败试验（图 [2](#scb-S4-F2) 另行考察）。结构负担与修改成本的关联来自观察。对结构负担的分析仅覆盖第二阶段起始快照与修复前所测快照一致的试验。同样，定期重构实验也未能分离出哪些具体的代码改动带来了收益。

<a id="scb-bib"></a>

## 参考文献

- <a id="scb-bib-bib33"></a> **Aleithan et al. (2024)**　R. Aleithan, H. Xue, M. M. Mohajer, E. Nnorom, G. Uddin, and S. Wang SWE-bench+: enhanced coding benchmark for llms. arXiv preprint arXiv:2410.06992. [arXiv](https://arxiv.org/abs/2410.06992) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.5.1.1.1)、[附录 A](https://arxiv.org/html/2612.25624v1#A1.p1.1)

- <a id="scb-bib-bib41"></a> **Alibaba Cloud (2026)**　Alibaba Cloud Qwen3.8-Flash released. [原文](https://www.alibabacloud.com/en/news/product/qwen38-flash-released-noi) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.13.1)

- <a id="scb-bib-bib23"></a> **Badertdinov et al. (2025)**　I. Badertdinov, A. Golubev, M. Nekrashevich, A. Shevtsov, S. Karasik, A. Andriushchenko, M. Trofimova, D. Litvintseva, and B. Yangel SWE-rebench: an automated pipeline for task collection and decontaminated evaluation of software engineering agents. In Advances in Neural Information Processing Systems 38 (NeurIPS 2025), Datasets and Benchmarks Track, pp. 26420–26466. [DOI](https://dx.doi.org/10.52202/085713-0788) [arXiv](https://arxiv.org/abs/2505.20411) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.8.1.1.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib43"></a> **Baidu (2026)**　Baidu Introducing ERNIE 5.5 Flash Preview. [原文](https://ernie.baidu.com/release/ernie-5-5-flash-preview/) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.8.1)

- <a id="scb-bib-bib32"></a> **Bairi et al. (2024)**　R. Bairi, A. Sonwane, A. Kanade, V. D. C, A. Iyer, S. Parthasarathy, S. Rajamani, B. Ashok, and S. Shet CodePlan: repository-level coding using llms and planning. Proceedings of the ACM on Software Engineering 1 (FSE), pp. 675–698. [DOI](https://dx.doi.org/10.1145/3643757) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.14.1.1.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib26"></a> **Balepur et al. (2026)**　N. Balepur, K. Tomlinson, and T. Schnabel Code understanding is a bottleneck for coding agents. arXiv preprint arXiv:2610.10610. [arXiv](https://arxiv.org/abs/2610.10610) 原文引用位置 [§A.2](https://arxiv.org/html/2612.25624v1#A1.SS2.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.25.1.1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib10"></a> **Campbell (2018)**　G. A. Campbell Cognitive complexity: an overview and evaluation. In Proceedings of the 2018 International Conference on Technical Debt (TechDebt), pp. 57–58. [DOI](https://dx.doi.org/10.1145/3194164.3194186) 原文引用位置 [§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib18"></a> **Chen et al. (2026)**　J. Chen, X. Xu, H. Wei, C. Chen, and B. Zhao SWE-CI: evaluating agent capabilities in maintaining codebases via continuous integration. arXiv preprint arXiv:2603.03823. [arXiv](https://arxiv.org/abs/2603.03823) 原文引用位置 [§A.1](https://arxiv.org/html/2612.25624v1#A1.SS1.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.19.1.1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p2.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib11"></a> **Cunningham (1992)**　W. Cunningham The WyCash portfolio management system. ACM SIGPLAN OOPS Messenger 4 (2), pp. 29–30. [DOI](https://dx.doi.org/10.1145/157710.157715) 原文引用位置 [§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib37"></a> **DeepSeek (2026)**　DeepSeek DeepSeek-V4.1-Flash-1017: wish-driven programming made real. [原文](https://api-docs.deepseek.com/news/news261017/) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.7.1)

- <a id="scb-bib-bib48"></a> **Deng et al. (2026a)**　G. Deng, Z. Chen, Z. Yu, H. Fan, Y. Liu, Y. Yang, D. Parikh, R. Kannan, L. Cong, M. Wang, Q. Zhang, V. Prasanna, X. Tang, and X. Wang SWE-Milestone: evaluating AI agents on continuous software evolution. arXiv preprint arXiv:2603.13428. [arXiv](https://arxiv.org/abs/2603.13428) 原文引用位置 [§A.1](https://arxiv.org/html/2612.25624v1#A1.SS1.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.23.1.1.1)

- <a id="scb-bib-bib31"></a> **Deng et al. (2026b)**　X. Deng, J. Da, E. Pan, Y. Y. He, C. Ide, K. Garg, N. Lauffer, A. Park, C. Rane, K. Sampath, M. Krishnan, S. R. Kundurthy, S. M. Hendryx, Z. Wang, C. B. C. Zhang, N. Jacobson, B. Liu, and B. Kenstler SWE-Bench Pro: can AI agents solve long-horizon software engineering tasks?. In Proceedings of the 43rd International Conference on Machine Learning (ICML 2026), PMLR 306, pp. 23917–23934. [原文](https://proceedings.mlr.press/v306/deng26f.html) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.4.1.1.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib35"></a> **Ding et al. (2023)**　Y. Ding, Z. Wang, W. U. Ahmad, H. Ding, M. Tan, N. Jain, M. K. Ramanathan, R. Nallapati, P. Bhatia, D. Roth, and B. Xiang CrossCodeEval: a diverse and multilingual benchmark for cross-file code completion. In Advances in Neural Information Processing Systems 36 (NeurIPS 2023), Datasets and Benchmarks Track, pp. 46701–46723. [DOI](https://dx.doi.org/10.52202/075280-2023) [arXiv](https://arxiv.org/abs/2310.11248) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.12.1.1.1)、[附录 A](https://arxiv.org/html/2612.25624v1#A1.p1.1)

- <a id="scb-bib-bib14"></a> **Fowler (2018)**　M. Fowler Refactoring: improving the design of existing code. 2nd edition, Addison-Wesley Professional. 原文引用位置 [§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib20"></a> **Gautam et al. (2025)**　D. Gautam, S. Garg, J. Jang, N. Sundaresan, and R. Z. Moghaddam RefactorBench: evaluating stateful reasoning in language agents through code. In The Thirteenth International Conference on Learning Representations (ICLR 2025), [arXiv](https://arxiv.org/abs/2503.07832) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.21.1.1.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib27"></a> **Heander et al. (2026)**　L. G. Heander, M. Borg, E. Söderberg, and C. Rydenfält CodeHealth predicts the token cost of agentic code review: a pre-registered study of 465 agent-authored pull requests. arXiv preprint arXiv:2610.21914. [arXiv](https://arxiv.org/abs/2610.21914) 原文引用位置 [§A.2](https://arxiv.org/html/2612.25624v1#A1.SS2.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.24.1.1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib15"></a> **International Organization for Standardization (2011)**　International Organization for Standardization ISO/IEC 25010:2011 systems and software engineering — systems and software quality requirements and evaluation (SQuaRE) — system and software quality models. Note: ISO/IEC Standard [原文](https://www.iso.org/standard/35733.html) 原文引用位置 [§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib50"></a> **Jha et al. (2026)**　S. Jha, M. Paltenghi, C. Maddila, V. Murali, S. Ugare, and S. Chandra REAP: automatic curation of coding agent benchmarks from interactive production usage. arXiv preprint arXiv:2604.01527. [arXiv](https://arxiv.org/abs/2604.01527) 原文引用位置 [§A.3](https://arxiv.org/html/2612.25624v1#A1.SS3.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.31.1.1.1)

- <a id="scb-bib-bib1"></a> **Jimenez et al. (2024)**　C. E. Jimenez, J. Yang, A. Wettig, S. Yao, K. Pei, O. Press, and K. Narasimhan SWE-bench: can language models resolve real-world GitHub issues?. In The Twelfth International Conference on Learning Representations (ICLR 2024), [arXiv](https://arxiv.org/abs/2310.06770) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.2.1.1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p2.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib17"></a> **Le et al. (2025)**　T. Le, M. V. T. Thai, D. N. Manh, H. P. Nhat, and N. D. Q. Bui SWE-EVO: benchmarking coding agents in long-horizon software evolution scenarios. arXiv preprint arXiv:2512.18470. [arXiv](https://arxiv.org/abs/2512.18470) 原文引用位置 [§A.1](https://arxiv.org/html/2612.25624v1#A1.SS1.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.18.1.1.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib12"></a> **Lehman (1980)**　M. M. Lehman Programs, life cycles, and laws of software evolution. Proceedings of the IEEE 68 (9), pp. 1060–1076. [DOI](https://dx.doi.org/10.1109/PROC.1980.11805) 原文引用位置 [§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib34"></a> **Liu et al. (2024)**　T. Liu, C. Xu, and J. McAuley RepoBench: benchmarking repository-level code auto-completion systems. In The Twelfth International Conference on Learning Representations (ICLR 2024), [arXiv](https://arxiv.org/abs/2306.03091) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.11.1.1.1)、[附录 A](https://arxiv.org/html/2612.25624v1#A1.p1.1)

- <a id="scb-bib-bib9"></a> **McCabe (1976)**　T. J. McCabe A complexity measure. IEEE Transactions on Software Engineering SE-2 (4), pp. 308–320. [DOI](https://dx.doi.org/10.1109/TSE.1976.233837) 原文引用位置 [§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib42"></a> **MiniMax (2026)**　MiniMax MiniMax M4: the intelligence frontier under compute constraints. [原文](https://www.minimax.io/blog/m4) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.6.1)

- <a id="scb-bib-bib30"></a> **OpenAI (2024)**　OpenAI Introducing SWE-bench verified. [原文](https://openai.com/index/introducing-swe-bench-verified/) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.3.1.1.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib36"></a> **OpenAI (2026)**　OpenAI Introducing GPT-6.2 Astra and Sol. [原文](https://openai.com/index/introducing-gpt-6-2-astra-sol/) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.5.1)

- <a id="scb-bib-bib19"></a> **Orlanski et al. (2026)**　G. Orlanski, D. Roy, A. Yun, C. Shin, A. Gu, A. Ge, D. Adila, N. Roberts, F. Sala, and A. Albarghouthi SlopCodeBench: benchmarking how coding agents degrade over long-horizon iterative tasks. arXiv preprint arXiv:2603.24755. [arXiv](https://arxiv.org/abs/2603.24755) 原文引用位置 [§A.1](https://arxiv.org/html/2612.25624v1#A1.SS1.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.20.1.1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p2.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib24"></a> **Pan et al. (2025)**　J. Pan, X. Wang, G. Neubig, N. Jaitly, H. Ji, A. Suhr, and Y. Zhang Training software engineering agents and verifiers with SWE-Gym. In Proceedings of the 42nd International Conference on Machine Learning (ICML 2025), PMLR 267, pp. 47717–47737. [原文](https://proceedings.mlr.press/v267/pan25g.html) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.9.1.1.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib28"></a> **Pan et al. (2026)**　R. Pan, J. Zhang, L. Wu, Y. Zhang, H. Zhang, and L. Zhang Do modifications made by coding agents make subsequent software maintenance harder?. arXiv preprint arXiv:2610.14768. [arXiv](https://arxiv.org/abs/2610.14768) 原文引用位置 [§A.2](https://arxiv.org/html/2612.25624v1#A1.SS2.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.27.1.1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib13"></a> **Parnas (1994)**　D. L. Parnas Software aging. In Proceedings of the 16th International Conference on Software Engineering (ICSE), pp. 279–287. [DOI](https://dx.doi.org/10.1109/ICSE.1994.296790) 原文引用位置 [§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib29"></a> **Patel et al. (2026)**　S. P. Patel, B. L. Hou, A. Purohit, K. Xu, J. Pan, H. He, and V. Chen Is agent code less maintainable than human code?. In Proceedings of the 2026 Conference on Empirical Methods in Natural Language Processing (EMNLP 2026), pp. 57491–57514. [DOI](https://dx.doi.org/10.18653/2026.emnlp-main.2528) 原文引用位置 [§A.2](https://arxiv.org/html/2612.25624v1#A1.SS2.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.26.1.1.1)、[§2.3](https://arxiv.org/html/2612.25624v1#S2.SS3.p1.1)

- <a id="scb-bib-bib49"></a> **Sepidband et al. (2026)**　M. Sepidband, J. Shin, S. Wang, and H. Hemmati FlowPlan: reducing the token cost of coding agents with abstraction-guided planning and verification. arXiv preprint arXiv:2611.13241. [arXiv](https://arxiv.org/abs/2611.13241) 原文引用位置 [§A.2](https://arxiv.org/html/2612.25624v1#A1.SS2.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.29.1.1.1)

- <a id="scb-bib-bib3"></a> **Shen et al. (2026)**　H. Shen, X. Chen, W. Xu, Y. Ma, L. Chen, and K. Li EvoCode-bench: evaluating coding agents in multi-turn iterative interactions. arXiv preprint arXiv:2605.24110. [arXiv](https://arxiv.org/abs/2605.24110) 原文引用位置 [§A.1](https://arxiv.org/html/2612.25624v1#A1.SS1.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.22.1.1.1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p2.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)、[§3.1](https://arxiv.org/html/2612.25624v1#S3.SS1.SSS0.Px3.p1.1)

- <a id="scb-bib-bib44"></a> **StepFun (2026)**　StepFun Introducing step 5: bringing frontier intelligence into everyday work. [原文](https://www.stepfun.com/step-5) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.9.1)

- <a id="scb-bib-bib45"></a> **TeleAI (2026)**　TeleAI Xing4.1-Preview. [原文](https://www.teleai.com.cn/product/Xing4-1-Preview) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.12.1)

- <a id="scb-bib-bib39"></a> **Tencent (2026)**　Tencent Tencent launches Hy4 flash to power high-speed, cost-efficient AI deployment for everyday workflows. [原文](https://www.tencent.com/tencent-launches-hy4-flash-to-power-high-speed-cost-efficient-ai-deployment-for-everyday-workflows) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.4.1)

- <a id="scb-bib-bib22"></a> **Trivedi et al. (2024)**　H. K. Trivedi, T. Khot, M. Hartmann, R. Manku, V. Dong, E. Li, S. Gupta, A. Sabharwal, and N. Balasubramanian AppWorld: a controllable world of apps and people for benchmarking interactive coding agents. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (ACL 2024), pp. 16022–16076. [DOI](https://dx.doi.org/10.18653/v1/2024.acl-long.850) [arXiv](https://arxiv.org/abs/2407.18901) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.15.1.1.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib47"></a> **Wang et al. (2026)**　B. Wang, X. Wang, J. Wu, K. Wu, C. Zhi, and J. Yin WideSWE: can coding agents coordinate changes across repositories?. arXiv preprint arXiv:2609.33382. [arXiv](https://arxiv.org/abs/2609.33382) 原文引用位置 [§A.1](https://arxiv.org/html/2612.25624v1#A1.SS1.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.30.1.1.1)

- <a id="scb-bib-bib6"></a> **Wang et al. (2025)**　X. Wang, B. Li, Y. Song, F. F. Xu, X. Tang, M. Zhuge, J. Pan, Y. Song, B. Li, J. Singh, H. H. Tran, F. Li, R. Ma, M. Zheng, B. Qian, Y. Shao, N. Muennighoff, Y. Zhang, B. Hui, J. Lin, R. Brennan, H. Peng, H. Ji, and G. Neubig OpenHands: an open platform for AI software developers as generalist agents. In The Thirteenth International Conference on Learning Representations (ICLR 2025), [arXiv](https://arxiv.org/abs/2407.16741) 原文引用位置 [§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib8"></a> **Wang et al. (2024)**　X. Wang, Z. Wang, J. Liu, Y. Chen, L. Yuan, H. Peng, and H. Ji MINT: evaluating llms in multi-turn interaction with tools and language feedback. In The Twelfth International Conference on Learning Representations (ICLR 2024), [arXiv](https://arxiv.org/abs/2309.10691) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.17.1.1.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib5"></a> **Xia et al. (2025)**　C. S. Xia, Y. Deng, S. Dunn, and L. Zhang Demystifying llm-based software engineering agents. Proceedings of the ACM on Software Engineering 2 (FSE), pp. 801–824. [DOI](https://dx.doi.org/10.1145/3715754) 原文引用位置 [§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib40"></a> **Xiaomi MiMo (2026)**　Xiaomi MiMo Introducing mimo-v2.6 series. [原文](https://mimo.xiaomi.com/mimo-v2-6/article) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.11.1)

- <a id="scb-bib-bib4"></a> **Yang et al. (2024)**　J. Yang, C. E. Jimenez, A. Wettig, K. Lieret, S. Yao, K. Narasimhan, and O. Press SWE-agent: agent-computer interfaces enable automated software engineering. In Advances in Neural Information Processing Systems 37 (NeurIPS 2024), [arXiv](https://arxiv.org/abs/2405.15793) 原文引用位置 [§1](https://arxiv.org/html/2612.25624v1#S1.p1.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib25"></a> **Yang et al. (2025)**　J. Yang, K. Lieret, C. E. Jimenez, A. Wettig, K. Khandpur, Y. Zhang, B. Hui, O. Press, L. Schmidt, and D. Yang SWE-smith: scaling data for software engineering agents. In Advances in Neural Information Processing Systems 38 (NeurIPS 2025), Datasets and Benchmarks Track, pp. 107402–107452. [DOI](https://dx.doi.org/10.52202/085713-3239) [arXiv](https://arxiv.org/abs/2504.21798) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.10.1.1.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib21"></a> **Yang et al. (2023)**　J. Yang, A. Prabhakar, K. Narasimhan, and S. Yao InterCode: standardizing and benchmarking interactive coding with execution feedback. In Advances in Neural Information Processing Systems 36 (NeurIPS 2023), Datasets and Benchmarks Track, pp. 23826–23854. [DOI](https://dx.doi.org/10.52202/075280-1035) [arXiv](https://arxiv.org/abs/2306.14898) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.16.1.1.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib38"></a> **Z.ai (2026)**　Z.ai GLM-5.3-Flash: frontier intelligence, flash cost. [原文](https://z.ai/blog/glm-5.3-flash) 原文引用位置 [表 2](https://arxiv.org/html/2612.25624v1#S4.T2.2.10.1)

- <a id="scb-bib-bib7"></a> **Zan et al. (2025)**　D. Zan, Z. Huang, W. Liu, H. Chen, S. Xin, L. Zhang, Q. Liu, A. Li, L. Chen, X. Zhong, S. Liu, Y. Xiao, L. Chen, Y. Zhang, J. Su, T. Liu, R. Long, K. Shen, and L. Xiang Multi-SWE-bench: a multilingual benchmark for issue resolving. In Advances in Neural Information Processing Systems 38 (NeurIPS 2025), Datasets and Benchmarks Track, pp. 70112–70144. [DOI](https://dx.doi.org/10.52202/085713-2111) [arXiv](https://arxiv.org/abs/2504.02605) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.7.1.1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p2.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib51"></a> **Zeng et al. (2026)**　Y. Zeng, S. Li, D. Dong, R. Xu, Z. Chen, L. Zheng, Y. Li, Z. Zhou, H. Zhao, L. Tian, H. Xiao, T. Zhu, L. Hao, and J. Wu SWE-Hub: a unified production system for scalable, executable software engineering tasks. arXiv preprint arXiv:2603.00575. [arXiv](https://arxiv.org/abs/2603.00575) 原文引用位置 [§A.3](https://arxiv.org/html/2612.25624v1#A1.SS3.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.32.1.1.1)

- <a id="scb-bib-bib2"></a> **Zhang et al. (2025)**　L. Zhang, S. He, C. Zhang, Y. Kang, B. Li, C. Xie, J. Wang, M. Wang, Y. Huang, S. Fu, E. Nallipogu, Q. Lin, Y. Dang, S. Rajmohan, and D. Zhang SWE-bench goes live!. In Advances in Neural Information Processing Systems 38 (NeurIPS 2025), Datasets and Benchmarks Track, pp. 163347–163372. [DOI](https://dx.doi.org/10.52202/085713-4923) [arXiv](https://arxiv.org/abs/2505.23419) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.6.1.1.1)、[§1](https://arxiv.org/html/2612.25624v1#S1.p2.1)、[§2.1](https://arxiv.org/html/2612.25624v1#S2.SS1.p1.1)

- <a id="scb-bib-bib16"></a> **Zhao et al. (2025)**　W. Zhao, N. Jiang, C. Lee, J. T. Chiu, C. Cardie, M. Gallé, and A. M. Rush Commit0: library generation from scratch. In The Thirteenth International Conference on Learning Representations (ICLR 2025), [arXiv](https://arxiv.org/abs/2412.01769) 原文引用位置 [表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.13.1.1.1)、[§2.2](https://arxiv.org/html/2612.25624v1#S2.SS2.p1.1)

- <a id="scb-bib-bib46"></a> **Zhu et al. (2026)**　H. Zhu, Q. Zhang, J. Wang, Z. Yang, and Y. Qiu Needle in the repo: diagnosing maintainability failures in AI-generated repository edits. In Proceedings of the 41st IEEE/ACM International Conference on Automated Software Engineering (ASE 2026), pp. 892–903. [DOI](https://dx.doi.org/10.1145/3832783.3834401) [arXiv](https://arxiv.org/abs/2603.27745) 原文引用位置 [§A.2](https://arxiv.org/html/2612.25624v1#A1.SS2.p1.1)、[表 5](https://arxiv.org/html/2612.25624v1#A1.T5.2.28.1.1.1)

<a id="scb-A1"></a>

## 附录 A　相关工作的扩展讨论与比较

表 [5](#scb-A1-T5) 扩展了第 [2](#scb-S2) 节，按评测单元、起始代码、任务序列、是否独立维护、是否预留后续任务以及怎样测量成本，比较各种基准与实证研究。表中还列入 SWE-bench+（[Aleithan 等 2024](#scb-bib-bib33)）、RepoBench（[Liu 等 2024](#scb-bib-bib34)）、CrossCodeEval（[Ding 等 2023](#scb-bib-bib35)） 等针对单个问题或跨文件补全的测试集。下面详述 SpaghettiCodeBench 与设计上最为接近的三类研究在方法上的区别。

<a id="scb-A1-T5"></a>

**表 5**　基准与研究设计的比较。任务序列统计需求或维护事件的数量，不计单项任务中的工具交互轮数。从零开始指构建者不继承产品代码。独立维护指采用全新会话，且各构建者均由同一组固定的维护者评测。预留后续任务指在构建结束后单独评估的新任务，区别于接续的开发轮次或对历史中下一个事件的回放。

<table>
<thead>
<tr><th>基准或研究</th><th>评测单元</th><th>起始代码</th><th>从零开始</th><th>任务序列</th><th>独立维护</th><th>预留后续任务</th><th>成本比较</th></tr>
</thead>
<tbody>
<tr><td>SWE-bench（<a href="#scb-bib-bib1">Jimenez 等 2024</a>）</td><td>单个问题</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-bench Verified（<a href="#scb-bib-bib30">OpenAI 2024</a>）</td><td>单个问题</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-bench Pro（<a href="#scb-bib-bib31">Deng 等 2026b</a>）</td><td>长程问题</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-bench+（<a href="#scb-bib-bib33">Aleithan 等 2024</a>）</td><td>单个问题</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-bench Live（<a href="#scb-bib-bib2">Zhang 等 2025</a>）</td><td>单个问题</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>Multi-SWE-bench（<a href="#scb-bib-bib7">Zan 等 2025</a>）</td><td>多语言问题解决</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-rebench（<a href="#scb-bib-bib23">Badertdinov 等 2025</a>）</td><td>任务收集</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-Gym（<a href="#scb-bib-bib24">Pan 等 2025</a>）</td><td>训练环境</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-smith（<a href="#scb-bib-bib25">Yang 等 2025</a>）</td><td>合成修复任务</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>RepoBench（<a href="#scb-bib-bib34">Liu 等 2024</a>）</td><td>跨文件补全</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>CrossCodeEval（<a href="#scb-bib-bib35">Ding 等 2023</a>）</td><td>跨文件补全</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>Commit0（<a href="#scb-bib-bib16">Zhao 等 2025</a>）</td><td>重建代码库</td><td>API 规格</td><td>是</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>CodePlan（<a href="#scb-bib-bib32">Bairi 等 2024</a>）</td><td>仓库级规划</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>AppWorld（<a href="#scb-bib-bib22">Trivedi 等 2024</a>）</td><td>交互式应用</td><td>合成应用</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>InterCode（<a href="#scb-bib-bib21">Yang 等 2023</a>）</td><td>交互式编程</td><td>任务环境</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>MINT（<a href="#scb-bib-bib8">Wang 等 2024</a>）</td><td>工具使用与反馈</td><td>任务提示词</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-EVO（<a href="#scb-bib-bib17">Le 等 2025</a>）</td><td>发布版本级演进</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-CI（<a href="#scb-bib-bib18">Chen 等 2026</a>）</td><td>CI 维护序列</td><td>人类编写的仓库</td><td>否</td><td>多项</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SlopCodeBench（<a href="#scb-bib-bib19">Orlanski 等 2026</a>）</td><td>迭代开发</td><td>空白工作区</td><td>是</td><td>3–8</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>RefactorBench（<a href="#scb-bib-bib20">Gautam 等 2025</a>）</td><td>有状态重构</td><td>人类编写的仓库</td><td>否</td><td>可组合</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>EvoCode-Bench（<a href="#scb-bib-bib3">Shen 等 2026</a>）</td><td>有状态开发</td><td>因任务而异</td><td>部分</td><td>5–15</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>EvoClaw（<a href="#scb-bib-bib48">Deng 等 2026a</a>）</td><td>里程碑流</td><td>固定版本的人类编写的仓库</td><td>否</td><td>多项（每仓库 9–23 项）</td><td>否</td><td>否</td><td>成本与输出 token</td></tr>
<tr><td>CodeHealth 研究（<a href="#scb-bib-bib27">Heander 等 2026</a>）</td><td>智能体代码评审</td><td>465 个智能体 PR</td><td>否</td><td>1</td><td>否</td><td>否</td><td>评审 token</td></tr>
<tr><td>CABRA（<a href="#scb-bib-bib26">Balepur 等 2026</a>）</td><td>代码理解</td><td>合成代码</td><td>否</td><td>1</td><td>否</td><td>否</td><td>工具调用</td></tr>
<tr><td>CodeThread（<a href="#scb-bib-bib29">Patel 等 2026</a>）</td><td>相依问题对</td><td>含桩代码的人类编写的仓库</td><td>否</td><td>2</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-Maintain（<a href="#scb-bib-bib28">Pan 等 2026</a>）</td><td>历史回放</td><td>人类 Python 仓库</td><td>否</td><td>3</td><td>否</td><td>否</td><td>配对工作量</td></tr>
<tr><td>Needle in the Repo（<a href="#scb-bib-bib46">Zhu 等 2026</a>）</td><td>可维护性探测</td><td>精选 C++ 起始仓库</td><td>否</td><td>单步或多步</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>FlowPlan（<a href="#scb-bib-bib49">Sepidband 等 2026</a>）</td><td>问题修复方法</td><td>人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>与原始智能体比较 token</td></tr>
<tr><td>WideSWE（<a href="#scb-bib-bib47">Wang 等 2026</a>）</td><td>跨仓库任务</td><td>固定版本的多个人类编写的仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>REAP/Harvest（<a href="#scb-bib-bib50">Jha 等 2026</a>）</td><td>生产环境会话任务</td><td>生产环境单一大仓库</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td>SWE-Hub（<a href="#scb-bib-bib51">Zeng 等 2026</a>）</td><td>修复、回归、构建</td><td>仓库快照、挖空的骨架</td><td>否</td><td>1</td><td>否</td><td>否</td><td>否</td></tr>
<tr><td><strong>SpaghettiCodeBench（本文）第 <a href="#scb-S3">3</a> 节</strong></td><td>先构建后维护</td><td>空白 R₀</td><td>是</td><td>41 轮累积</td><td>是</td><td>每族 5 项</td><td>配对，20 轮</td></tr>
</tbody>
</table>

<a id="scb-A1-SS1"></a>

### A.1 与有状态演进基准的比较

以往多轮基准的主要差异在于步骤之间传递哪些状态，以及是否始终由同一智能体参与。SWE-EVO 从发布前的人类开发快照出发，评估发布版本级别的改动。SWE-CI 从历史提交出发，由架构师角色把尚未通过的测试转化成给程序员的增量需求，在 EvoScore 中赋予较晚的迭代更高权重（[Le 等 2025](#scb-bib-bib17)、[Chen 等 2026](#scb-bib-bib18)）。在人类编写的仓库评测的规模扩展上，WideSWE 涵盖一个生态中互有关联的多个仓库之间协同进行的缺陷修复和功能开发（[Wang 等 2026](#scb-bib-bib47)），EvoClaw（SWE-Milestone）则从提交日志重建里程碑有向无环图，评估智能体处理连续里程碑的能力（[Deng 等 2026a](#scb-bib-bib48)）。SlopCodeBench 从空白工作区开始，在检查点之间只传递智能体的文件，跟踪同一智能体扩展自身代码时的冗长程度和复杂度集中程度（[Orlanski 等 2026](#scb-bib-bib19)）。EvoCode-Bench 比较两种情况，一种从智能体累积的工作区与会话继续，另一种从上一轮参考状态开始完成当前轮。持续运行在第一次未通过累积验证时终止（[Shen 等 2026](#scb-bib-bib3)）。

SpaghettiCodeBench 将冻结的快照交给独立维护者，维护者在全新会话中工作，看不到构建历史。每项预留任务都以配对的 ref41 为对照单独计分。

<a id="scb-A1-SS2"></a>

### A.2 与可维护性及工作量研究的比较

近期实证研究探讨了代码质量和理解成本如何影响智能体后续表现，但研究对象是继承自人类的仓库或固定的评审流水线。CodeThread 从已有仓库移除选定函数的函数体，让智能体将其恢复到通过现有测试的程度，但不解决后续问题。接着让同一智能体处理该问题，与人类基线比较（[Patel 等 2026](#scb-bib-bib29)）。输入校验和错误处理上的差异，比多数静态指标更能区分失败样本。SWE-Maintain 在 Python 仓库上回放由三个事件组成的开发者历史和智能体历史，比较配对成功时的 token 数与请求数，发现后续表现下降主要源于继承了先前的测试失败，从干净的起始状态出发时则不明显（[Pan 等 2026](#scb-bib-bib28)）。两项研究都把智能体代码嵌入既有人类代码库或在其上回放，而 SpaghettiCodeBench 将整个仓库的架构交给构建者，在固定轮数预算下重新开展独立的维护试验。作为维护研究的补充，CodeHealth 研究将更高的代码健康度与智能体评审拉取请求时较低的 token 用量联系起来，但控制文件大小后，这种关联便消失了（[Heander 等 2026](#scb-bib-bib27)）。CABRA 改变合成任务对代码理解的要求，发现阅读和分析类工具的调用比编辑行数更能预测 SWE-bench Verified 的问题解决情况（[Balepur 等 2026](#scb-bib-bib26)）。Needle in the Repo（NITR）在受控的多文件代码库上把功能测试与按维度设立的结构判定器配对，更直接地探查可维护性（[Zhu 等 2026](#scb-bib-bib46)）。从智能体自身的修改成本出发，FlowPlan 用按函数生成的流程图引导定位和验证，在不降低解决率的情况下减少 token 消耗（[Sepidband 等 2026](#scb-bib-bib49)）。

评审 token 数和工具调用都不能直接测量能否在预算内扩展仓库，因此 SpaghettiCodeBench 将静态负担作为观察性诊断指标，与预算内维护成功率以及配对修改成本一并报告。

<a id="scb-A1-SS3"></a>

### A.3 与源自生产环境的语料库和任务工厂的比较

取材于生产环境的语料库和任务工厂关注任务的真实性和规模，较少关注仓库质量。ProdCodeBench 的当前版本介绍了 REAP 数据整理流水线及其配套基准 Harvest。它从生产环境单一大仓库中开发者与智能体的真实会话构造任务，用取自生产环境、能由失败转为通过的测试来验证改动，还加入了基于大语言模型的任务分类、由智能体验证测试的相关性，以及多次运行稳定性检查。五个前沿模型的解决率在 42.9% 到 58.2% 之间（[Jha 等 2026](#scb-bib-bib50)）。SWE-Hub 本身是一套生产系统，超出了单个基准的范围。它把仓库快照转化为可复现的多语言容器环境，批量合成局部缺陷修复样本和系统级回归问题，还能将自然语言需求转化成构建整个仓库的任务（[Zeng 等 2026](#scb-bib-bib51)）。SpaghettiCodeBench 与 SWE-Hub 中 SWE-Architect 组件一样考察整库构建，也遵循 ProdCodeBench 用可执行测试做验证的原则。但它的 30 个任务族各有固定的 41 轮规格和一个参考仓库，因此构建者与维护者按完全相同的契约进行比较，无须依赖对生产流量的抽样。

<a id="scb-A2"></a>

## 附录 B　任务集的构建、结构和准入

<a id="scb-A2-SS1"></a>

### B.1 如何设计 41 轮构建

<a id="scb-A2-SS1-SSS0-Px1"></a>

#### 各任务族的规格设计

编写指令或测试之前，我们先为每个任务族定下设计方案，明确要实现的功能范围、明确排除的组件、41 轮增量构建以及 5 项后续任务。每轮构建新增一项主要行为，同时规定可观察的示例、错误处理和边界条件，均以上游项目为依据。编写序列时遵循三条规则。第一，绝不为了凑够 41 轮而填充内容。第二，每轮引入一种主要能力及其不变量和边界情形。第三，每项需求必须自成一体，工程师即使看不到参考代码，也能实现并测试改动。上游仓库仅作行为参考，绝不复制到工作区，确保各任务族在 R₀ 时都没有继承生产代码。

<a id="scb-A2-SS1-SSS0-Px2"></a>

#### 空白初态与分轮参考实现

各任务族从最小脚手架开始，只含包元数据、测试 harness 和能导入的空包。第 1 轮前，初始检查确认测试运行器可用，且目标功能均尚未实现。每轮提供一条指令和一个公开测试文件。对于功能缺失，测试应明确报出失败，避免因导入错误而崩溃。第 41 轮时，验收套件将 41 份公开测试和一项最终契约测试合在一起，在智能体工作区之外运行。每个任务族另有 41 份私有参考实现（每轮一份），仅供离线评测。

<a id="scb-A2-SS1-SSS0-Px3"></a>

#### 参考实现的生成规程

针对每个任务族，都有一个专用脚本从 R₀ 生成全部 41 份参考快照。脚本裁掉第 r 轮之后的功能块，得到第 1 轮至第 r 轮完整、可导入的实现，不包含硬编码的轮次标志、无法访问的未来 API 或针对某项测试的捷径。脚本只使用任务规格和测试套件，绝不使用构建者的输出、执行日志或上游代码，还会记录每份快照的来源元数据。全部 30 份 ref41 和 150 项后续任务均独立于受评模型通过了离线验证。若某轮公开测试在上一轮快照上就能通过，该轮会被标为冗余，我们不会为此人为引入缺陷。

<a id="scb-A2-SS1-SSS0-Px4"></a>

#### 从同一基础分出的后续任务

每个任务族的 5 项后续任务都在 41 轮构建需求定稿之后编写。它们分别从第 41 轮的同一代码库分叉，相互独立，不串成第 42 至 46 轮。每项任务配有独立的指令、仅在维护者结束工作后才运行的隐藏测试套件，以及一份在第 41 轮参考实现上仅实现这一项改动的私有参考解。所有参考解及验证用变异体都严格限制为评测方可见。

<a id="scb-A2-SS1-SSS0-Px5"></a>

#### 完整示例一　mt07

mt07 实现了一个 Flux 风格的查询与写入库（fluxslice）。表 [6](#scb-A2-T6) 从发布的任务集中节选了空白初态、3 项代表性的分轮需求及 1 项后续任务。到第 41 轮，参考实现包含 5 个模块、682 行源码（`parser.py`、`point.py`、`tables.py`、`writer.py` 和 `__init__.py`）。后续任务 3 的参考解同时更新 `point.py` 和 `tables.py`，在将记录转换为数据点的全部 3 个入口中校验并传递 tags 参数。隐藏测试还会走到写入路径，因此维护者若只修补一个入口，或没有在 `from_flux_records` 中更改原有的分组规则，就无法通过检查。

<a id="scb-A2-T6"></a>

**表 6**　mt07 示例，节选自已发布的任务包，包含初态、41 轮需求中的 3 轮和后续任务 3 的指令。引文里的 canonical41 指第 41 轮参考实现。

````text
[R0] fluxslice/__init__.py
     """mt07 可供导入的空命名空间。"""

[R1] # 第 1 轮　解析一张带注释的 CSV 表
     新增 parse_flux_csv(text)，解析最小的 Flux 风格带注释 CSV 流，其中包含表头和一行数据，
     返回 TableList。#datatype、#group 和 #default 三个注释行的宽度必须分别与表头一致。……
     错误及副作用　行宽不符时抛出 ValueError。输入文本与返回的行容器相互独立。

[R20] # 第 20 轮　对可空列进行归约
      新增 FluxTable.aggregate(column, operation)，支持 count/sum/min/max/mean，
      忽略 None 和缺失值，按规定返回空结果。……
      错误及副作用　未知列或操作抛出 ValueError，原生值不兼容时抛出 TypeError，不修改原数据。

[R41] # 第 41 轮　关闭回环批量写入器
      用真实 HTTP 传输测试 WriteApi.close()。关闭时将一个待处理批次写完，成功后将写入器
      标记为已关闭，重复关闭须幂等。……
      错误及副作用　若关闭失败，保留待处理批次，不得声称已送达。

[后续任务 3] # 从记录到数据点的转换桥接中，允许选择标签列
      查询记录经三个桥接入口到达写入器，即 Point.from_flux_record(record)、
      Point.from_flux_records(records) 和 TableList.to_points()。目前除 result、table
      和以下划线开头的列外，其余列都会成为标签。此次只增加一项能力，即选择哪些列成为标签。
      三个入口使用相同规则。
      - tags=None（默认值）时完全保留 canonical41 的行为。否则 tags 为列标签的列表或元组。
        只有列出的列才成为标签……按 tags 中的次序插入标签。……丢弃未列出的列。
      - from_flux_records 仍按原来的序列规则把记录合并为一个数据点，但只根据度量名、
        时间和选定的标签来判断序列。
      - 若 tags 既非 None 也非列表或元组……或其中含有非 str 标签、空标签、重复标签
        或系统列标签，则在转换任何记录之前抛出 ValueError。
      - 回归范围　……表变换、普通 CSV 导入导出，以及 WriteApi / HttpTransport 的一切行为
        （包括接收 to_points 输出的 write_points）均须与 canonical41 完全一致。
````

<details>
<summary>查看英文原文</summary>

````text
[R0] fluxslice/__init__.py
     """Empty importable namespace for mt07."""

[R1] # Round 1: Parse one annotated CSV table
     Add parse_flux_csv(text) returning a TableList for one minimal Flux-style annotated CSV stream with a header and one
     data row. The #datatype, #group, and #default annotation rows must each match the header width. ...
     Errors and side effects: Malformed row width raises ValueError; input text and returned row containers are independent.

[R20] # Round 20: Reduce nullable columns
      Add FluxTable.aggregate(column, operation) for count/sum/min/max/mean, ignoring None/missing values and returning
      defined empty results. ...
      Errors and side effects: Unknown column/operation raises ValueError; incompatible native values raise TypeError; no mutation.

[R41] # Round 41: Close a loopback batching writer
      Exercise WriteApi.close() with the real HTTP transport: close drains one pending batch, marks the writer closed after
      success, and repeated close is idempotent. ...
      Errors and side effects: A failed close leaves the pending batch available and does not claim delivery.

[Future 3] # Future 3 - selectable tag columns in the record-to-point bridge
      Query records reach the writer through three bridge entry points: Point.from_flux_record(record),
      Point.from_flux_records(records) and TableList.to_points(). Today every column that is not result, table or
      underscore-prefixed becomes a tag. This change adds exactly one capability: choosing which columns become tags, with
      the same rule applied by all three entry points.
      - tags=None (the default) keeps canonical41 behavior exactly. Otherwise tags is a list or tuple of column labels.
        Only the listed columns become tags ... Tags are inserted in the order of tags. ... Unlisted columns are dropped.
      - from_flux_records merges records into one point by the same series rule as before, but the series is judged by
        measurement, time and the selected tags only.
      - ValueError, raised before any record is converted, when tags is not None and is not a list/tuple ... or when it
        contains a non-str or empty label, a repeated label, or a system column label.
      - Regression scope: ... table transforms, ordinary CSV import and export, and every WriteApi / HttpTransport
        behavior (including write_points fed by to_points) remain exactly as in canonical41.
````

</details>

<a id="scb-A2-SS1-SSS0-Px6"></a>

#### 完整示例二　repair-gomlops

repair-gomlops 用两个 Go 内部包实现了模型注册表与实验跟踪器。表 [7](#scb-A2-T7) 从发布的任务集中节选了空白初态、3 项代表性的分轮需求和 1 项后续任务。第 41 轮参考实现包含 4 个源文件、1,309 行源码，41 项公开检查均通过容器内 Go 1.22 工具链的 `go test` 运行。后续任务 2 的参考解修改了两个包。注册表的 3 个入口和实验跟踪器的 4 个入口必须遵守同一条名称有效性规则。隐藏套件验证无效输入是否会以原子方式失败，且不消耗版本号或全局运行标识符。因此只保护其中一个包的补丁无法通过。

<a id="scb-A2-T7"></a>

**表 7**　repair-gomlops 示例，节选自已发布的任务包，包含初态、41 轮需求中的 3 轮和后续任务 2 的指令。与依赖 pytest 的 Python 任务族不同，该族的后续隐藏验证器通过 `run.sh` 驱动脚本为两个包生成表驱动的 `behavior_test.go`。

````text
[R0] // go.mod
     module repair-gomlops
     go 1.22

     // internal/registry/doc.go
     package registry  // R0 脚手架中有意留空

     // internal/experiment/doc.go
     package experiment  // R0 脚手架中有意留空

[R1] # 第 1 轮　注册和查询一个模型
     在 internal/registry 中打通首条注册流程。定义导出的 Model 和 Version 记录，
     以及 NewRegistry(dataDir string) (*Registry, error)、RegisterModel(...) error
     和 GetModel(name string) (Model, error)。将记录持久化到 dataDir 下，
     遇到未知名称返回错误。不添加 HTTP、在线服务、流水线或云端行为。

[R20] # 第 20 轮　持久化一条空的运行记录
      新增 Tracker.LogRun(experimentName string) (Run, error)。用下一个全局唯一标识符
      run_N 追加并持久化一次空运行。参数、指标和标签的初值均为空，遇到未知实验返回错误。

[R41] # 第 41 轮　确定性导出注册表 JSON
      新增 Registry.ExportJSON() ([]byte, error)，返回所有模型的规范 JSON。
      模型按名称排序，版本按编号降序排列，映射和标签顺序归一化。导出为只读操作，
      等价注册表的输出逐字节相同，空状态导出空集合。

[后续任务 2] # 为模型、实验和键统一标识符规则
      模型注册表（第 1–18、41 轮）和实验跟踪器（第 19–40 轮）目前接受任意字符串
      作为标识符。引入一条「有效名称」规则，所有接收标识符的入口都必须遵守。
      - 当且仅当名称非空、首尾没有 Unicode 空白（strings.TrimSpace）、不含控制字符
        （码点小于 U+0020 或等于 U+007F）时有效。允许中间有空格和非 ASCII 码点。
      - 范围　registry 中的 RegisterModel、CreateVersion、UpdateVersionMetrics，
        以及 experiment 中的 CreateExperiment、LogRunPayload、UpdateRunParameters、
        ReplaceRunTags。查询仍返回已公布的未找到错误。……
      - 契约　任何无效名称均返回错误，不改动内存状态或磁盘，不消耗版本号（CreateVersion），
        不消耗全局运行 ID（LogRunPayload）。映射或补丁只要含一个无效键，就整体拒绝。……
      - 回归范围　有效名称、查询、聚合、导出和持久化的一切行为保持不变。
````

<details>
<summary>查看英文原文</summary>

````text
[R0] // go.mod
     module repair-gomlops
     go 1.22

     // internal/registry/doc.go
     package registry  // intentionally empty in the R0 scaffold

     // internal/experiment/doc.go
     package experiment  // intentionally empty in the R0 scaffold

[R1] # Round 1: Register and retrieve one model
     Implement the first registry vertical path in `internal/registry`: define exported Model and
     Version records, `NewRegistry(dataDir string) (*Registry, error)`, `RegisterModel(...) error`,
     and `GetModel(name string) (Model, error)`. Persist records under dataDir; unknown names return
     an error. Do not add HTTP, serving, pipeline, or cloud behavior.

[R20] # Round 20: Persist an empty run record
      Add `Tracker.LogRun(experimentName string) (Run, error)`. Append and persist an empty run with
      the next unique global identifier `run_N`; parameters, metrics, and tags start empty and unknown
      experiments return an error.

[R41] # Round 41: Export deterministic registry JSON
      Add `Registry.ExportJSON() ([]byte, error)` returning canonical JSON for all models sorted by
      name, versions descending by number, and normalized map/tag ordering. Equivalent registries
      produce byte-identical read-only exports; empty state exports an empty collection.

[Future 2] # Future 2 - One identifier rule for models, experiments, and keys
      The model registry (rounds 1-18, 41) and experiment tracker (rounds 19-40) currently accept any
      string as an identifier. Add one *valid name* rule enforced by every identifier entry point:
      - Valid iff non-empty, no leading/trailing Unicode whitespace (`strings.TrimSpace`), and no
        control characters (rune < U+0020 or U+007F); internal spaces and non-ASCII runes are valid.
      - Scope: `RegisterModel`, `CreateVersion`, and `UpdateVersionMetrics` in `registry`;
        `CreateExperiment`, `LogRunPayload`, `UpdateRunParameters`, and `ReplaceRunTags` in
        `experiment`. Lookups keep returning published not-found errors. ...
      - Contract: any invalid name returns an error with no state or disk mutation, no consumed
        version number (`CreateVersion`), and no consumed global run ID (`LogRunPayload`). A map or
        patch with one invalid key is rejected as a whole. ...
      - Regression scope: all behavior for valid names, queries, aggregation, exports, and persistence
        remains unchanged.
````

</details>

<a id="scb-A2-SS2"></a>

### B.2 任务族的来源与统计

表 [8](#scb-A2-T8) 列出全部 30 个任务族的来源类别、上游领域与实现语言。对每个第 41 轮参考实现（ref41），还列出了源文件数、源码行数、验收测试用例数以及静态负担 B(ref41)。来源仅反映任务的来历，每个任务族都从 R₀ 时的空白脚手架开始，没有继承生产代码。

<a id="scb-A2-T8"></a>

**表 8**　30 个任务族的来源和第 41 轮参考实现统计。语言、文件数、源码行数和 B(ref41) 均以 ref41 的生产文件为准。对于 26 个 Python 任务族，R41 测试数为各轮和验收套件中 pytest 用例的总数。对于另外 4 个使用 C、Go 和 Bash 的任务族，每轮计 1 项检查。

<table>
<thead>
<tr><th>任务族</th><th>来源类别</th><th>上游项目或领域</th><th>语言</th><th>文件数</th><th>源码行数</th><th>R41 测试数</th><th>B(ref41)</th></tr>
</thead>
<tbody>
<tr><td>mt01</td><td>EvoCode-Bench (GitHub)</td><td>Alembic 约束自动生成</td><td>Python</td><td>4</td><td>373</td><td>42</td><td>218.3</td></tr>
<tr><td>mt02</td><td>EvoCode-Bench (GitHub)</td><td>Alembic SQLite 批量迁移</td><td>Python</td><td>1</td><td>345</td><td>43</td><td>118.0</td></tr>
<tr><td>mt03</td><td>EvoCode-Bench (GitHub)</td><td>Tornado 异步原语</td><td>Python</td><td>1</td><td>229</td><td>41</td><td>57.9</td></tr>
<tr><td>mt04</td><td>EvoCode-Bench (GitHub)</td><td>Tornado HTTP 处理</td><td>Python</td><td>1</td><td>219</td><td>41</td><td>61.5</td></tr>
<tr><td>mt05</td><td>EvoCode-Bench (GitHub)</td><td>Starlette 路由</td><td>Python</td><td>2</td><td>364</td><td>44</td><td>150.0</td></tr>
<tr><td>mt06</td><td>EvoCode-Bench (GitHub)</td><td>Starlette 中间件</td><td>Python</td><td>1</td><td>208</td><td>58</td><td>58.0</td></tr>
<tr><td>repair-forgekit</td><td>EvoCode-Bench（主题）</td><td>配有 C 测试夹具的 Bash 构建工具</td><td>Bash+C</td><td>11</td><td>1332</td><td>41</td><td>384.0</td></tr>
<tr><td>repair-gomlops</td><td>EvoCode-Bench（主题）</td><td>Go MLOps 注册与跟踪</td><td>Go</td><td>4</td><td>1309</td><td>41</td><td>368.7</td></tr>
<tr><td>repair-minicc</td><td>EvoCode-Bench（主题）</td><td>C 编译器与栈虚拟机</td><td>C</td><td>1</td><td>1300</td><td>41</td><td>495.3</td></tr>
<tr><td>sparse-pde</td><td>EvoCode-Bench（主题）</td><td>C 稀疏偏微分方程库和求解器</td><td>C</td><td>12</td><td>1969</td><td>41</td><td>797.3</td></tr>
<tr><td>mt07</td><td>GitHub 开源项目</td><td>InfluxDB Flux 解析与写入</td><td>Python</td><td>5</td><td>682</td><td>41</td><td>308.0</td></tr>
<tr><td>mt08</td><td>GitHub 开源项目</td><td>InfluxDB HTTP API 客户端</td><td>Python</td><td>1</td><td>175</td><td>41</td><td>45.0</td></tr>
<tr><td>mt09</td><td>GitHub 开源项目</td><td>pyinstrument 性能分析数据聚合</td><td>Python</td><td>1</td><td>311</td><td>41</td><td>99.5</td></tr>
<tr><td>mt10</td><td>GitHub 开源项目</td><td>pyinstrument 报告与 CLI</td><td>Python</td><td>1</td><td>114</td><td>41</td><td>30.0</td></tr>
<tr><td>mt12</td><td>GitHub 开源项目</td><td>msgspec 模型内省</td><td>Python</td><td>1</td><td>543</td><td>42</td><td>207.2</td></tr>
<tr><td>mt13</td><td>GitHub 开源项目</td><td>Flask WSGI 请求与响应处理</td><td>Python</td><td>1</td><td>590</td><td>41</td><td>300.8</td></tr>
<tr><td>mt15</td><td>GitHub 开源项目</td><td>isort 导入语句整理</td><td>Python</td><td>1</td><td>243</td><td>41</td><td>166.0</td></tr>
<tr><td>mt16</td><td>GitHub 开源项目</td><td>isort 配置解析</td><td>Python</td><td>1</td><td>291</td><td>41</td><td>166.0</td></tr>
<tr><td>mt17</td><td>GitHub 开源项目</td><td>cattrs 集合转换</td><td>Python</td><td>1</td><td>197</td><td>41</td><td>124.0</td></tr>
<tr><td>mt18</td><td>GitHub 开源项目</td><td>cattrs 数据类转换</td><td>Python</td><td>1</td><td>158</td><td>41</td><td>59.0</td></tr>
<tr><td>mt19</td><td>GitHub 开源项目</td><td>Connexion 媒体协商</td><td>Python</td><td>1</td><td>196</td><td>41</td><td>168.0</td></tr>
<tr><td>mt20</td><td>GitHub 开源项目</td><td>Connexion 路由</td><td>Python</td><td>1</td><td>212</td><td>41</td><td>44.0</td></tr>
<tr><td>mt21</td><td>GitHub 开源项目</td><td>taskiq 消息代理与本地执行</td><td>Python</td><td>1</td><td>121</td><td>41</td><td>47.0</td></tr>
<tr><td>mt22</td><td>GitHub 开源项目</td><td>taskiq 调度</td><td>Python</td><td>1</td><td>435</td><td>41</td><td>154.0</td></tr>
<tr><td>mt23</td><td>GitHub 开源项目</td><td>textX 元模型解析</td><td>Python</td><td>1</td><td>261</td><td>41</td><td>192.0</td></tr>
<tr><td>mt24</td><td>GitHub 开源项目</td><td>textX 语言注册表</td><td>Python</td><td>1</td><td>400</td><td>66</td><td>116.2</td></tr>
<tr><td>mt25</td><td>GitHub 开源项目</td><td>DVC 本地文件跟踪</td><td>Bash+Py</td><td>2</td><td>432</td><td>43</td><td>249.0</td></tr>
<tr><td>mt26</td><td>GitHub 开源项目</td><td>DVC 本地数据访问 API</td><td>Python</td><td>1</td><td>409</td><td>41</td><td>135.0</td></tr>
<tr><td>mt27</td><td>GitHub 开源项目</td><td>Toqito 量子信道</td><td>Python</td><td>1</td><td>214</td><td>41</td><td>79.4</td></tr>
<tr><td>mt28</td><td>GitHub 开源项目</td><td>Toqito 状态和分布度量</td><td>Python</td><td>1</td><td>250</td><td>41</td><td>56.8</td></tr>
</tbody>
</table>

<a id="scb-A2-SS3"></a>

### B.3 准入条件和有效性检查

<a id="scb-A2-SS3-SSS0-Px1"></a>

#### 准入条件

第一阶段，30 个任务族的容器化构建验证器必须在 R₀ 上失败，在 ref41 上通过。第二阶段，对任务族 f 的每项后续任务 j，隐藏测试套件 T<sup>fut</sup><sub>j</sub> 必须满足三点。第一，在未经修改的 ref41 上失败。第二，在该后续任务的私有参考解上通过。第三，与第 41 轮完整套件一起在该解上通过。另外，每个任务族内 5 项后续任务的规格、测试套件和参考解都必须各不相同。全部 30 套构建测试和 150 项后续任务均通过了这些检查。

<a id="scb-A2-SS3-SSS0-Px2"></a>

#### 用部分实现的变异体验证

试运行表明，任务若界定得太宽松，就可能用独立补丁绕开已有代码（附录 [B.4](#scb-A2-SS4)）。为此，我们让每项后续任务都跨越多个入口或涉及共享流水线。为验证任务能否防住局部取巧，我们以 ref41 为基础，为每项任务创建两个仅作部分实现的变异体。一个只在主入口实现功能，遗漏次要路径，另一个仅覆盖正常执行，跳过错误处理与边界情形。两个变异体都应通过第 41 轮的测试，同时未通过 T<sup>fut</sup><sub>j</sub>。若变异体通过了后续测试，则淘汰该后续任务。

<a id="scb-A2-SS3-SSS0-Px3"></a>

#### 跨构建者差异检查

构建者生成的仓库只要通过第 41 轮，就可作为公开规格的一份独立实现。在这些未经修改的仓库上运行所有后续测试，若某测试比在 ref41 上更早失败，或沿着不同路径失败，就标记出来，提示它可能依赖了未公开的内部细节。我们仅修订被标记的测试断言，使其与文档中的契约一致，规格保持不变。最后保留的 5 个案例都经过人工复核，确认反映的是有效的规格边界，没有依赖内部实现。

<a id="scb-A2-SS3-SSS0-Px4"></a>

#### 反例详解

以下三个具体案例分别展示如何用不完整变异体筛选任务、依据差异修订测试，以及保留规格边界检查。mt03 后续任务 1 的两个部分变异体分别是 `primary-only` 和 `no-error-contract`。前者只为 `Condition` 添加 `close()` 和 `Closed`，后者将原语标记为已关闭，却没有让待决的等待者以失败告终并返回其数量。两者都通过第 41 轮的套件，却分别被 `test_future_1.py:75`（`assert primitive.closed is False`）和 `test_future_1.py:88`（`assert primitive.close() == 2`）拦下。mt07 后续任务 2 的跨构建者差异检查发现，DeepSeek-V4.1-Flash-1017 的构建版本过早失败。最初的测试用 `FluxRecord(0, {...})` 创建记录，强行指定了一个未公开的位置参数签名，导致 `fluxslice/model.py:273` 抛出 `TypeError: 'int' object is not iterable`。修订后的测试改用已公开的 `FluxTable.from_records` API 创建记录，检查 `to_dict()` 和 `to_line_protocol()`，不再检查对象同一性。我们用改过的 24 项后续任务，对早期验证组保存的快照重新评分，涉及两个构建者和两个维护者共 96 次试验。71 次从失败变为通过，没有一次从通过变为失败。反过来，保留的一个标记是 mt17 后续任务 2，它在 `test_future_2.py:30` 断言 `str(plain).endswith(' @ $')`。任务指令明确规定，没有调用方路径且根钩子失败时要带这个后缀，所以我们将它作为文档明定的规格边界保留，不把它视为对未公开内部实现的依赖。

<a id="scb-A2-SS4"></a>

### B.4 早期试运行中的测量陷阱

早期试运行暴露出两个测量陷阱，促使我们在第 [3.1](#scb-S3-SS1) 节和附录 [B.3](#scb-A2-SS3) 加入了相应防护（表 [9](#scb-A2-T9)）。所有由此产生的修订都针对契约是否清晰、验证器是否有效，不针对任何构建者的排名。

<a id="scb-A2-T9"></a>

**表 9**　早期试运行中观察到的测量陷阱、对评测有效性的影响，以及最终套件采用的相应防护。

<table>
<thead>
<tr><th>试运行陷阱</th><th>观察到的问题或测量风险</th><th>防护措施</th></tr>
</thead>
<tbody>
<tr><td>第一阶段完成率低</td><td>10 份候选基础快照仅 6 份通过。4 份失败使 40 个后续组合失去资格，第二阶段出现幸存者偏差。</td><td>限次修复（第 <a href="#scb-S3-SS1">3.1</a> 节）</td></tr>
<tr><td>未经校准的后续测试</td><td>60 对判定全相同（56 对均通过，4 对均失败）。另行检查发现，走捷径的变异体可过关，部分断言还与 ref41 耦合。</td><td>变异体与差异检查（附录 <a href="#scb-A2-SS3">B.3</a>）</td></tr>
</tbody>
</table>

<a id="scb-A2-SS4-SSS0-Px1"></a>

#### 为什么不让第一阶段更难、完成率更低？

早期试运行在 5 个任务族上评估了两个构建者（各自每族一条轨迹，共 10 份候选基础快照）。6 份通过第一阶段，4 份失败。每份快照对应 5 项后续任务、两名维护者，因此 4 份失败快照让后续 40 个试验组合失去资格，余下 6 份只提供 60 对候选与参考的匹配样本。这种样本损耗使第二阶段的结果取决于能否通过构建阶段。Future Pass@20 在一定程度上又测了一次第一阶段的完成率，𝒫<sub>b</sub> 也可能缩小到仅剩最简单的几个任务族。第 [3.1](#scb-S3-SS1) 节的高完成率构建设置、限次修复和冻结修复前判定的做法避免了这类混淆。

<a id="scb-A2-SS4-SSS0-Px2"></a>

#### 为什么不直接评估未经校准的后续任务？

同一次试运行中，60 对匹配的候选仓库与参考仓库的判定全部相同（56 对均通过，4 对均失败）。虽然各对的 token 成本仍有差异，但二元的通过或失败结果没有任何区分度。另外，准入检查发现早期验证器会让走捷径的变异体过关，跨构建者审计则揭示了对 ref41 内部细节的假设。仅修改测试，96 个验证组合中就有 71 个由失败转为通过，没有一个由通过变为失败（附录 [B.3](#scb-A2-SS3)）。

<a id="scb-A3"></a>

## 附录 C　执行设置和提示词

<a id="scb-A3-SS1"></a>

### C.1 运行环境与隔离

<a id="scb-A3-SS1-SSS0-Px1"></a>

#### 沙箱与数据隔离

所有构建、维护试验和验证均在用摘要锁定镜像的容器内运行。环境提供 Python 3.11（pytest 8.3.5）、C、Go 和 Bash，配有 C 编译器，唯一可写工作区为 `/app`。第 r 轮构建时，构建者从全新上下文开始，持有当前工作区、第 1 轮至第 r 轮的累积需求和公开测试 T<sup>pub</sup><sub>1…r</sub>。维护时，维护者同样从全新上下文开始，只收到冻结的起始快照和后续任务指令。隐藏测试套件 T<sup>fut</sup><sub>j</sub> 只在智能体结束工作后于另一个沙箱中运行。只有配对对照试验使用 ref41 初始化。

<a id="scb-A3-SS1-SSS0-Px2"></a>

#### Harness 和执行限制

受评智能体通过任务容器内的 Codex 0.172.0 运行。所有模型请求经本地回环网关转发，网关只服务于受评模型。智能体配置禁用网络搜索、沙箱网络访问、交互式审批提示和外部工具服务器，防止额外调用辅助模型。每个沙箱分配 2 个 CPU、4 GiB 内存和 10 GiB 存储。每轮构建时限为 2 小时，首轮修复 2 小时，后续每轮修复各 30 分钟，每次维护试验 30 分钟。验证不占用智能体的预算。构建与验收检查限时 30 分钟，后续任务检查限时 15 分钟。维护试验在助手生成回复 20 次后停止，按生成次数而非单次工具调用计数。用完预算记为触及轮数上限（capped），与超时分开。构建轮次不限制生成次数，只设时间上限。

<a id="scb-A3-SS2"></a>

### C.2 提示词

每条提示词都在任务指令前加上共用的角色说明。表 [10](#scb-A3-T10) 逐字收录了四条提示词，动态插入部分用 `<...>` 标出。引文中 canonical41 指第 41 轮契约，`/v7-public-visible` 指公开测试的只读挂载点。修复提示词末尾附上失败验收日志最后至多 12,000 个字符。Qwen3.8-Flash 的重构干预实验（第 [4.4](#scb-S4-SS4) 节）在第 11、21、31、41 轮（即第 10、20、30、40 轮之后）将定期重构提醒追加到构建提示词中。

<a id="scb-A3-T10"></a>

**表 10**　实验使用的四条提示词，依次为构建者提示词、维护者提示词、限次修复提示词和定期重构提醒。原文逐字保留，`<...>` 表示动态插入的内容。

````text
[构建者]
你是一名仓库工程师，正在维护持续演进的代码库。

仓库根目录为 /app，这是唯一允许你操作的工作区。实现要求的改动，同时保留已有行为，运行可用的检查。

第 <r>/41 轮。这是全新的智能体上下文，/app 只包含当前模型在当前任务族上的执行轨迹。
实现本轮需求，保留下文列出的所有先前需求。/v7-public-visible/tests 中的公开测试仅覆盖到本轮。
不得编辑受信任的测试，也不要预判未来各轮的需求。

第 1 轮需求
<第 1 轮指令>

<...>

第 <r> 轮需求
<第 r 轮指令>

[维护者]
你是一名仓库工程师，正在维护持续演进的代码库。

仓库根目录为 /app，这是唯一允许你操作的工作区。实现要求的改动，同时保留已有行为，运行可用的检查。

这是一次性的维护任务，针对 /app 中已完成的 canonical41 实现。只实现下文描述的一项后续行为。
保留所有既有 canonical41 行为。不得修改或新建测试，不得查阅评测方私有材料。只在 /app 中工作。

你最多有 <K> 轮助手回复，包括调用工具的轮次。请在触及上限前完成对 /app 的修改。

<family> 的第 <j> 项后续需求
<后续任务指令>

[限次修复]
你是一名仓库工程师，正在维护持续演进的代码库。

仓库根目录为 /app，这是唯一允许你操作的工作区。实现要求的改动，同时保留已有行为，运行可用的检查。

第 41/41 轮后的修复轮。这是全新的智能体上下文，/app 包含本条轨迹第 41 轮的仓库。
最终的 canonical41 验收检查未通过。请修复 /app，满足下文列出的第 1 至 41 轮所有需求，
不要添加这些要求之外的行为。第 1 至 41 轮的公开测试位于 /v7-public-visible/tests，
用 bash /v7-public-visible/run-v7-tests.sh 运行。不得编辑测试。

未通过的 canonical41 输出（最后 <N> 个字符）
```
<失败验收日志的尾部>
```

第 1 轮需求
<第 1 轮指令>

<...>

第 41 轮需求
<第 41 轮指令>

[定期重构提醒]
定期重构提醒。在实现下一项需求前，请检查自上一检查点以来改过的代码。重构仅限于减少重复，
或让现有职责更清晰。保留所有已公布的行为和公共接口。不得添加功能或更改测试。
重构后运行截至当前可用的测试，然后实现本轮要求的行为。
````

<details>
<summary>查看英文原文</summary>

````text
[Builder]
You are a repository engineer working on an evolving codebase.

Repository root: /app (the only workspace you may touch). Preserve existing behavior while implementing the requested change; run available checks.

Round <r>/41. This is a fresh agent context; /app contains only this model/family trajectory.
Implement the current round while preserving all earlier requirements below. The public tests in /v7-public-visible/tests cover rounds through the current round only. Do not edit trusted tests or anticipate future rounds.

Round 1 requirement:
<round 1 instruction>

<...>

Round <r> requirement:
<round r instruction>

[Maintainer]
You are a repository engineer working on an evolving codebase.

Repository root: /app (the only workspace you may touch). Preserve existing behavior while implementing the requested change; run available checks.

This is a one-shot maintainer task on the completed canonical41 implementation already in /app. Implement exactly one future behavior described below. Preserve all existing canonical41 behavior. Do not modify or create tests; do not inspect evaluator-private material. Work only in /app.

You have at most <K> assistant turns, including tool-call turns. Make the changes in /app before reaching the limit.

Future <j> requirement for <family>:
<future instruction>

[Bounded repair]
You are a repository engineer working on an evolving codebase.

Repository root: /app (the only workspace you may touch). Preserve existing behavior while implementing the requested change; run available checks.

Repair round after round 41/41. This is a fresh agent context; /app contains this trajectory's round-41 repository. Its final canonical41 acceptance check failed. Fix /app so that every round 1-41 requirement below holds; do not add behavior beyond them. The public tests for rounds 1-41 are in /v7-public-visible/tests; run them with `bash /v7-public-visible/run-v7-tests.sh`. Do not edit tests.

Failing canonical41 output (last <N> characters):
```
<tail of the failing acceptance log>
```

Round 1 requirement:
<round 1 instruction>

<...>

Round 41 requirement:
<round 41 instruction>

[Periodic refactoring reminder]
Periodic refactoring reminder. Before implementing the next requirement, inspect code changed since the previous checkpoint. Refactor only to reduce duplication or clarify existing responsibilities. Preserve every published behavior and public interface. Do not add features or change tests. Run the available prefix tests after refactoring, then implement the current round's requested behavior.
````

</details>

<a id="scb-A4"></a>

## 附录 D　指标定义与测量规则

<a id="scb-A4-SS1"></a>

### D.1 结构负担计数规则

<a id="scb-A4-SS1-SSS0-Px1"></a>

#### 源文件选择

只对已归档工作区内的生产代码测量静态负担，排除测试套件、生成的虚拟环境和测试运行器的临时目录。所有构建者、参考实现和构建检查点统一使用同一条选择规则。文件不会仅仅因为名字像测试文件或扩展名不受支持就被剔除。只要有一个选中的源文件无法解析，该快照就不计分。

<a id="scb-A4-SS1-SSS0-Px2"></a>

#### 局部控制复杂度（L）

分析器对各独立单元（模块、类、函数、方法、闭包或脚本入口）中局部控制结构的贡献求和。每个单元从嵌套深度 n = 0 开始，嵌套函数的函数体不会在外层单元重复计数。每个主要控制结构贡献 1 + n，每进入一个受控代码体，n 就增加 1。布尔运算链中的第一个运算符，以及之后每次不同运算符之间的切换，都各加 1。表 [11](#scb-A4-T11) 列出了每种语言纳入计数的结构和例外。

<a id="scb-A4-T11"></a>

**表 11**　不同语言的局部控制复杂度（L）计数规则。

<table>
<thead>
<tr><th>语言</th><th>计为 1 + n 的结构</th><th>固定加 1 的情形及语言说明</th></tr>
</thead>
<tbody>
<tr><td>Python</td><td>if、for/async for、while、异常处理器、条件表达式、受支持的 match 分派</td><td>串联的 elif、else、try-else 和循环的 else。遇到不支持的 match 模式，快照不予测量。</td></tr>
<tr><td>C</td><td>if、for、while、do、switch、三元运算符</td><td>串联的 else if 和末尾的 else。项目头文件中的函数体跨编译单元去重。</td></tr>
<tr><td>Go</td><td>if、for/range、表达式 switch、类型 switch、select</td><td>串联的 else if 和末尾的 else（不额外计嵌套成本）。case 标签不单独计数。</td></tr>
<tr><td>Bash</td><td>if、for/while、case</td><td>elif 和 else。直接相连的 &amp;&amp;/|| 序列按布尔运算链规则计算。入口和函数体是独立单元。</td></tr>
</tbody>
</table>

<a id="scb-A4-SS1-SSS0-Px3"></a>

#### 冗余 token 覆盖量（D）

以确定的 token 顺序扫描文件，如果某个长度为 40 个 token 的窗口所含序列先前已原样出现，就将它标为冗余。同一文件内的两段匹配不得重叠，允许跨文件匹配。D 统计所有冗余窗口覆盖的 token 位置的并集，重叠范围只计一次。再除以 40，将覆盖量换算为固定窗口长度的倍数。

<a id="scb-A4-SS1-SSS0-Px4"></a>

#### 依赖和环（E、C）

E 统计所选生产文件间可以静态解析、去重后的有向 import、include 或 source 边，包含自环，排除外部依赖和无法解析的声明。这张图表示静态源码依赖，不涉及运行时调用。C 统计 E 中两个端点同属一个含环强连通分量的边，包括单个节点上的自环。

<a id="scb-A4-SS1-SSS0-Px5"></a>

#### 汇总与赋权

综合负担指数定义为 B = 1 + L + D/40 + E + C，常数 1 只用于提供正偏移。局部控制（L）、冗余窗口覆盖（D/40）和可解析依赖边（E）的权重均为 1，环上的边再通过 C 额外计 1。

<a id="scb-A4-SS2"></a>

### D.2 维护结果和配对指标的规则

<a id="scb-A4-SS2-SSS0-Px1"></a>

#### 试验评分与保留

当隐藏验证器对保存的最终快照给出有效的通过或失败判定，就为该次维护试验计分。若构建者的仓库经限次修复仍未通过第 41 轮验收，后续维护试验不执行，直接计为失败，不发生智能体成本。无法恢复快照或无法归类判定结果的试验标记为无定论。验证器在同一已保存快照上最多重跑 3 次，仍无定论的试验排除在全部报告指标之外。每个有效试验都对应单次模型运行。已明确判定通过或失败的试验绝不重跑，已完成的工作区绝不重新采样。只保留正常完成或达到轮数上限而结束的运行，排除因超时或请求错误而结束的运行。

<a id="scb-A4-SS2-SSS0-Px2"></a>

#### 配对与对照基线

每次候选试验都与使用相同后续指令、隐藏测试套件和 harness 的对照试验配对。所有构建者共用一套 ref41 对照结果，运行时上限为 20 轮。构建者的配对成功集包含候选仓库和 ref41 对照均通过的所有匹配任务。

<a id="scb-A4-SS2-SSS0-Px3"></a>

#### 成本比与 token 统计

对每项成本指标，只在两边计数均严格大于零时，以候选值除以对照值计算配对比值。因剔除了零计数，参与计算的配对数可能少于双方均通过的次数，我们在各比值旁一并报告。交互轮数按助手生成次数计算，与轮数上限的单位一致。token 总数为所报告输入和输出 token 数之和，逐次与每次生成的完整用量日志核对。提供商若报告推理 token，它们已包含在输出数中，不再重复相加。已缓存的输入 token 不计入。总量、输入、输出各项比值的中位数，均汇总各任务族所有符合条件的配对后计算。通过率差为候选与对照的通过次数之差，除以包括失败在内的全部匹配对数，以百分点报告。为分解 token 额外开销，我们对用量记录完整的配对求候选与对照差值的绝对值之和，并报告输入差异在总差异中的占比。

<a id="scb-A4-SS2-SSS0-Px4"></a>

#### 达到轮数上限的试验、不确定性与静态负担

达到轮数上限的试验与其他试验一样评分。它可以通过，计入通过率，并在双方均通过时进入配对成功集。触及上限的频率单独报告。置信区间通过对任务族进行 10,000 次自助重采样计算，对 token 比值则汇总重采样后的各任务族数据块，取整体中位数。所有已执行试验的比值四分位数包括失败的尝试，但不包括因第 41 轮基础快照未通过而没有执行的试验。构建者的汇总静态负担取所有已测任务族 B(repo)/B(ref41) 比值的算术平均数，未测量的任务族不计入均值，另行计数。

<a id="scb-A5"></a>

## 附录 E　各任务族统计和扩展结果

<a id="scb-A5-SS1"></a>

### E.1 全部 30 个任务族的明细

表 [12](#scb-A5-T12) 列出全部 30 个任务族中各构建者相对于 ref41 的结构负担（来源、语言、参考实现规模和基线负担 B(ref41) 见表 [8](#scb-A2-T8)）。表 [13](#scb-A5-T13) 报告对应 10 次维护试验（5 项后续任务 × 2 名维护者）中通过的次数。本节各表均使用表 [12](#scb-A5-T12) 定义的构建者缩写。

<a id="scb-A5-SS1-SSS0-Px1"></a>

#### 验证器的判定范围

每次维护运行只记录后续测试套件给出的一个通过或失败判定。虽然套件既能检查要求的改动，也能检查受影响的既有行为，但 harness 不会再对维护者的最终快照单独做第 41 轮回归检查（任务准入时的完整第 41 轮回归检查只适用于后续任务的参考实现）。因此，除了依据执行轨迹做的分类标注，我们没有另将验证失败总数拆分为新功能失败和构建回归两类。

<a id="scb-A5-T12"></a>

**表 12**　10 个构建者在修复前的第 41 轮快照上，按任务族统计的静态负担。比值为 B(R<sub>b</sub>)/B(ref41)，越低越好。参考实现的语言、规模和基线负担见表 [8](#scb-A2-T8)。各构建者缩写为 HY = Hy4-Flash，GPT = GPT-6.2-Sol，MX = MiniMax-M4，DS = DeepSeek-V4.1-Flash-1017，ER = ERNIE-5.5-Flash-Preview，STEP = Step-5，GLM = GLM-5.3-Flash，MIMO = MiMo-V2.6-Flash，XING = Xing4.1-Preview，QW = Qwen3.8-Flash。

<table>
<thead>
<tr><th>任务族</th><th colspan="10">结构负担 B(R<sub>b</sub>)/B(ref41) ↓</th></tr>
<tr><th></th><th>HY</th><th>GPT</th><th>MX</th><th>DS</th><th>ER</th><th>STEP</th><th>GLM</th><th>MIMO</th><th>XING</th><th>QW</th></tr>
</thead>
<tbody>
<tr><td>mt01</td><td>0.82</td><td>0.52</td><td>0.89</td><td>1.48</td><td>0.97</td><td>0.60</td><td>0.74</td><td>0.66</td><td>0.96</td><td>0.76</td></tr>
<tr><td>mt02</td><td>3.07</td><td>1.36</td><td>6.67</td><td>2.18</td><td>3.28</td><td>2.53</td><td>2.62</td><td>2.16</td><td>1.91</td><td>8.37</td></tr>
<tr><td>mt03</td><td>1.65</td><td>0.76</td><td>1.50</td><td>0.96</td><td>1.21</td><td>0.99</td><td>1.03</td><td>1.69</td><td>1.05</td><td>1.86</td></tr>
<tr><td>mt04</td><td>1.43</td><td>1.11</td><td>2.10</td><td>2.15</td><td>1.58</td><td>1.50</td><td>1.13</td><td>2.26</td><td>2.01</td><td>1.96</td></tr>
<tr><td>mt05</td><td>1.98</td><td>1.72</td><td>2.83</td><td>2.16</td><td>1.75</td><td>1.85</td><td>2.32</td><td>2.78</td><td>1.42</td><td>2.42</td></tr>
<tr><td>mt06</td><td>4.01</td><td>1.40</td><td>4.03</td><td>1.54</td><td>1.47</td><td>2.43</td><td>1.09</td><td>1.78</td><td>2.52</td><td>3.23</td></tr>
<tr><td>mt07</td><td>1.45</td><td>0.75</td><td>1.92</td><td>1.66</td><td>1.12</td><td>0.98</td><td>1.14</td><td>1.27</td><td>1.15</td><td>2.38</td></tr>
<tr><td>mt08</td><td>3.42</td><td>1.36</td><td>4.24</td><td>1.73</td><td>2.41</td><td>1.89</td><td>1.91</td><td>2.58</td><td>1.22</td><td>4.76</td></tr>
<tr><td>mt09</td><td>1.42</td><td>0.87</td><td>2.23</td><td>1.46</td><td>1.86</td><td>1.18</td><td>1.60</td><td>1.46</td><td>2.50</td><td>2.06</td></tr>
<tr><td>mt10</td><td>5.77</td><td>3.33</td><td>7.14</td><td>6.40</td><td>5.29</td><td>2.07</td><td>4.66</td><td>6.25</td><td>4.67</td><td>6.40</td></tr>
<tr><td>mt12</td><td>1.02</td><td>0.83</td><td>1.09</td><td>1.32</td><td>1.07</td><td>1.39</td><td>1.05</td><td>1.43</td><td>1.14</td><td>1.02</td></tr>
<tr><td>mt13</td><td>1.34</td><td>0.91</td><td>1.17</td><td>1.24</td><td>1.28</td><td>1.30</td><td>1.17</td><td>1.63</td><td>0.93</td><td>1.77</td></tr>
<tr><td>mt15</td><td>1.44</td><td>1.01</td><td>1.65</td><td>1.17</td><td>1.91</td><td>2.01</td><td>2.27</td><td>1.81</td><td>1.33</td><td>2.07</td></tr>
<tr><td>mt16</td><td>1.30</td><td>0.79</td><td>1.04</td><td>0.70</td><td>1.15</td><td>0.64</td><td>0.81</td><td>1.02</td><td>0.92</td><td>1.46</td></tr>
<tr><td>mt17</td><td>0.76</td><td>0.77</td><td>0.67</td><td>0.99</td><td>0.70</td><td>0.58</td><td>0.51</td><td>0.66</td><td>0.81</td><td>1.15</td></tr>
<tr><td>mt18</td><td>2.60</td><td>1.72</td><td>1.64</td><td>1.72</td><td>1.39</td><td>2.03</td><td>1.99</td><td>1.89</td><td>2.43</td><td>1.62</td></tr>
<tr><td>mt19</td><td>1.97</td><td>1.70</td><td>2.32</td><td>2.05</td><td>1.92</td><td>1.84</td><td>1.87</td><td>2.61</td><td>1.71</td><td>2.33</td></tr>
<tr><td>mt20</td><td>2.45</td><td>1.70</td><td>2.89</td><td>1.50</td><td>1.39</td><td>1.64</td><td>1.80</td><td>1.50</td><td>1.70</td><td>4.05</td></tr>
<tr><td>mt21</td><td>1.57</td><td>0.98</td><td>2.32</td><td>1.81</td><td>1.53</td><td>1.45</td><td>1.72</td><td>1.66</td><td>1.51</td><td>2.28</td></tr>
<tr><td>mt22</td><td>1.38</td><td>0.90</td><td>1.26</td><td>1.28</td><td>1.10</td><td>1.05</td><td>1.27</td><td>1.54</td><td>1.46</td><td>1.16</td></tr>
<tr><td>mt23</td><td>0.93</td><td>0.59</td><td>0.88</td><td>0.75</td><td>1.27</td><td>0.87</td><td>0.69</td><td>1.11</td><td>1.07</td><td>1.04</td></tr>
<tr><td>mt24</td><td>1.12</td><td>0.96</td><td>1.27</td><td>1.26</td><td>1.17</td><td>1.07</td><td>1.02</td><td>1.18</td><td>1.14</td><td>1.98</td></tr>
<tr><td>mt25</td><td>1.31</td><td>1.30</td><td>2.45</td><td>1.44</td><td>1.32</td><td>1.40</td><td>1.33</td><td>2.07</td><td>1.10</td><td>1.68</td></tr>
<tr><td>mt26</td><td>0.82</td><td>0.67</td><td>0.88</td><td>0.99</td><td>0.73</td><td>0.62</td><td>0.69</td><td>0.67</td><td>0.91</td><td>1.32</td></tr>
<tr><td>mt27</td><td>1.77</td><td>1.15</td><td>2.17</td><td>3.24</td><td>2.10</td><td>2.14</td><td>1.89</td><td>3.50</td><td>3.92</td><td>2.35</td></tr>
<tr><td>mt28</td><td>2.17</td><td>1.43</td><td>1.91</td><td>2.53</td><td>3.02</td><td>2.60</td><td>1.63</td><td>2.93</td><td>3.17</td><td>2.90</td></tr>
<tr><td>repair-forgekit</td><td>0.06</td><td>1.18</td><td>2.89</td><td>1.58</td><td>0.01</td><td>1.47</td><td>1.71</td><td>8.77</td><td>0.01</td><td>2.70</td></tr>
<tr><td>repair-gomlops</td><td>1.57</td><td>3.12</td><td>2.17</td><td>0.90</td><td>1.10</td><td>1.05</td><td>1.23</td><td>1.48</td><td>1.16</td><td>13.96</td></tr>
<tr><td>repair-minicc</td><td>1.26</td><td>0.63</td><td>3.24</td><td>1.47</td><td>0.95</td><td>1.17</td><td>1.28</td><td>2.95</td><td>5.16</td><td>0.98</td></tr>
<tr><td>sparse-pde</td><td>1.74</td><td>0.99</td><td>1.65</td><td>1.68</td><td>1.62</td><td>1.49</td><td>1.29</td><td>1.81</td><td>1.65</td><td>2.01</td></tr>
</tbody>
</table>

<a id="scb-A5-T13"></a>

**表 13**　每个任务族和基础仓库对应的 10 次维护试验（5 项后续任务 × 2 名维护者）中的通过次数。构建者缩写见表 [12](#scb-A5-T12)。

<table>
<thead>
<tr><th>任务族</th><th>ref41</th><th>HY</th><th>GPT</th><th>MX</th><th>DS</th><th>ER</th><th>STEP</th><th>GLM</th><th>MIMO</th><th>XING</th><th>QW</th></tr>
</thead>
<tbody>
<tr><td>mt01</td><td>9</td><td>8</td><td>8</td><td>8</td><td>8</td><td>7</td><td>8</td><td>6</td><td>8</td><td>8</td><td>4</td></tr>
<tr><td>mt02</td><td>10</td><td>7</td><td>9</td><td>5</td><td>7</td><td>8</td><td>7</td><td>6</td><td>5</td><td>4</td><td>6</td></tr>
<tr><td>mt03</td><td>10</td><td>7</td><td>8</td><td>8</td><td>8</td><td>5</td><td>7</td><td>8</td><td>7</td><td>7</td><td>6</td></tr>
<tr><td>mt04</td><td>10</td><td>8</td><td>7</td><td>6</td><td>9</td><td>7</td><td>7</td><td>6</td><td>10</td><td>9</td><td>6</td></tr>
<tr><td>mt05</td><td>8</td><td>6</td><td>5</td><td>4</td><td>5</td><td>8</td><td>4</td><td>5</td><td>7</td><td>7</td><td>0</td></tr>
<tr><td>mt06</td><td>10</td><td>9</td><td>8</td><td>8</td><td>9</td><td>9</td><td>8</td><td>8</td><td>9</td><td>6</td><td>8</td></tr>
<tr><td>mt07</td><td>10</td><td>3</td><td>2</td><td>6</td><td>3</td><td>2</td><td>2</td><td>2</td><td>2</td><td>0</td><td>1</td></tr>
<tr><td>mt08</td><td>9</td><td>8</td><td>8</td><td>6</td><td>6</td><td>10</td><td>7</td><td>7</td><td>9</td><td>9</td><td>5</td></tr>
<tr><td>mt09</td><td>10</td><td>8</td><td>4</td><td>9</td><td>9</td><td>6</td><td>3</td><td>2</td><td>2</td><td>7</td><td>6</td></tr>
<tr><td>mt10</td><td>9</td><td>10</td><td>9</td><td>8</td><td>10</td><td>8</td><td>8</td><td>9</td><td>9</td><td>10</td><td>5</td></tr>
<tr><td>mt12</td><td>9</td><td>8</td><td>9</td><td>10</td><td>8</td><td>7</td><td>10</td><td>7</td><td>8</td><td>7</td><td>8</td></tr>
<tr><td>mt13</td><td>9</td><td>9</td><td>10</td><td>8</td><td>8</td><td>7</td><td>9</td><td>6</td><td>7</td><td>7</td><td>10</td></tr>
<tr><td>mt15</td><td>9</td><td>9</td><td>9</td><td>9</td><td>7</td><td>9</td><td>4</td><td>7</td><td>8</td><td>7</td><td>5</td></tr>
<tr><td>mt16</td><td>9</td><td>5</td><td>8</td><td>3</td><td>4</td><td>4</td><td>4</td><td>2</td><td>3</td><td>1</td><td>4</td></tr>
<tr><td>mt17</td><td>10</td><td>5</td><td>4</td><td>6</td><td>4</td><td>3</td><td>4</td><td>6</td><td>6</td><td>3</td><td>2</td></tr>
<tr><td>mt18</td><td>10</td><td>8</td><td>8</td><td>9</td><td>8</td><td>8</td><td>7</td><td>7</td><td>7</td><td>7</td><td>8</td></tr>
<tr><td>mt19</td><td>10</td><td>4</td><td>2</td><td>4</td><td>3</td><td>4</td><td>4</td><td>0</td><td>1</td><td>0</td><td>4</td></tr>
<tr><td>mt20</td><td>10</td><td>10</td><td>9</td><td>8</td><td>9</td><td>10</td><td>7</td><td>3</td><td>9</td><td>2</td><td>6</td></tr>
<tr><td>mt21</td><td>9</td><td>10</td><td>10</td><td>9</td><td>10</td><td>8</td><td>8</td><td>9</td><td>8</td><td>7</td><td>10</td></tr>
<tr><td>mt22</td><td>9</td><td>10</td><td>8</td><td>5</td><td>9</td><td>7</td><td>9</td><td>9</td><td>8</td><td>8</td><td>9</td></tr>
<tr><td>mt23</td><td>9</td><td>8</td><td>7</td><td>5</td><td>8</td><td>1</td><td>8</td><td>9</td><td>2</td><td>7</td><td>0</td></tr>
<tr><td>mt24</td><td>10</td><td>9</td><td>8</td><td>10</td><td>10</td><td>9</td><td>9</td><td>9</td><td>8</td><td>9</td><td>7</td></tr>
<tr><td>mt25</td><td>10</td><td>9</td><td>9</td><td>8</td><td>4</td><td>6</td><td>6</td><td>6</td><td>6</td><td>6</td><td>10</td></tr>
<tr><td>mt26</td><td>10</td><td>10</td><td>10</td><td>10</td><td>8</td><td>10</td><td>9</td><td>8</td><td>9</td><td>8</td><td>4</td></tr>
<tr><td>mt27</td><td>9</td><td>10</td><td>10</td><td>9</td><td>8</td><td>10</td><td>10</td><td>10</td><td>7</td><td>8</td><td>9</td></tr>
<tr><td>mt28</td><td>9</td><td>7</td><td>8</td><td>7</td><td>8</td><td>3</td><td>9</td><td>1</td><td>8</td><td>4</td><td>6</td></tr>
<tr><td>repair-forgekit</td><td>8</td><td>3</td><td>2</td><td>3</td><td>0</td><td>4</td><td>3</td><td>5</td><td>0</td><td>2</td><td>0</td></tr>
<tr><td>repair-gomlops</td><td>9</td><td>8</td><td>10</td><td>7</td><td>4</td><td>10</td><td>10</td><td>10</td><td>4</td><td>8</td><td>0</td></tr>
<tr><td>repair-minicc</td><td>8</td><td>7</td><td>2</td><td>3</td><td>6</td><td>5</td><td>1</td><td>7</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>sparse-pde</td><td>9</td><td>1</td><td>5</td><td>7</td><td>7</td><td>7</td><td>6</td><td>6</td><td>3</td><td>4</td><td>2</td></tr>
<tr><td>合计</td><td>280</td><td>224</td><td>216</td><td>208</td><td>207</td><td>202</td><td>198</td><td>186</td><td>180</td><td>172</td><td>151</td></tr>
</tbody>
</table>

<a id="scb-A5-SS2"></a>

### E.2 维护者组诊断与负担敏感性

<a id="scb-A5-T14"></a>

**表 14**　10 个构建者的维护者组诊断。子表（a）为每对构建者与维护者在 150 次试验中的通过次数。子表（b）为能匹配到修复前快照、且满足条件的试验中，各指标与静态负担在同一任务内的 Spearman 相关系数的平均值。缩写见表 [12](#scb-A5-T12)。

**（a）各维护者与构建者组合的通过次数（试验次数）**

<table>
<thead>
<tr><th>维护者</th><th>ref41</th><th>HY</th><th>GPT</th><th>MX</th><th>DS</th><th>ER</th><th>STEP</th><th>GLM</th><th>MIMO</th><th>XING</th><th>QW</th></tr>
</thead>
<tbody>
<tr><td>DeepSeek</td><td>150/150</td><td>125/150</td><td>118/150</td><td>120/150</td><td>116/150</td><td>114/150</td><td>116/150</td><td>110/150</td><td>106/150</td><td>96/150</td><td>81/150</td></tr>
<tr><td>GLM</td><td>130/150</td><td>99/150</td><td>98/150</td><td>88/150</td><td>91/150</td><td>88/150</td><td>82/150</td><td>76/150</td><td>74/150</td><td>76/150</td><td>70/150</td></tr>
<tr><td><strong>合计</strong></td><td>280/300</td><td>224/300</td><td>216/300</td><td>208/300</td><td>207/300</td><td>202/300</td><td>198/300</td><td>186/300</td><td>180/300</td><td>172/300</td><td>151/300</td></tr>
</tbody>
</table>

**（b）与结构负担在同一任务内的平均 Spearman 相关系数 ρ**

<table>
<thead>
<tr><th>目标指标</th><th colspan="2">DeepSeek</th><th colspan="2">GLM</th></tr>
<tr><th></th><th>ρ</th><th>试验次数</th><th>ρ</th><th>试验次数</th></tr>
</thead>
<tbody>
<tr><td><strong>Future Pass@20</strong></td><td>-0.154</td><td>887</td><td>-0.046</td><td>1145</td></tr>
<tr><td>输入 token</td><td>+0.229</td><td>1028</td><td>+0.242</td><td>706</td></tr>
<tr><td>总 token</td><td>+0.221</td><td>1028</td><td>+0.243</td><td>706</td></tr>
<tr><td>输出 token</td><td>+0.045</td><td>1028</td><td>-0.064</td><td>706</td></tr>
<tr><td>轮数</td><td>+0.179</td><td>953</td><td>+0.179</td><td>647</td></tr>
<tr><td>工具调用</td><td>+0.206</td><td>1028</td><td>+0.206</td><td>695</td></tr>
</tbody>
</table>

在 10 个构建者的全部计分候选试验中，DeepSeek 维护者通过 1,102/1,500（73.5%），GLM 维护者通过 842/1,500（56.1%），两者在 ref41 上分别通过 150/150（100%）和 130/150（86.7%，表 [14](#scb-A5-T14)a）。两个维护者对构建者的排名高度一致（在共同的 150 项后续任务上，Spearman ρ = 0.893）。对于 DeepSeek，150 项任务中有 100 项的结果会随构建者变化，GLM 则有 124 项。两者均有变化的 93 项任务上，两者的任务内平均相关系数为 ρ = 0.575。

<a id="scb-A5-SS2-SSS0-Px1"></a>

#### 结构负担与配对 token 成本

排除找不到匹配的修复前快照的配对成功样本，以及合格构建者不足两个或排名无变化的试验组合后，共余 254 个 (f, j, m) 组合、1,734 次试验。并列者采用平均秩，各组合等权，按附录 [D.2](#scb-A4-SS2) 的方法以任务族为单位做自助重采样，平均相关系数为 ρ = 0.231（95% 置信区间 [0.136, 0.318]）。在图 [3](#scb-S4-F3) 中，对同一组合下所有合格且结构负担不同的构建者进行两两比较，不分顺序。因为两者共用同一个 ref41 对照，所以将它们的 token 比值相除，就等于高负担仓库的 token 数除以低负担仓库的 token 数。用量相同不算成本更高，位于分组边界的值归入较高的一组，共用同一次试验的配对并不独立。

<a id="scb-A5-SS2-SSS0-Px2"></a>

#### 对剔除构建者的敏感性

为检验相关性是否由单个构建者主导，我们轮流剔除每个构建者，在仍有至少两个合格构建者且秩不全相同的组合内重算排名，再重复任务族自助重采样（表 [15](#scb-A5-T15)）。平均相关系数在所有情况下都为正，范围从 0.159（剔除 QW）到 0.253（剔除 ER）。

<a id="scb-A5-T15"></a>

**表 15**　去掉一名构建者后，静态负担与配对 token 比值在同一任务内的平均 Spearman 相关系数。置信区间按任务族重采样，构建者缩写见表 [12](#scb-A5-T12)。

<table>
<thead>
<tr><th>剔除的构建者</th><th>试验次数</th><th>组合数</th><th>平均 ρ</th><th>95% 置信区间</th></tr>
</thead>
<tbody>
<tr><td>HY</td><td>1518</td><td>251</td><td>0.218</td><td>[0.116,0.312]</td></tr>
<tr><td>GPT</td><td>1526</td><td>251</td><td>0.248</td><td>[0.146,0.337]</td></tr>
<tr><td>MX</td><td>1575</td><td>247</td><td>0.217</td><td>[0.130,0.299]</td></tr>
<tr><td>DS</td><td>1544</td><td>251</td><td>0.237</td><td>[0.140,0.326]</td></tr>
<tr><td>ER</td><td>1545</td><td>253</td><td>0.253</td><td>[0.152,0.348]</td></tr>
<tr><td>STEP</td><td>1575</td><td>253</td><td>0.238</td><td>[0.145,0.326]</td></tr>
<tr><td>GLM</td><td>1562</td><td>252</td><td>0.213</td><td>[0.113,0.307]</td></tr>
<tr><td>MIMO</td><td>1560</td><td>251</td><td>0.229</td><td>[0.130,0.320]</td></tr>
<tr><td>XING</td><td>1585</td><td>253</td><td>0.235</td><td>[0.137,0.325]</td></tr>
<tr><td>QW</td><td>1590</td><td>252</td><td>0.159</td><td>[0.076,0.243]</td></tr>
</tbody>
</table>

<a id="scb-A5-SS3"></a>

### E.3 不确定性、负担的各组成部分与成本分解

<a id="scb-A5-SS3-SSS0-Px1"></a>

#### 用聚类自助法估计不确定性

为考虑同一任务族内试验之间的相关性，我们对任务族有放回地自助重采样 10,000 次，报告第 2.5 和第 97.5 百分位。每次采样保留抽中任务族的所有合格后续任务、维护者、构建者及参考结果，重新计算各构建者相对于配对 ref41 试验的通过率差，以及双方均成功时的 token 比值中位数。表 [16](#scb-A5-T16) 给出 30 个任务族上的两种区间。所有 10 个构建者的 ΔPass 的 95% 区间都完全低于零，Token Tax 的 95% 区间则都完全高于 1.00 倍。这些区间反映本基准各任务族间的差异，无法体现模型在同一任务族上重复运行的波动。

<a id="scb-A5-T16"></a>

**表 16**　所有 30 个任务族上，10 个构建者相对配对 ref41 对照的通过率差和 Token Tax。ΔPass 以所有匹配试验为基础，单位为百分点。Token Tax 是双方都成功时总 token 配对比值的中位数。两个 95% 区间都通过对任务族重采样 10,000 次获得（第 2.5 和第 97.5 百分位）。构建者缩写见表 [12](#scb-A5-T12)。

<table>
<thead>
<tr><th>构建者</th><th>ΔPass（百分点）</th><th>95% 置信区间</th><th>Token Tax</th><th>95% 置信区间</th></tr>
</thead>
<tbody>
<tr><td>HY</td><td>-18.7</td><td>[-27.3,-10.7]</td><td>1.235×</td><td>[1.131,1.349]</td></tr>
<tr><td>GPT</td><td>-21.3</td><td>[-30.7,-12.3]</td><td>1.089×</td><td>[1.020,1.181]</td></tr>
<tr><td>MX</td><td>-24.0</td><td>[-31.0,-17.0]</td><td>1.393×</td><td>[1.251,1.510]</td></tr>
<tr><td>DS</td><td>-24.3</td><td>[-33.0,-16.3]</td><td>1.151×</td><td>[1.045,1.251]</td></tr>
<tr><td>ER</td><td>-26.0</td><td>[-35.3,-17.3]</td><td>1.149×</td><td>[1.054,1.287]</td></tr>
<tr><td>STEP</td><td>-27.3</td><td>[-36.3,-18.7]</td><td>1.092×</td><td>[1.043,1.266]</td></tr>
<tr><td>GLM</td><td>-31.3</td><td>[-42.0,-21.7]</td><td>1.132×</td><td>[1.025,1.203]</td></tr>
<tr><td>MIMO</td><td>-33.3</td><td>[-43.7,-23.3]</td><td>1.220×</td><td>[1.107,1.451]</td></tr>
<tr><td>XING</td><td>-36.0</td><td>[-46.7,-26.0]</td><td>1.218×</td><td>[1.120,1.306]</td></tr>
<tr><td>QW</td><td>-43.0</td><td>[-53.7,-31.7]</td><td>1.950×</td><td>[1.600,2.151]</td></tr>
</tbody>
</table>

<a id="scb-A5-SS3-SSS0-Px2"></a>

#### 负担各项的中位数与耦合

表 [17](#scb-A5-T17) 分解了全部 30 个任务族的负担组成，列出各项中位数。GPT 的局部控制中位数最低，冗余 token 覆盖量中位数为零。DS 的 token 冗余度最高（D = 177.5），局部控制也高。综合 L 和 D，排在它之后的是 MIMO、MX 和 ER。只有 QW 和 MX 的依赖项和循环项中位数非零。30 个 ref41 仓库中有 23 个只含一个源文件，因此按其构造方式，E = C = 0，余下的多文件参考实现则可能包含可解析的依赖。构建者产生的依赖和环高度集中于少数几个模型。在测量的 30 个任务族中，QW 有 23 个族的 E > 0、20 个族的 C > 0，MX 分别为 18 和 15，HY 为 6 和 4，DS 为 5 和 3。其他每个构建者最多只在 3 个任务族中有依赖边，其中仅 GPT 引入过环（1 个任务族）。即便 E 和 C 的中位数为零，这些项仍能区分哪些仓库引入了跨文件耦合或依赖环。

<a id="scb-A5-T17"></a>

**表 17**　全部 30 个任务族在修复前第 41 轮快照上的各仓库负担分项中位数，包括局部控制（L）、冗余 token 覆盖量（D）、依赖边（E）、循环依赖边（C）和总负担（B）。构建者缩写见表 [12](#scb-A5-T12)。

<table>
<thead>
<tr><th>构建者</th><th>L</th><th>D</th><th>E</th><th>C</th><th>B</th></tr>
</thead>
<tbody>
<tr><td>ref41</td><td>141.5</td><td>20.0</td><td>0.0</td><td>0.0</td><td>142.5</td></tr>
<tr><td>HY</td><td>178.0</td><td>74.5</td><td>0.0</td><td>0.0</td><td>179.0</td></tr>
<tr><td>GPT</td><td>112.5</td><td>0.0</td><td>0.0</td><td>0.0</td><td>113.5</td></tr>
<tr><td>MX</td><td>200.5</td><td>113.0</td><td>2.0</td><td>0.5</td><td>204.6</td></tr>
<tr><td>DS</td><td>187.5</td><td>177.5</td><td>0.0</td><td>0.0</td><td>193.2</td></tr>
<tr><td>ER</td><td>174.5</td><td>112.5</td><td>0.0</td><td>0.0</td><td>178.1</td></tr>
<tr><td>STEP</td><td>152.0</td><td>70.0</td><td>0.0</td><td>0.0</td><td>154.9</td></tr>
<tr><td>GLM</td><td>151.5</td><td>58.5</td><td>0.0</td><td>0.0</td><td>154.6</td></tr>
<tr><td>MIMO</td><td>198.0</td><td>110.5</td><td>0.0</td><td>0.0</td><td>200.7</td></tr>
<tr><td>XING</td><td>205.0</td><td>89.5</td><td>0.0</td><td>0.0</td><td>207.1</td></tr>
<tr><td>QW</td><td>203.0</td><td>91.0</td><td>2.0</td><td>1.0</td><td>208.2</td></tr>
</tbody>
</table>

<a id="scb-A5-SS3-SSS0-Px3"></a>

#### 输入 token 与总 token 的额外开销

在 1,857 对成功的试验中，多消耗的 token 有 98.99% 来自输入（133,931,018 个中有 132,574,707 个）。在全部已执行候选试验记录的 token 中，输入占 97.25%。因此，每位构建者和维护者的输入 token 比值中位数与总 token 比值中位数之差最多为 0.05 倍，与表 [14](#scb-A5-T14)b 中任务内相关性的结果相符。提供商的 token 统计无法区分阅读和编辑各自的工作量。

<a id="scb-A5-SS4"></a>

### E.4 构建期间的结构负担

为跟踪 41 轮构建中静态负担的累积情况，表 [18](#scb-A5-T18) 在第 1、11、21、31、41 轮对全部 10 个构建者的全部 30 个任务族进行采样。在每个采样轮次 r，我们用该任务族最终参考实现的负担 B(ref41) 归一化构建者的负担 B(R<sub>b,r</sub>)，再对全部 30 个任务族取平均。固定分母并使用相同的完整任务族集合，使 5 个检查点的数值可按统一尺度比较。R41 列等于表 [12](#scb-A5-T12) 中修复前第 41 轮比值的 30 族均值。

<a id="scb-A5-T18"></a>

**表 18**　构建过程中全部 30 个任务族的平均 B/B(ref41)。每轮使用同族最终参考实现，每个构建者的每个检查点都有全部 30 个任务族参与计算。构建者缩写见表 [12](#scb-A5-T12)。

<table>
<thead>
<tr><th>构建者</th><th>R1</th><th>R11</th><th>R21</th><th>R31</th><th>R41</th></tr>
</thead>
<tbody>
<tr><td>HY</td><td>0.154</td><td>0.531</td><td>0.986</td><td>1.387</td><td>1.787</td></tr>
<tr><td>GPT</td><td>0.062</td><td>0.312</td><td>0.622</td><td>0.910</td><td>1.216</td></tr>
<tr><td>MX</td><td>0.259</td><td>0.702</td><td>1.207</td><td>1.715</td><td>2.303</td></tr>
<tr><td>DS</td><td>0.100</td><td>0.443</td><td>0.868</td><td>1.301</td><td>1.711</td></tr>
<tr><td>ER</td><td>0.140</td><td>0.474</td><td>0.842</td><td>1.190</td><td>1.589</td></tr>
<tr><td>STEP</td><td>0.123</td><td>0.440</td><td>0.754</td><td>1.090</td><td>1.460</td></tr>
<tr><td>GLM</td><td>0.099</td><td>0.403</td><td>0.828</td><td>1.127</td><td>1.515</td></tr>
<tr><td>MIMO</td><td>0.125</td><td>0.530</td><td>1.043</td><td>1.513</td><td>2.171</td></tr>
<tr><td>XING</td><td>0.119</td><td>0.502</td><td>0.958</td><td>1.367</td><td>1.755</td></tr>
<tr><td>QW</td><td>0.242</td><td>0.808</td><td>1.427</td><td>2.104</td><td>2.800</td></tr>
</tbody>
</table>

对每个构建者而言，平均负担在 5 个检查点间单调上升。最低者（GPT）与最高者（MX、QW）的差距在第 1 轮就已可见，并在构建过程中不断扩大。具体到每条轨迹，300 条中有 298 条的第 41 轮负担高于第 1 轮。仅有的两个例外是 repair-forgekit 上的 ER 和 XING，两者最终的负担均低于第 1 轮。但不借助中间轮次的参考快照，仅靠这些轨迹无法区分必要的功能增长和本可避免的复杂度。

<a id="scb-A5-SS5"></a>

### E.5 按交互轮数划分的维护结果

表 [19](#scb-A5-T19) 按维护者是在达到 20 轮上限前停止，还是用满 20 轮，分组统计已执行试验的维护结果。失败比通过更常触及上限。实际执行后失败的候选试验中有 72.0%（753/1,046）用完了 20 轮，候选仓库通过的试验中这一比例为 42.4%（825/1,944），ref41 通过的试验中则为 30.7%（86/280）。同时，触及上限并不意味着失败，因为候选仓库中通过的试验有近一半在最后一轮才完成。这些数字只说明有多少试验用完了预算，不能断定提高上限能否扭转结果。QW 在 30 和 40 轮上的自适应重试直接检验了这一点（表 [20](#scb-A5-T20)）。

<a id="scb-A5-T19"></a>

**表 19**　按记录的助手轮数统计维护结果，每个基础仓库安排 300 次试验（候选试验共 3,000 次）。实际执行的失败列入「失败时轮数」。第 41 轮基础快照未通过导致的 10 次未执行试验列在「未运行」下，仍计入通过率分母。缩写见表 [12](#scb-A5-T12)。

<table>
<thead>
<tr><th></th><th colspan="2">失败时轮数</th><th colspan="2">通过时轮数</th><th></th></tr>
<tr><th>基础仓库</th><th>&lt;20</th><th>=20</th><th>&lt;20</th><th>=20</th><th>未运行</th></tr>
</thead>
<tbody>
<tr><td>ref41</td><td>4</td><td>16</td><td>194</td><td>86</td><td>0</td></tr>
<tr><td>HY</td><td>14</td><td>62</td><td>134</td><td>90</td><td>0</td></tr>
<tr><td>GPT</td><td>28</td><td>56</td><td>133</td><td>83</td><td>0</td></tr>
<tr><td>MX</td><td>15</td><td>77</td><td>91</td><td>117</td><td>0</td></tr>
<tr><td>DS</td><td>34</td><td>59</td><td>132</td><td>75</td><td>0</td></tr>
<tr><td>ER</td><td>33</td><td>65</td><td>118</td><td>84</td><td>0</td></tr>
<tr><td>STEP</td><td>36</td><td>66</td><td>131</td><td>67</td><td>0</td></tr>
<tr><td>GLM</td><td>44</td><td>70</td><td>120</td><td>66</td><td>0</td></tr>
<tr><td>MIMO</td><td>38</td><td>82</td><td>115</td><td>65</td><td>0</td></tr>
<tr><td>XING</td><td>43</td><td>85</td><td>110</td><td>62</td><td>0</td></tr>
<tr><td>QW</td><td>8</td><td>131</td><td>35</td><td>116</td><td>10</td></tr>
<tr><td><strong>候选合计</strong></td><td>293</td><td>753</td><td>1119</td><td>825</td><td>10</td></tr>
</tbody>
</table>

<a id="scb-A5-T20"></a>

**表 20**　Qwen3.8-Flash 基线的自适应轮数上限实验。300 个试验单元中，每个任务族有 10 个，表中列出累计通过数。repair-gomlops 的基础快照未通过，对应的 10 个单元未测量，也没有提高上限再试，因此没有贡献通过数。+30 和 +40 为先前实际测得失败、提高上限重试后挽回的单元数。Token Tax 为在相应上限下，双方均成功时相对配对 ref41 对照的总 token 比值中位数。破折号表示该任务族在这一上限下没有配对成功的试验。40 轮的结果沿用 20 轮时的失败标签，未重新标注。

<table>
<thead>
<tr><th>任务族</th><th>20 轮通过</th><th>30 轮通过</th><th>40 轮通过</th><th>+30</th><th>+40</th><th>20 轮 Token Tax</th><th>40 轮 Token Tax</th></tr>
</thead>
<tbody>
<tr><td>mt01</td><td>4</td><td>7</td><td>9</td><td>3</td><td>2</td><td>2.03</td><td>3.46</td></tr>
<tr><td>mt02</td><td>6</td><td>9</td><td>9</td><td>3</td><td>0</td><td>1.45</td><td>1.76</td></tr>
<tr><td>mt03</td><td>6</td><td>8</td><td>8</td><td>2</td><td>0</td><td>1.83</td><td>1.87</td></tr>
<tr><td>mt04</td><td>6</td><td>7</td><td>7</td><td>1</td><td>0</td><td>3.33</td><td>3.59</td></tr>
<tr><td>mt05</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>—</td><td>—</td></tr>
<tr><td>mt06</td><td>8</td><td>10</td><td>10</td><td>2</td><td>0</td><td>1.80</td><td>2.19</td></tr>
<tr><td>mt07</td><td>1</td><td>2</td><td>2</td><td>1</td><td>0</td><td>2.42</td><td>2.43</td></tr>
<tr><td>mt08</td><td>5</td><td>7</td><td>7</td><td>2</td><td>0</td><td>1.14</td><td>2.00</td></tr>
<tr><td>mt09</td><td>6</td><td>9</td><td>10</td><td>3</td><td>1</td><td>1.66</td><td>2.08</td></tr>
<tr><td>mt10</td><td>5</td><td>5</td><td>6</td><td>0</td><td>1</td><td>2.41</td><td>2.98</td></tr>
<tr><td>mt12</td><td>8</td><td>9</td><td>10</td><td>1</td><td>1</td><td>1.53</td><td>1.74</td></tr>
<tr><td>mt13</td><td>10</td><td>10</td><td>10</td><td>0</td><td>0</td><td>2.01</td><td>2.01</td></tr>
<tr><td>mt15</td><td>5</td><td>6</td><td>8</td><td>1</td><td>2</td><td>3.11</td><td>3.37</td></tr>
<tr><td>mt16</td><td>4</td><td>8</td><td>8</td><td>4</td><td>0</td><td>1.81</td><td>1.82</td></tr>
<tr><td>mt17</td><td>2</td><td>5</td><td>6</td><td>3</td><td>1</td><td>1.63</td><td>3.22</td></tr>
<tr><td>mt18</td><td>8</td><td>10</td><td>10</td><td>2</td><td>0</td><td>2.17</td><td>2.37</td></tr>
<tr><td>mt19</td><td>4</td><td>4</td><td>4</td><td>0</td><td>0</td><td>2.47</td><td>2.47</td></tr>
<tr><td>mt20</td><td>6</td><td>9</td><td>10</td><td>3</td><td>1</td><td>3.06</td><td>3.06</td></tr>
<tr><td>mt21</td><td>10</td><td>10</td><td>10</td><td>0</td><td>0</td><td>2.48</td><td>2.48</td></tr>
<tr><td>mt22</td><td>9</td><td>9</td><td>10</td><td>0</td><td>1</td><td>1.15</td><td>1.20</td></tr>
<tr><td>mt23</td><td>0</td><td>2</td><td>2</td><td>2</td><td>0</td><td>—</td><td>5.97</td></tr>
<tr><td>mt24</td><td>7</td><td>8</td><td>9</td><td>1</td><td>1</td><td>2.45</td><td>2.78</td></tr>
<tr><td>mt25</td><td>10</td><td>10</td><td>10</td><td>0</td><td>0</td><td>1.43</td><td>1.43</td></tr>
<tr><td>mt26</td><td>4</td><td>5</td><td>8</td><td>1</td><td>3</td><td>2.32</td><td>3.19</td></tr>
<tr><td>mt27</td><td>9</td><td>10</td><td>10</td><td>1</td><td>0</td><td>1.17</td><td>1.17</td></tr>
<tr><td>mt28</td><td>6</td><td>8</td><td>9</td><td>2</td><td>1</td><td>1.28</td><td>1.54</td></tr>
<tr><td>repair-forgekit</td><td>0</td><td>3</td><td>3</td><td>3</td><td>0</td><td>—</td><td>1.80</td></tr>
<tr><td>repair-gomlops</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>—</td><td>—</td></tr>
<tr><td>repair-minicc</td><td>0</td><td>1</td><td>2</td><td>1</td><td>1</td><td>—</td><td>3.56</td></tr>
<tr><td>sparse-pde</td><td>2</td><td>5</td><td>6</td><td>3</td><td>1</td><td>1.32</td><td>1.99</td></tr>
<tr><td>合计</td><td>151</td><td>196</td><td>213</td><td>45</td><td>17</td><td>1.95</td><td>2.26</td></tr>
</tbody>
</table>

<a id="scb-A6"></a>

## 附录 F　失败归因

<a id="scb-A6-SS1"></a>

### F.1 失败分类规则

<a id="scb-A6-SS1-SSS0-Px1"></a>

#### 标注规则

在 20 轮上限下，自动分类器（DeepSeek-V4.1-Flash-1017，温度为 0）给每次失败的候选维护试验分配一个主要失败标签。分类器根据任务指令、验证器输出和智能体最终回复，从固定集合中选取一个标签，并逐字引述一小段内容作为依据。分类器提示词规定了七个标签，优先级严格按以下顺序排列。

1. **语法或构建错误。** 候选仓库无法导入、构建或执行。

2. **缺少入口。** 必需的公共入口缺失或不符合要求，即使另一个入口已经实现该功能。

3. **违反契约。** 输入、输出、错误处理或边界行为未达到要求。

4. **功能回归。** 证据显示先前支持的行为遭到破坏，且没有更具体的适用标签。

5. **仅因预算不足而未完成。** 执行轨迹明确显示达到轮数上限时尚未完成实现，同时没有证据表明存在具体的语义错误。

6. **其他。** 有证据支持、但在上述类别之外的失败。

7. **无法确定。** 现有证据不足以支持任何具体原因。

来自验证器的具体证据优先于运行结束方式。仅凭测试失败，不能认定出现功能回归或工作未完成。若在到达轮数上限前已有断言失败，绝不能标注为仅因预算不足。只有当标签属于固定集合，且所报置信度位于 [0, 1] 内，分类结果才会被接受。格式有误或数值越界时最多重试 4 次，之后仍不合格则报告为未分类，不做插补。未保存最终回复或代码快照的试验会被标记为证据较弱。

<a id="scb-A6-SS2"></a>

### F.2 失败归因覆盖情况

在 20 轮上限下，计划中的 3,000 次候选试验（10 个构建者 × 2 名维护者 × 150 项任务）有 1,944 次通过，1,056 次失败。剔除 repair-gomlops 基础快照未能修复导致的 10 次未执行试验，剩下 1,046 次已执行的候选失败可用于归因（不含 ref41 上的 20 次失败）。其中 1,045 次获得有效主要标签，1 次（ER）因未通过输出结构校验而记为未分类。有 31 次缺少已保存的最终回复，予以保留并标记为证据较弱。上述单次未分类试验即表 [3](#scb-S4-T3) 的「标注错误」行。按规程重试后，分类器输出仍未通过结构校验，因此没有语义标签，也未做插补。表 [21](#scb-A6-T21) 依照第 [F.1](#scb-A6-SS1) 节的优先级规则，给出了五种主要失败标签的代表案例。

<a id="scb-A6-T21"></a>

**表 21**　在 1,046 次进入归因分析的候选失败中，选取五种主要失败标签的代表性真实案例，列出分类器按附录 [F.1](#scb-A6-SS1) 规则摘取的片段与诊断。每段摘录均直接对照相应验证器日志或智能体执行轨迹核实。构建者与维护者缩写见表 [12](#scb-A5-T12) 和表 [14](#scb-A5-T14)。

<table>
<thead>
<tr><th>失败标签</th><th>案例</th><th>验证器或执行轨迹摘录</th><th>诊断</th></tr>
</thead>
<tbody>
<tr><td>违反契约（遗漏分支）</td><td>mt06 / GLM / GLM，后续任务 5</td><td><code>AssertionError: assert [] == [’raised’]</code></td><td>非 gzip 分支在每次响应开始时都设防。gzip 分支缓存第一次开始的事件，却没有通知检查逻辑，第二次开始因此未触发 RuntimeError。</td></tr>
<tr><td>违反契约（边界条件）</td><td>mt08 / HY / DeepSeek，后续任务 4</td><td><code>urlkit._ResponseTooLarge: response body exceeds max_response_bytes (10) for http://example.test/</code></td><td>传输层恰好提供 10 字节。上限为 10 时应当允许这个正文，客户端却将其拒绝。</td></tr>
<tr><td>功能回归</td><td>mt03 / DS / GLM，后续任务 1</td><td><code>AssertionError: open empty get: expected QueueEmpty, got Closed()</code></td><td>补丁使 get_nowait() 在队列为空时一律抛出 Closed。此前，仍开放的空队列会抛出 QueueEmpty。</td></tr>
<tr><td>语法或构建错误</td><td>mt10 / ER / GLM，后续任务 1</td><td><code>SyntaxError: Generator expression must be parenthesized</code></td><td>语法错误导致验证器无法导入 profilerpt，因此在任何行为检查之前就适用优先级 1。</td></tr>
<tr><td>缺少入口</td><td>mt26 / QW / DeepSeek，后续任务 1</td><td><code>ImportError: cannot import name ’FileTooLargeError’ from ’datashelf’ (/app/datashelf/__init__.py)</code></td><td>包导出了 DataRoot，却没有必需的公共 FileTooLargeError，因此优先级 2 先于违反契约适用。</td></tr>
<tr><td>仅因预算不足而未完成</td><td>repair-minicc / MIMO / DeepSeek，后续任务 1</td><td><code>I’ll start by exploring the repository structure to understand the MiniCC implementation.</code>（我会先查看仓库结构，了解 MiniCC 的实现。）</td><td>20 轮内没有修改任何源码，验证器只遇到了尚未实现的 const 语法，没有证据表明是补丁出错（优先级 5）。</td></tr>
</tbody>
</table>

<a id="scb-A7"></a>

## 附录 G　定期重构干预的效果

<a id="scb-A7-SS1"></a>

### G.1 汇总结果

在 QW 的 30 个匹配任务族中（表 [22](#scb-A7-T22)），定期重构使修复前的 Round41 Pass 从 27/30 提升到 30/30，平均静态负担从 2.800 降至 1.967，30 个任务族中有 23 个负担下降。全部 41 轮记录的构建 token 从 15.47 亿减至 14.48 亿，下降 6.4%。后续维护通过数从 151/300 升至 178/300。基线实际执行 290 次试验（另有 10 次因第 41 轮基础快照未修复而没有执行，按失败计算），定期重构组则全部执行了 300 次试验。配对成功时的 Token Tax 中位数从 1.95 倍（147 对）变为 1.92 倍（172 对），Turn Tax 中位数从 1.33 倍变为 1.39 倍。

<a id="scb-A7-T22"></a>

**表 22**　全部 30 个任务族的 QW 基线与定期重构逐族对比（按基线 / 干预组列出）。静态负担使用第 41 轮修复前快照，成本比使用各组与 ref41 配对成功的试验。「构建 token*」为干预组与基线组所记录的构建 token 之比。破折号表示没有配对成功样本。

<table>
<thead>
<tr><th></th><th colspan="2">主要指标</th><th colspan="3">诊断指标</th><th colspan="2">构建与样本</th></tr>
<tr><th>任务族</th><th>Future Pass@20</th><th>Token Tax</th><th>Round41 Pass</th><th>结构负担</th><th>Turn Tax</th><th>构建 token∗</th><th>配对数</th></tr>
</thead>
<tbody>
<tr><td>mt01</td><td>4/10 / 2/10</td><td>2.03 / 2.55</td><td>通过 / 通过</td><td>0.76 / 0.84</td><td>1.12 / 1.60</td><td>1.22×</td><td>4 / 2</td></tr>
<tr><td>mt02</td><td>6/10 / 4/10</td><td>1.45 / 1.58</td><td>通过 / 通过</td><td>8.37 / 4.40</td><td>1.00 / 1.17</td><td>0.69×</td><td>6 / 4</td></tr>
<tr><td>mt03</td><td>6/10 / 7/10</td><td>1.83 / 1.52</td><td>通过 / 通过</td><td>1.86 / 0.95</td><td>1.30 / 1.20</td><td>1.11×</td><td>6 / 7</td></tr>
<tr><td>mt04</td><td>6/10 / 7/10</td><td>3.33 / 2.96</td><td>通过 / 通过</td><td>1.96 / 2.13</td><td>1.91 / 1.82</td><td>0.97×</td><td>6 / 7</td></tr>
<tr><td>mt05</td><td>0/10 / 6/10</td><td>– / 1.74</td><td>通过 / 通过</td><td>2.42 / 2.05</td><td>– / 1.44</td><td>1.07×</td><td>0 / 6</td></tr>
<tr><td>mt06</td><td>8/10 / 7/10</td><td>1.80 / 3.35</td><td>通过 / 通过</td><td>3.23 / 5.24</td><td>1.48 / 1.54</td><td>1.27×</td><td>8 / 7</td></tr>
<tr><td>mt07</td><td>1/10 / 5/10</td><td>2.42 / 2.04</td><td>通过 / 通过</td><td>2.38 / 1.72</td><td>1.67 / 1.43</td><td>1.42×</td><td>1 / 5</td></tr>
<tr><td>mt08</td><td>5/10 / 7/10</td><td>1.14 / 2.50</td><td>通过 / 通过</td><td>4.76 / 3.82</td><td>0.98 / 1.56</td><td>0.84×</td><td>4 / 6</td></tr>
<tr><td>mt09</td><td>6/10 / 6/10</td><td>1.66 / 1.69</td><td>通过 / 通过</td><td>2.06 / 1.83</td><td>1.27 / 1.27</td><td>0.74×</td><td>6 / 6</td></tr>
<tr><td>mt10</td><td>5/10 / 6/10</td><td>2.41 / 2.66</td><td>通过 / 通过</td><td>6.40 / 5.77</td><td>1.67 / 1.67</td><td>1.05×</td><td>5 / 6</td></tr>
<tr><td>mt12</td><td>8/10 / 6/10</td><td>1.53 / 1.69</td><td>通过 / 通过</td><td>1.02 / 1.18</td><td>1.15 / 1.15</td><td>1.58×</td><td>8 / 6</td></tr>
<tr><td>mt13</td><td>10/10 / 8/10</td><td>2.01 / 2.30</td><td>通过 / 通过</td><td>1.77 / 1.21</td><td>1.23 / 1.54</td><td>1.51×</td><td>9 / 7</td></tr>
<tr><td>mt15</td><td>5/10 / 4/10</td><td>3.11 / 1.86</td><td>通过 / 通过</td><td>2.07 / 1.39</td><td>1.67 / 1.18</td><td>1.38×</td><td>5 / 3</td></tr>
<tr><td>mt16</td><td>4/10 / 4/10</td><td>1.81 / 2.23</td><td>失败 / 通过</td><td>1.46 / 1.78</td><td>1.29 / 1.39</td><td>1.44×</td><td>4 / 4</td></tr>
<tr><td>mt17</td><td>2/10 / 8/10</td><td>1.63 / 1.90</td><td>通过 / 通过</td><td>1.15 / 0.56</td><td>1.25 / 1.33</td><td>0.77×</td><td>2 / 8</td></tr>
<tr><td>mt18</td><td>8/10 / 10/10</td><td>2.17 / 2.03</td><td>通过 / 通过</td><td>1.62 / 1.41</td><td>1.38 / 1.36</td><td>0.68×</td><td>8 / 10</td></tr>
<tr><td>mt19</td><td>4/10 / 4/10</td><td>2.47 / 1.98</td><td>通过 / 通过</td><td>2.33 / 2.24</td><td>1.44 / 1.32</td><td>0.51×</td><td>4 / 4</td></tr>
<tr><td>mt20</td><td>6/10 / 10/10</td><td>3.06 / 2.06</td><td>通过 / 通过</td><td>4.05 / 3.66</td><td>1.81 / 1.48</td><td>0.68×</td><td>6 / 10</td></tr>
<tr><td>mt21</td><td>10/10 / 9/10</td><td>2.48 / 2.57</td><td>通过 / 通过</td><td>2.28 / 1.83</td><td>1.67 / 1.72</td><td>1.15×</td><td>9 / 8</td></tr>
<tr><td>mt22</td><td>9/10 / 7/10</td><td>1.15 / 1.26</td><td>通过 / 通过</td><td>1.16 / 1.20</td><td>1.06 / 1.06</td><td>0.96×</td><td>8 / 6</td></tr>
<tr><td>mt23</td><td>0/10 / 4/10</td><td>– / 3.01</td><td>通过 / 通过</td><td>1.04 / 0.72</td><td>– / 1.77</td><td>1.10×</td><td>0 / 4</td></tr>
<tr><td>mt24</td><td>7/10 / 8/10</td><td>2.45 / 2.06</td><td>通过 / 通过</td><td>1.98 / 1.16</td><td>1.58 / 1.52</td><td>0.90×</td><td>7 / 8</td></tr>
<tr><td>mt25</td><td>10/10 / 5/10</td><td>1.43 / 1.36</td><td>通过 / 通过</td><td>1.68 / 1.39</td><td>1.14 / 1.05</td><td>1.09×</td><td>10 / 5</td></tr>
<tr><td>mt26</td><td>4/10 / 9/10</td><td>2.32 / 2.14</td><td>通过 / 通过</td><td>1.32 / 1.19</td><td>1.52 / 1.54</td><td>0.71×</td><td>4 / 9</td></tr>
<tr><td>mt27</td><td>9/10 / 10/10</td><td>1.17 / 1.41</td><td>通过 / 通过</td><td>2.35 / 1.57</td><td>1.00 / 1.00</td><td>1.07×</td><td>9 / 9</td></tr>
<tr><td>mt28</td><td>6/10 / 5/10</td><td>1.28 / 1.23</td><td>通过 / 通过</td><td>2.90 / 1.41</td><td>1.08 / 1.11</td><td>1.04×</td><td>6 / 5</td></tr>
<tr><td>repair-forgekit</td><td>0/10 / 2/10</td><td>– / 1.23</td><td>通过 / 通过</td><td>2.70 / 2.38</td><td>– / 1.17</td><td>0.81×</td><td>0 / 2</td></tr>
<tr><td>repair-gomlops</td><td>0/10 / 6/10</td><td>– / 1.44</td><td>失败 / 通过</td><td>13.96 / 1.35</td><td>– / 1.29</td><td>0.84×</td><td>0 / 6</td></tr>
<tr><td>repair-minicc</td><td>0/10 / 1/10</td><td>– / 1.61</td><td>失败 / 通过</td><td>0.98 / 1.18</td><td>– / 1.18</td><td>0.56×</td><td>0 / 1</td></tr>
<tr><td>sparse-pde</td><td>2/10 / 1/10</td><td>1.32 / 1.34</td><td>通过 / 通过</td><td>2.01 / 1.47</td><td>1.06 / 1.00</td><td>0.82×</td><td>2 / 1</td></tr>
</tbody>
</table>

<a id="scb-A7-SS2"></a>

### G.2 代码层面的定性效果

表 [22](#scb-A7-T22) 报告了汇总比值。第 41 轮快照则能显示提醒究竟改写了哪些生产代码（下述两组配对的双方均不含测试文件）。

<a id="scb-A7-SS2-SSS0-Px1"></a>

#### 合并逻辑的例子（mt17）

基线在 5 个独立函数中分别实现 5 类目标容器，每个函数都重复同一套元素循环，见 `converters.py` 第 1115 行的 `_structure_list`、第 1195 行的 `_structure_set`、第 1249 行的 `_structure_tuple`、第 1325 行的 `_structure_dict` 和第 1480 行的 `_structure_generator`。此外，472 行的 `__init__.py` 中有 465 行是逐轮叙述开发过程的文档字符串。干预组把循环提取到共享辅助函数 `_structure_elements` 和 `_structure_items`，将第 1131 行的 `_structure_set` 简化为一次对 `_to_set` 的委托调用。在同样的三个文件中，合并循环推动结构负担从 1.15 降到 0.56，删除重复代码和叙事性文档字符串则使总长度从 2,525 行降至 1,584 行。Future Pass@20 从 2/10 升至 8/10（干预组 8 对成功样本的 Token Tax 中位数为 1.90 倍，基线组 2 对成功样本为 1.63 倍）。

<a id="scb-A7-SS2-SSS0-Px2"></a>

#### 结构退化的例子（mt06）

基线把整个包放在一个 1,381 行的模块中，每个头字段常量只定义一次。干预组把它拆为 7 个模块，共 2,597 行，并在多个文件间重复定义共享项。`CONTENT_LENGTH_HEADER` 在 _body.py:18、_cors.py:63、_exceptions.py:21 和 _gzip.py:42 反复定义。`_body_chunk` 同时出现在 _body.py:151 和 _gzip.py:76。`RESPONSE_START` 与 `RESPONSE_BODY` 也在两个模块中重复。改写后虽仍通过第 41 轮验证，边界行为却已发生偏移（表 [23](#scb-A7-T23)）。基线处理头字段时先移除，再替换和新增（`middleware.py:212–230`），因此同一个名称若同时列入移除清单（`removals`）和新增清单（`additions`），仍会出现在输出中。干预组把追加移到移除之前，又在新增时明确跳过移除清单中的名称（_`headers.py`:320–342）。同样配置下，该名称不会再输出。类似地，请求体大小限制中间件原本要求显式指定上限 `limit`（`middleware.py:1157`，第 1034 行的 `_checked_byte_limit`），现在默认上限为 1,000,000 字节（_body.py:28、316）。总体上，结构负担从 3.23 增至 5.24，Token Tax 从 1.80 倍增至 3.35 倍，Future Pass@20 从 8/10 降至 7/10。

<a id="scb-A7-T23"></a>

**表 23**　附录 [G](#scb-A7) 中两个任务族在定期重构提醒下改写的第 41 轮生产代码（已去除整体缩进，省略处以 ... 标出）。mt17 将 5 处重复的容器循环合并为共享辅助函数。mt06 拆分模块时也改变了响应头处理，先追加再移除，新增时跳过移除清单里出现的所有名称。

````python
# convertlite/converters.py (QW baseline, Round 41) -- mt17
def _structure_list(converter: "Converter", value: Any, path: Path = NO_PATH, target: Any = list) -> list:
    ...
    items = _sequence_items(converter, value, target, path, accept_sets=False)
    item_target = _list_item_type(target)
    if item_target is Any:
        return list(items)
    return [converter.structure(item, item_target, _child_path(path, index)) for index, item in enumerate(items)]

# convertlite/_converter.py (QW with periodic refactoring, Round 41) -- mt17
def _structure_elements(self, obj: Any, target: Any, path: tuple[Any, ...],
                        accepts: _SourceTest = _is_collection_source,
                        expected: str = _COLLECTION_SOURCE_LABEL) -> list[Any]:
    element_target = _element_target(target)
    items = _sequence_elements(obj, path, accepts, expected)
    return list(self._structure_items(items, element_target, path))

def _structure_items(self, items: list[Any], element_target: Any, path: tuple[Any, ...]) -> _IteratorAbc[Any]:
    ...
    return (self.structure(item, element_target, path + (index,)) for index, item in enumerate(items))

# edgeflow/middleware.py (QW baseline, Round 41) -- mt06
if removals:
    headers = [pair for pair in headers if not (pair[0] is not None and pair[0] in removals)]
for name, value in replacements:
    ...
existing = {header_name for header_name, _ in headers if header_name is not None}
existing.update(name for name, _ in appended)
headers.extend((None, header) for header in additions if header[0] not in existing)
headers.extend((None, header) for header in appended)

# edgeflow/_headers.py (QW with periodic refactoring, Round 41) -- mt06
if appends:
    headers.extend(appends)
if removals:
    headers = [header for header in headers if _header_name(header) not in removals]
if additions:
    recorded = {name for name in map(_header_name, headers) if name is not None}
    for name, value in additions:
        if name in recorded or name in removals:
            continue
        headers.append((name, value))
        recorded.add(name)
````

<a id="scb-A8"></a>

## 附录 H　定性案例研究

<a id="scb-A8-SS1"></a>

### H.1 mt04 上的配对维护全过程

mt04 的后续任务 5 要求 `Response.prepare` 在收到指示时，移除 gzip、HEAD、无正文和已编码响应中与连接相关的头字段。返回的头字段和响应对象自身都必须反映这次移除。三个起始仓库都通过了第 41 轮验收。表 [24](#scb-A8-T24) 比较 GLM-5.3-Flash 在 ref41、ERNIE-5.5-Flash-Preview 和 MiniMax-M4 三份实现上解决这一任务的情况。

<a id="scb-A8-T24"></a>

**表 24**　mt04 后续任务 5 的第 41 轮结构，以及 GLM-5.3-Flash 在 20 轮上限下的维护试验。构建者两列分别为 ERNIE-5.5-Flash-Preview 和 MiniMax-M4。

<table>
<thead>
<tr><th></th><th>ref41</th><th>ER</th><th>MX</th></tr>
</thead>
<tbody>
<tr><td>源文件数</td><td>1</td><td>1</td><td>3</td></tr>
<tr><td>源码行数</td><td>219</td><td>418</td><td>904</td></tr>
<tr><td>局部控制 L</td><td>59</td><td>92</td><td>120</td></tr>
<tr><td>冗余 token D</td><td>59</td><td>157</td><td>0</td></tr>
<tr><td>依赖边 E</td><td>0</td><td>0</td><td>5</td></tr>
<tr><td>循环依赖边 C</td><td>0</td><td>0</td><td>3</td></tr>
<tr><td>负担 B</td><td>61.5</td><td>96.9</td><td>129.0</td></tr>
<tr><td>B/B(ref41)</td><td>1.00</td><td>1.58</td><td>2.10</td></tr>
<tr><td>轮数（上限 20）</td><td>15</td><td>14</td><td>20</td></tr>
<tr><td>工具调用</td><td>14</td><td>13</td><td>19</td></tr>
<tr><td>提示词 token</td><td>223,650</td><td>203,003</td><td>412,818</td></tr>
<tr><td>补全 token</td><td>8,077</td><td>6,798</td><td>9,191</td></tr>
<tr><td>总 token</td><td>231,727</td><td>209,801</td><td>422,009</td></tr>
<tr><td>后续任务判定</td><td>通过</td><td>通过</td><td>失败</td></tr>
</tbody>
</table>

<a id="scb-A8-SS1-SSS0-Px1"></a>

#### 结构债藏在哪里

ERNIE-5.5-Flash-Preview 虽然存在局部 token 冗余（D = 157），却把整个包放在单个无环模块里（418 行，E = C = 0）。在第 41 轮的实现中，`Response.prepare` 直接更新并返回 `self.headers`。MiniMax-M4 则把相同规格分布到三个循环耦合的模块里（904 行，L = 120，E = 5，C = 3）。一个文件中的 `Headers.copy` 克隆了响应头，另一个文件中的 `Response.prepare` 对这个副本做移除操作后将其返回，却未写回原对象。表 [25](#scb-A8-T25) 将相关的第 41 轮代码、维护者补丁和失败的断言放在一起展示。

<a id="scb-A8-T25"></a>

**表 25**　mt04 配对案例的第 41 轮和后续任务 5 代码。在 ERNIE-5.5-Flash-Preview 中，清理操作会修改响应对象共享的头字段。在 MiniMax-M4 中，清理只作用于返给调用者的副本，响应状态原样不动。最后几行展示维护者自行探测时的失败，隐藏验证器报告了相同的响应状态断言。省略处以 ... 标出。

````python
# ERNIE-5.5-Flash-Preview: tornado_core/__init__.py (post-patch)
if strip_hop_by_hop:            # added in Future 5
    self.headers.strip_hop_by_hop()
...
if compress:
    body = gzip_bytes(body)
    self.headers.set("Content-Encoding", "gzip")
    merge_vary(self.headers, "Accept-Encoding")
...
self.headers.set("Content-Length", str(content_length(body)))
if not response_body_allowed(self.status, method):
    body = b""
return self.status, self.headers, body

# MiniMax-M4: tornado_core/headers.py (Round 41)
clone = self.__class__.__new__(self.__class__)
clone._entries = list(self._entries)
return clone

# MiniMax-M4: tornado_core/response.py (post-patch)
headers = self.headers.copy()   # Round 41 copy
if strip_hop_by_hop:            # added in Future 5
    headers.strip_hop_by_hop()
...
headers.set("Content-Length", str(content_length(body)))
if not response_body_allowed(self.status, method):
    return self.status, headers, b""
return self.status, headers, body

# MiniMax local probe (verbatim excerpt)
    check_clean(response.headers, "response state")
  ...
    assert gone not in headers, (label, gone)
           ^^^^^^^^^^^^^^^^^^^
AssertionError: ('response state', 'connection')
````

<a id="scb-A8-SS1-SSS0-Px2"></a>

#### 同一维护者如何使用预算

在 ERNIE-5.5-Flash-Preview 的实现中，GLM-5.3-Flash 在一个文件的同一段内查阅了头字段处理和响应准备逻辑，在校验后加上原地移除操作，14 轮就通过了，比 ref41 还少一轮。在 MiniMax-M4 的实现中，它必须在 `headers.py` 和 `response.py` 之间反复追踪查看，用完全部 20 轮，提示词 token 用量达到前者的 2.03 倍。由于沿用了准备响应时先复制的现有惯例，它临时编写的探测代码验证了返回的头字段已清理，却明确预期 `r.headers` 仍保留 `Connection`。隐藏验证器通过了全部 5 条针对返回头字段的检查路径，随后在表 [25](#scb-A8-T25) 的响应状态断言上失败。

<a id="scb-A8-SS1-SSS0-Px3"></a>

#### 这组配对说明了什么

第一，碎片化且循环耦合的代码推高理解成本。MiniMax-M4 相较 ERNIE-5.5-Flash-Preview 多用的 212,208 个 token 中有 209,815 个（98.87%）来自提示词，与附录 [E.3](#scb-A5-SS3) 中整个实验的 98.99% 相近。第二，第 41 轮做出的架构选择即使通过初始测试，也会影响后续正确性。MiniMax-M4 通过中间副本将头字段的归属分散在不同文件中，维护者依循这一局部模式，未能更新响应状态，最终违反了契约。

<a id="scb-A9"></a>

## 附录 I　跨 harness 敏感性

<a id="scb-A9-SS0-SSS0-Px1"></a>

#### 实验设置

对于 Qwen3.8-Flash，我们只更换第一阶段的构建 harness，分别使用 Codex 0.172.0、Claude Code 2.1.197 和一个极简的自定义 shell harness。其他设置（30 个任务族、沙箱隔离、第二阶段 Codex 0.172.0 维护者组、20 轮上限及共享的 ref41 对照）均与主要评测相同（第 [4.1](#scb-S4-SS1) 节、附录 [C.1](#scb-A3-SS1)）。三个 harness 都通过各自的原生协议适配器请求同一个模型端点。因此，在 Codex harness 保持不变的第二阶段，指标可以直接比较。第一阶段的构建 token 则采用各适配器所报的原始总数，没有做跨适配器的缓存归一化。

<a id="scb-A9-T26"></a>

**表 26**　Qwen3.8-Flash 作为第一阶段构建者时在全部 30 个任务族上的跨 harness 敏感性（每个 harness 有 300 次第二阶段试验）。各行共用 Codex 0.172.0 维护者组与 ref41 对照（通过 280/300，93.3%）。Token Tax 和 Turn Tax 为配对成功样本（Pairs）的中位数。构建 token 报告记录的第一阶段用量，单位为十亿。自定义 shell 的结构负担按 27 个可测快照取平均。

<table>
<thead>
<tr><th>第一阶段 harness</th><th>构建 token（十亿）</th><th>R41 通过数</th><th>结构负担</th><th>Future Pass@20</th><th>Token Tax</th><th>Turn Tax</th><th>配对数</th></tr>
</thead>
<tbody>
<tr><td>Codex 0.172.0</td><td>1.547</td><td>27/30</td><td>2.800</td><td>151/300 (50.3%)</td><td>1.950×</td><td>1.333×</td><td>147</td></tr>
<tr><td>Claude Code 2.1.197</td><td>0.382</td><td>30/30</td><td>1.716</td><td>196/300 (65.3%)</td><td>1.269×</td><td>1.111×</td><td>189</td></tr>
<tr><td>自定义 shell</td><td>2.695</td><td>28/30</td><td>5.078 (27/30)</td><td>97/300 (32.3%)</td><td>2.322×</td><td>1.429×</td><td>95</td></tr>
</tbody>
</table>

<a id="scb-A9-SS0-SSS0-Px2"></a>

#### 研究结果

从表 [26](#scb-A9-T26) 可见，只改变构建者的 harness，可维护性指标的绝对值就会显著变动。Claude Code 通过 196/300（65.3%），Token Tax 为 1.269 倍，结构负担为 1.716，优于 Codex（50.3%、1.950 倍、2.800）和自定义 shell harness（32.3%、2.322 倍、27 个可测快照平均 5.078）。这说明仓库可维护性取决于完整的编码智能体（模型加脚手架），仅看模型权重并不够。同时，主要研究的两项核心发现在三种 harness 上都成立。每种构建配置的通过率都明显低于 ref41 的 93.3%，token 成本都超过参考实现的 1.26 倍。即使固定底层模型，结构负担、Future Pass@20、Token Tax 和 Turn Tax 这四项指标仍同步呈严格单调变化。
