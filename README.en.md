<h1 align="center">Harness Engineering</h1>

<p align="center">
  <a href="README.md">中文</a> · <b>English</b> &nbsp;·&nbsp; <a href="https://harness.dyu.sh">harness.dyu.sh ↗</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <a href="references/articles.md"><img alt="Articles" src="https://img.shields.io/badge/articles-85-green"></a>
  <a href="https://harness.dyu.sh/works/translations"><img alt="Translations" src="https://img.shields.io/badge/translations-42-orange"></a>
  <a href="https://harness.dyu.sh"><img alt="Read online" src="https://img.shields.io/badge/read%20online-harness.dyu.sh-c2481d"></a>
  <a href="https://github.com/ai-boost/awesome-harness-engineering#tutorials--educational"><img alt="Mentioned in Awesome" src="https://img.shields.io/badge/mentioned%20in-awesome-fc60a8?logo=awesomelists"></a>
</p>

[![Harness Engineering Study Guide · A sailboat on the horizon. Open the Chinese archive.](.vitepress/theme/sail.webp)](https://harness.dyu.sh)

<p align="center">
  <a href="concepts/00-overview.md">Concepts</a>&ensp;&nbsp;<a href="practice/01-ralph-demo/README.md">Ralph</a>&ensp;&nbsp;<a href="references/articles.md">Index</a>&ensp;&nbsp;<a href="https://harness.dyu.sh/works/translations">Translations</a>
</p>

**Harness engineering** means setting up a project so an AI coding agent can find the rules and check its own work. You spell out what counts as done and give the agent tools to catch and fix mistakes.

I started [this archive](https://harness.dyu.sh) after reading [how OpenAI built software with Codex](https://openai.com/index/harness-engineering/). My notes, translations, and interactive experiments are in Chinese. I use [`AGENTS.md`](AGENTS.md) to show agents where to look and [CI](.github/workflows/consistency.yml) to check what they change.

## § 01　In One Sentence

> **Humans steer. Agents execute.**

For example, if a translation links to a local image, [C10](scripts/check-consistency.sh#L357-L421) checks that the file is in the repo.

<p align="center">
  <a href="https://harness.dyu.sh/concepts/00-overview#c10">
    <picture>
      <source media="(max-width: 639px) and (prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/readme/c10-en-dark-mobile.png">
      <source media="(max-width: 639px) and (prefers-reduced-motion: reduce)" srcset="assets/readme/c10-en-light-mobile.png">
      <source media="(max-width: 639px) and (prefers-color-scheme: dark)" srcset="assets/readme/c10-en-dark-mobile.gif">
      <source media="(max-width: 639px)" srcset="assets/readme/c10-en-light-mobile.gif">
      <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/readme/c10-en-dark.png">
      <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/c10-en-light.png">
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/c10-en-dark.gif">
      <img src="assets/readme/c10-en-light.gif" width="800" alt="C10 blocks a commit because the translation references a missing loop.png. The check passes after the maintainer restores the image.">
    </picture>
  </a>
</p>

[Try the demo (Chinese) →](https://harness.dyu.sh/concepts/00-overview#c10) · [Still image](assets/readme/c10-en-light.png)

**What if the draft says there were no figures?** [One translation listed zero even though the original had four](https://github.com/deusyu/harness-engineering/commit/90208d60687e47eb350606a584837e4cce7ab403). It passed. C10 checks the files in the repo and never sees the original.

I added a rule to the [translation guide](works/AGENTS.md). If you report zero figures, write down when and how you checked. [C13](scripts/check-consistency.sh#L502-L537) looks for a dated note. A reviewer still has to verify the count.

### Seven tests passed. How many lines are in the file?

I used [Ralph Orchestrator with Claude Code](practice/01-ralph-demo/README.md) to build a command-line word counter. In [my prompt](practice/01-ralph-demo/PROMPT.md), I asked it to count lines. I never said whether the last line counts if it doesn't end in a newline.

Try `hello world\nsecond line`. The original [`wc.py`](practice/01-ralph-demo/wc.py) counts newline characters, so it reports **one line**. Count the text after the newline too and you get **two**.

Both versions pass [all seven tests reconstructed from the experiment log](practice/01-ralph-demo/test_wc.py).

1. Pick the answer you want and [take 30 seconds to write the eighth test](https://harness.dyu.sh/thinking/evaluation-elephant-in-the-room#evaluation-lab).
2. [Hand the task to a new agent](https://harness.dyu.sh/concepts/01-repo-as-source-of-truth#handoff-lab). Can it find your rule through `AGENTS.md`?

## § 02　Six Core Concepts

An [agent harness](concepts/06-harness-definition.md) gives a model tools, memory, and an execution loop. Harness engineering also covers how a team defines the task and checks the result. [Stanford's CS329Z lectures and assignments](thinking/cs329z-two-layers-of-harness.md) make the distinction clear. The lectures teach you to build an agent. The assignment repo shows how to check its work.

These are the six ideas I took away from OpenAI's experiment.

<details>
<summary><b>01&ensp; Repo as System of Record</b></summary>

**Can the agent find the decision you made last week?**

An agent working from a checkout can't see a decision buried in Slack, in a Google Doc, or in someone's head. Commit decisions, specs, and plans alongside the code so the agent can read them and trace what changed.

[Read the concept note →](concepts/01-repo-as-source-of-truth.md)

</details>

<details>
<summary><b>02&ensp; Map, Not Manual</b></summary>

**Use `AGENTS.md` as a table of contents.**

OpenAI's team kept the file to about 100 lines. An agent can follow the links as it needs them. Packing every rule into one file eats up the context window and makes the instructions hard to maintain or check automatically.

[Read the concept note →](concepts/00-overview.md)

</details>

<details>
<summary><b>03&ensp; Mechanical Enforcement</b></summary>

**Tell the agent how to fix the error.**

Use custom linters and structural tests to enforce project-wide rules. A lint message that explains how to fix a violation lets the agent try again without waiting for a reviewer. The agent still chooses how to implement the change.

[Read the concept note →](concepts/02-mechanical-enforcement.md)

</details>

<details>
<summary><b>04&ensp; Agent Readability</b></summary>

**Can the agent work out what the code does?**

"Boring" tools have an advantage here. Their APIs tend to be stable, with plenty of examples in the model's training data. If a dependency is hard to reason about, writing the one function you need can cost less than wrapping it. Let the agent run a separate copy of the app in each Git worktree.

[Read the concept note →](concepts/04-agent-readability.md)

</details>

<details>
<summary><b>05&ensp; Throughput Changes Merge Philosophy</b></summary>

**When does waiting cost more than a fix?**

Codex could open PRs faster than people could review them. OpenAI's team kept PRs short-lived and reran flaky tests later. On that project, fixing a mistake often cost less than holding up a merge.

[Read the concept note →](concepts/05-throughput-changes-merge.md)

</details>

<details>
<summary><b>06&ensp; Entropy Management = Garbage Collection</b></summary>

**Agents copy the bad examples, too.**

Each time an agent copies a shortcut, the cleanup gets a little bigger. OpenAI's team wrote its "golden rules" into the repo and scheduled background tasks to find violations, update quality scores, and open small PRs for the fixes.

[Read the concept note →](concepts/03-entropy-and-garbage-collection.md)

</details>

### OpenAI’s Codex Experiment in Numbers

In [OpenAI's write-up](https://openai.com/index/harness-engineering/) (February 11, 2026), Ryan Lopopolo describes what happened when his team had Codex write every line of code. The numbers below are for that project alone. The team estimated how long the same work would have taken by hand.

| Metric | OpenAI's Codex experiment |
|--------|------|
| Team size | 3 engineers initially, 7 by the time of publication |
| Time span | 5 months |
| Repository size | About 1 million lines across the application, infrastructure, tools, and documentation |
| PRs opened and merged | About 1,500 |
| PRs per engineer per day | 3.5 on average, with throughput rising as the team grew |
| Single run | The team often saw Codex spend more than 6 hours on one task |
| Development time | The team estimated about 1/10 of the time needed to write the code by hand |

## § 03　Learning Path

1. **Understand core concepts**<br>
   My 8 [concept notes](concepts/00-overview.md) cover OpenAI's experiment, control theory, and [the spec as a product](concepts/07-spec-as-product.md).

2. **Form your own opinions**<br>
   I've written 12 essays so far, including one on [which ideas are worth borrowing if you work alone](thinking/harness-for-solo-developers.md).

3. **Try a small project**<br>
   [Ralph built the word counter in four iterations](practice/01-ralph-demo/README.md). My run took 321 seconds and cost $0.31.

4. **Record what went wrong**<br>
   My first [translation retrospective](feedback/2026-04-14-translation-as-harness.md) includes an experiment. [Can a translation use the right terms and still get the meaning wrong?](https://harness.dyu.sh/feedback/2026-04-14-translation-as-harness#glossary-lab)

5. **Share the work**<br>
   The archive includes 42 professional translations, [my own synthesis](works/harness-engineering-chinese-interpretation.md), and two Chinese articles by other authors.

[Intro deck and poster](works/harness-engineering-intro-deck/) · [November 2026 cover](works/harness-engineering-intro-deck/cover.jpg) · Editable PPTD sources included

<details>
<summary><b>Repository Structure</b></summary>

The root [`AGENTS.md`](AGENTS.md) tells agents where to find the rules for each directory. An agent working on a translation would read [`works/AGENTS.md`](works/AGENTS.md) next.

```
harness-engineering/
├── README.md              ← Chinese (primary)
├── README.en.md           ← You are here
├── AGENTS.md              ← Repo navigation entry (for agents)
│
├── concepts/              # Phase 1: Concept notes (8 articles)
│   ├── 00-overview.md     #   Overview of all six concepts
│   ├── 01-repo-as-...     #   Repo as source of truth
│   ├── 02-mechanical-...  #   Mechanical enforcement
│   ├── 03-entropy-...     #   Entropy & garbage collection
│   ├── 04-agent-...       #   Agent readability
│   ├── 05-throughput-...  #   Throughput changes merge philosophy
│   ├── 06-harness-...     #   Harness definition (Fowler control-theory extension)
│   └── 07-spec-as-product.md #   Spec as product (Symphony extension)
│
├── thinking/              # Phase 2: Independent analysis (12 articles)
├── practice/              # Phase 3: Hands-on experiments (1 Ralph Demo)
├── feedback/              # Phase 4: Lessons learned (1 article)
├── works/                 # Phase 5: Shareable outputs (42 translations + 1 original + 2 external Chinese captures)
├── tools/                 # Tools that reduce the 6 complexity dimensions
├── prompts/               # Validated prompts collection
└── references/            # External resource index (85 articles with deep summaries)
```

</details>

## § 04　Research Library

I grouped the 85 articles in the [index](references/articles.md) into three tracks. The two pieces under Extended Reading are separate. Each numbered entry has its own link and a short summary, along with the author, date, and source.

| Track | Articles and starting points |
|:---|:---|
| AI-Era Harness Engineering | 81 articles · [The Codex agent loop](references/articles.md#article-39), [the origins of Ralph](references/articles.md#article-28), [LangChain's agent evaluation checklist](references/articles.md#article-10) |
| Cloud-Native Harness.io | 2 articles · The CI/CD platform's [architecture](references/articles.md#article-76) and [pipeline for RAG applications](references/articles.md#article-77) |
| Efficiency Paradox & Capability Evolution | 2 articles · [Why faster coding may not speed up delivery](references/articles.md#article-78) and [METR's revised study design](references/articles.md#article-79) |
| Extended Reading | 2 articles · [Context engineering and human–agent collaboration](references/AGENTS.md#延伸阅读) |

If you're citing an article, follow its link to the original in the [online index](https://harness.dyu.sh/references/articles). The [plain-text directory](https://harness.dyu.sh/llms.txt) links directly to the Markdown files and interactive experiments.

### Translations

You can [browse the Chinese translations by source](https://harness.dyu.sh/works/translations), including Anthropic, martinfowler.com, and LangChain. Each translation names the author and links to the original article or paper.

<details>
<summary><b>42 Chinese translations of key articles</b></summary>

| Translation | Author and source |
|:---|:---|
| ⭐ [Eight Years of Wanting](works/maganti-eight-years-building-ai-translation.md) | Lalit Maganti<br><sub>Personal blog</sub> |
| [MiniMax Code: Harness Engineering for Agent Efficiency](works/arxiv-minimax-code-translation.md) | MiniMax Code Team<br><sub>arXiv</sub> |
| [Solving Tasks or Building Spaghetti Repositories? Spaghetti<wbr>CodeBench: Benchmarking Repository Maintainability Beyond Task Completion](works/arxiv-spaghetticodebench-translation.md) | Qiliang Liang et al.<br><sub>arXiv</sub> |
| [Evaluating code review agents with ReviewBench](works/langchain-reviewbench-translation.md) | Nick Hollon<br><sub>LangChain</sub> |
| [TDD inside the agent loop - theater or actual value?](works/fowler-tdd-in-agent-loop-translation.md) | Birgitta Böckeler<br><sub>martinfowler.<wbr>com</sub> |
| [Practical Loop Engineering](works/osmani-practical-loop-engineering-translation.md) | Addy Osmani<br><sub>AddyOsmani.<wbr>com</sub> |
| [Agentic Engineering at Zalando: A Snapshot](works/zalando-agentic-engineering-translation.md) | Bartosz Ocytko<br><sub>Zalando Engineering</sub> |
| [What Is a Harness?](works/pi-what-is-a-harness-translation.md) | Earendil / Pi team<br><sub>earendil.com</sub> |
| [How Compaction Works in Pi](works/pi-compaction-translation.md) | Earendil / Pi team<br><sub>earendil.com</sub> |
| [StarHarness: Evolving Harnesses with Stratified Search](works/arxiv-starharness-translation.md) | ServiceNow / Mila et al.<br><sub>arXiv</sub> |
| [The New Rules of Context Engineering for Claude 5](works/anthropic-context-engineering-claude5-translation.md) | Thariq Shihipar<br><sub>Anthropic / Claude</sub> |
| [Better Models: Worse Tools](works/ronacher-better-models-worse-tools-translation.md) | Armin Ronacher<br><sub>Personal blog</sub> |
| [Rewriting Bun in Rust](works/bun-in-rust-translation.md) | Jarred Sumner<br><sub>Bun Blog</sub> |
| [Building a C Compiler with a Team of Parallel Claudes](works/anthropic-c-compiler-translation.md) | Nicholas Carlini<br><sub>Anthropic</sub> |
| [Scaling Long-Running Autonomous Coding](works/cursor-scaling-agents-translation.md) | Wilson Lin<br><sub>Cursor</sub> |
| [How We Contain Claude Across Products](works/anthropic-how-we-contain-translation.md) | Max McGuinness et al.<br><sub>Anthropic</sub> |
| [Harness Engineering for Self-Improvement](works/weng-harness-self-improvement-translation.md) | Lilian Weng<br><sub>Lil'Log</sub> |
| [Loop Engineering](works/osmani-loop-engineering-translation.md) | Addy Osmani<br><sub>Personal blog</sub> |
| [The Coming Loop](works/ronacher-coming-loop-translation.md) | Armin Ronacher<br><sub>Personal blog</sub> |
| [A Harness for Every Task: Dynamic Workflows](works/anthropic-dynamic-workflows-translation.md) | Thariq Shihipar et al.<br><sub>Anthropic / Claude</sub> |
| [METR: Changing Our Productivity Experiment Design](works/metr-uplift-update-translation.md) | Joel Becker et al.<br><sub>METR</sub> |
| [Inside the Scaffold](works/inside-the-scaffold-paper-translation.md) | Benjamin Rombaut<br><sub>Huawei / arXiv</sub> |
| [Meta-Harness](works/meta-harness-paper-translation.md) | Yoonho Lee et al.<br><sub>Stanford / arXiv</sub> |
| [Harness Engineering (full)](works/fowler-harness-engineering-full-translation.md) | Birgitta Böckeler<br><sub>Martin Fowler</sub> |
| [Harness Engineering (memo)](works/fowler-harness-engineering-memo-translation.md) | Birgitta Böckeler<br><sub>Martin Fowler</sub> |
| [Encoding Team Standards](works/fowler-encoding-team-standards-translation.md) | Rahul Garg<br><sub>Martin Fowler</sub> |
| [Feedback Flywheel](works/fowler-feedback-flywheel-translation.md) | Rahul Garg<br><sub>Martin Fowler</sub> |
| [Scaling Managed Agents](works/anthropic-managed-agents-translation.md) | Lance Martin et al.<br><sub>Anthropic</sub> |
| [Agent Evaluation Checklist](works/langchain-agent-evaluation-checklist-translation.md) | Victor Moreira<br><sub>LangChain</sub> |
| [Agent-driven Development](works/github-agent-driven-development-translation.md) | Tyler McGoffin<br><sub>GitHub</sub> |
| [Continual Learning](works/langchain-continual-learning-translation.md) | Harrison Chase<br><sub>LangChain</sub> |
| [Codex Orchestration Spec: Symphony](works/openai-codex-symphony-translation.md) | Kotliarskyi et al.<br><sub>OpenAI</sub> |
| [Claude Code Architecture (Reverse Engineered)](works/claude-code-architecture-reverse-translation.md) | Vikash Rungta<br><sub>Substack</sub> |
| [Maintainability Sensors for Coding Agents](works/fowler-sensors-translation.md) | Birgitta Böckeler<br><sub>Martin Fowler</sub> |
| [Structured-Prompt-Driven Development (SPDD)](works/fowler-spdd-translation.md) | Wei Zhang et al.<br><sub>Martin Fowler</sub> |
| [The Agent Development Lifecycle (ADLC)](works/langchain-adlc-translation.md) | Harrison Chase<br><sub>LangChain</sub> |
| [Interpreters in Deep Agents](works/deep-agents-interpreter-translation.md) | Hunter Lovell<br><sub>LangChain</sub> |
| [Claude Code Quality Postmortem](works/anthropic-postmortem-translation.md) | Anthropic Eng<br><sub>Anthropic</sub> |
| [Agentic Harness Engineering (paper)](works/arxiv-agentic-harness-engineering-translation.md) | Jiahang Lin et al.<br><sub>Fudan / arXiv</sub> |
| [Overeager Coding Agents (paper)](works/arxiv-overeager-coding-agents-translation.md) | Yubin Qu et al.<br><sub>arXiv</sub> |
| [How I Use AI to Code](works/chris-ai-code-translation.md) | Chris Parsons<br><sub>Personal blog</sub> |
| [How We Built LangSmith Engine](works/langsmith-engine-translation.md) | Palash Shah<br><sub>LangChain</sub> |

</details>

## § 05　Related Projects & Resources

**Same series**　I also work on [translate-book](https://github.com/deusyu/translate-book), a project for creating Chinese reading guides. See [translate.dyu.sh](https://translate.dyu.sh/).

**Source material**　Ryan Lopopolo, *Harness engineering: leveraging Codex in an agent-first world* ([OpenAI original](https://openai.com/index/harness-engineering/) · [Chinese edition](https://openai.com/zh-Hans-CN/index/harness-engineering/))

### Ralph in Practice

On each pass through [Geoffrey Huntley's Ralph loop](references/articles.md#article-28), the agent reads the task, edits the code, and checks the result. I used Ralph Orchestrator for the word counter.

| Project | How the loop works |
|---------|-------------|
| [snarktank/ralph](https://github.com/snarktank/ralph) | A Bash script starts the agent with fresh context on each pass through the product requirements. |
| [ralph-orchestrator](https://mikeyobrien.github.io/ralph-orchestrator/) | Events tell the orchestrator which role takes over next. In my run, the planner, builder, critic, and finalizer each took a turn. |
| [bmad-ralph](https://github.com/qianxiaofeng/bmad-ralph) | Combines BMAD with Ralph, runs Claude Code in parallel worktrees, and tracks state in SQLite. |

<details>
<summary><b>Ralph Tenets and Harness Engineering</b></summary>

| Ralph Tenet | Harness Engineering Concept |
|-------------|----------------------------|
| Fresh Context Is Reliability | Agent readability. The agent rereads the files on each pass. |
| Backpressure Over Prescription | Mechanical enforcement. Checks reject bad results and leave the agent free to choose the fix. |
| The Plan Is Disposable | Entropy management. The agent can write a new plan in one planning pass. |
| Disk Is State, Git Is Memory | Repo as system of record. Each run leaves files for the next one. |
| Steer With Signals, Not Scripts | Humans steer. Give the agent feedback it can act on. |
| Let Ralph Ralph | Agents execute. You can watch the loop without stepping in on every pass. |

</details>

### Community & Further Reading

- The [vibe-coding-cn archive entry](references/AGENTS.md#社区) points to a Chinese Vibe Coding community guide. The original repo link no longer works.

- In [Engineer the Harness](https://mitchellh.com/writing/my-ai-adoption-journey#step-5-engineer-the-harness), Mitchell Hashimoto describes how an agent's mistake can suggest a new rule or tool. See [entry 29](references/articles.md#article-29).

- Continuum AI's [OrcaPromptVault](https://github.com/Continuum-AI-Corp/OrcaPromptVault) archives system prompts and tool interfaces. It distinguishes what the team captured through a local proxy from what others reported. Some [capture notes](https://github.com/Continuum-AI-Corp/OrcaPromptVault/blob/main/docs/CAPTURES.md) include commands you can rerun to compare harnesses. There's also a [source index](https://github.com/Continuum-AI-Corp/OrcaPromptVault/blob/main/docs/UPSTREAM.md).

## § 06　The Repo as a Harness

> This archive is where I try out the ideas I write about.
>
> When I have a batch of articles to review, [`curate-research`](.claude/skills/curate-research/SKILL.md) gives each agent one article and its draft translation. The agents review them in parallel. I read their recommendations and decide what to include. Then `scripts/check-consistency.sh` runs C1–C15 to catch problems like a stale article count or a missing figure.
>
> That's what I mean by [the spec as a product](concepts/07-spec-as-product.md). The review instructions live in the repo, ready for the next batch.

[Awesome Harness Engineering](https://github.com/ai-boost/awesome-harness-engineering#tutorials--educational) lists this archive under Tutorials & Educational. The [maintainer](https://github.com/ai-boost/awesome-harness-engineering/pull/460#issuecomment-7096382171) singled out the translations and the way `AGENTS.md` and CI work together here.

### Development Notes

After editing either README, run `bash scripts/check-consistency.sh` from the repo root. The [script](scripts/check-consistency.sh) checks that the article and translation counts still match the files and that the Markdown tables line up.

<details>
<summary>What C1–C15 check</summary>

- **C1–C2** check that the article numbers in `references/articles.md` run from 1 to N without gaps. The total must match both README badges, the header in `prompts/deep-research-tracker.md`, and the overview in `references/AGENTS.md`.
- **C3** compares the Chinese README's counts with the Markdown files in `concepts/`, `thinking/`, and `feedback/`, excluding `AGENTS.md`.
- **C4** counts `works/*-translation.md` files and compares the total with the badges, table summaries and rows, Phase 5 counts, and the snapshot in `AGENTS.md`.
- **C5** checks that both README directory trees list all the concept notes.
- **C6** checks that the number in the "不计入 N 篇" note at the end of `references/articles.md` matches the total from C1.
- **C7** compares each track's article count with both README tables, the headings in `references/AGENTS.md`, and the figures in `prompts/deep-research-tracker.md`.
- **C8** flags a draft `01-analysis.md` that says only the abstract is available when `translate/<...>/sources/<slug>/source-full.md` already exists. Git ignores `translate/`, so CI and fresh clones skip this check.
- **C9** flags library counts in `concepts/`, `thinking/`, and `feedback/` unless the text makes clear when they applied. For current counts, link to `references/articles.md`.
- **C10** requires `sourceFigureCount` in each translation's frontmatter. It checks that the translation embeds at least that many figures and that the local image files exist. It runs offline and skips translations marked `null` when the original was unavailable for review.
- **C11** checks that each Markdown table row has as many cells as the header.
- **C12** looks for **作者：** (author) and **日期：** (date) in every numbered entry in `references/articles.md`.
- **C13** requires a `YYYY-MM-DD` date in `sourceFigureAudit` whenever a translation declares `sourceFigureCount: 0`. Reviewers check the method and conclusion against the original. See the [example in the translation guide](works/AGENTS.md#翻译).
- **C14** rejects hardcoded library counts in `index.md` and `.vitepress/`. The site builds its sidebar and homepage statistics from the files on disk using `.vitepress/sidebar.mjs`. `npm run docs:verify` checks that each primary page appears exactly once in the sidebar and rejects symlinks that could expose files outside the repository.
  - `npm run docs:build` generates the static site. The homepage, its Markdown copy and `llms-full.txt` share recommendations, summaries and reading times.
  - The build renders a 1200 × 630 sailboat card for each published page. It wraps full titles using measured text widths and adds an introduction or the first sentence of the summary when space permits. Images in `.vitepress/dist/og/` use content hashes in their filenames. The homepage image remains available at `/og.png`. npm supplies the fonts, so rendering needs no font service.
  - `npm run docs:verify:dist` checks image URLs in Open Graph, X and existing structured data, along with dimensions, content hashes and alt text.
  - The same command checks that the static HTML includes the cover, article titles and reading controls. It verifies the homepage exports and checks that each page has one Markdown copy with working links and images. It also rejects symlinks and leftover preview controls.
  - If the sailboat image fails to load, the homepage shows the rein illustration. `npm run docs:verify:rein` checks that labels clear the curve by at least 6 viewBox units, nodes sit on the curve, and labels neither overlap nor overflow the viewBox.
- **C15** checks site styles against the design tokens and breakpoints in [`DESIGN.md`](DESIGN.md). If you hardcode spacing, type sizes or corner radii, explain why on the same line. `npm run docs:verify:design` opens the built site in Chrome, checks overflow, alignment, minimum type size, touch target height and line length, and saves screenshots for review.

</details>

**Enable the optional [pre-commit hook](.githooks/pre-commit)**

```bash
git config core.hooksPath .githooks
```

The hook runs the checks when a commit touches a watched file, including the READMEs, content, translation images, site sources, and check scripts. It rejects staged symlinks anywhere in the repository.

[GitHub Actions](.github/workflows/consistency.yml) runs the same script on pull requests and pushes to `main`. The required `consistency / check` job runs independently of the local hook. See [`AGENTS.md`](AGENTS.md) for details.

## § 07　Contributing

I welcome contributions to any of these directories.

- Explain a concept I missed in `concepts/`.
- Share your take on an idea in `thinking/`.
- Write up an experiment in `practice/`.
- Recommend a source for `references/`.

### Contact

For corrections, additions, or reading suggestions, open an [issue](https://github.com/deusyu/harness-engineering/issues) or PR. You can also reach me directly.

- X (Twitter)　[@0xdeusyu](https://x.com/0xdeusyu)
- Telegram　[@DeusThink](https://t.me/DeusThink)
- Telegram Group (Chinese)　[@talkdeusyu](https://t.me/talkdeusyu)
- Telegram Channel (Chinese)　[@lovedesuyu](https://t.me/lovedesuyu)
- Email　[rainman.deus@gmail.com](mailto:rainman.deus@gmail.com)

I use the Telegram channel as a notebook while I work with AI. The group is where we discuss those notes and harness engineering.

### Support the Project

If the archive has saved you time, [sponsoring my open-source work](https://github.com/sponsors/deusyu) helps me keep it up to date, free, and open.

[![Sponsor](https://img.shields.io/github/sponsors/deusyu?label=Sponsor&logo=github)](https://github.com/sponsors/deusyu)

You can also star the repo on GitHub.

### Star History

[![Star History Chart](https://api.star-history.com/svg?repos=deusyu/harness-engineering&type=Date)](https://star-history.com/#deusyu/harness-engineering&Date)

[MIT License](LICENSE)
