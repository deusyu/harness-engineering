[中文](README.md) | English

![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Articles](https://img.shields.io/badge/articles-85-green)
![Translations](https://img.shields.io/badge/translations-42-orange)
[![Read online](https://img.shields.io/badge/read%20online-harness.dyu.sh-c2481d)](https://harness.dyu.sh)
[![Mentioned in Awesome](https://img.shields.io/badge/mentioned%20in-awesome-fc60a8?logo=awesomelists)](https://github.com/ai-boost/awesome-harness-engineering#tutorials--educational)

# Harness Engineering Study Guide

> A deep-dive learning archive on Harness Engineering — from concept to practice

**Seven tests passed. How many lines are in the file?** I asked Ralph and Claude Code to build a word counter. Remove the final newline from a two-line sample and the original counts one line. A second implementation counts two. Both pass all seven tests reconstructed from the experiment log.

[Write the eighth test in 30 seconds](https://harness.dyu.sh/en/thinking/evaluation-elephant-in-the-room#evaluation-lab) to decide what counts as a line, or [follow Ralph through four iterations](en/practice/01-ralph-demo/README.md).

**This archive is itself a worked example of harness engineering**: every directory has an `AGENTS.md` as its map, and the C1–C15 mechanical checks in [`scripts/check-consistency.sh`](scripts/check-consistency.sh) are enforced by a pre-commit hook and CI (`consistency / check`).

Listed in [awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering#tutorials--educational) under Tutorials & Educational — [maintainer's note](https://github.com/ai-boost/awesome-harness-engineering/pull/460#issuecomment-7096382171): "The translations archive plus the repo's own AGENTS.md/CI consistency checks make it a solid worked example for the section."

[![Harness Engineering — humans steer, agents execute (intro deck cover, 2026-11 snapshot)](works/harness-engineering-intro-deck/cover.jpg)](works/harness-engineering-intro-deck/)

<p align="center"><sub>Cover from the repo's own <a href="works/harness-engineering-intro-deck/">intro deck + poster</a> — generated with the open-kimi-ppt skill; editable PPTD sources live in this repo</sub></p>

## Introduction

This is an evolving learning project. **Harness Engineering** is an engineering paradigm proposed by OpenAI in February 2026: engineers stop writing code and instead design environments, clarify intent, and build feedback loops so AI agents can work reliably.

> **Humans steer. Agents execute.**

This repository documents the full learning journey — from reading the original article, breaking down concepts, forming independent thoughts, hands-on experiments, to producing shareable work. We hope it helps others exploring AI-native engineering.

Source: [OpenAI — Harness Engineering: Harnessing Codex in an Agent-First World](https://openai.com/zh-Hans-CN/index/harness-engineering/)

> **Note:** The insights shared here are not universally applicable. Please adapt them to your own context.

## ⚡ In One Sentence

```
Traditional:          Humans write code → Machines run code
Harness Engineering:  Humans design constraints → Agents write code → Machines run code
```

The core shift: **an engineer's output moves from code to constraint systems** — AGENTS.md, architecture rules, custom linters, and feedback loops.

For example, if a translation links to a local image, [C10](scripts/check-consistency.sh#L357-L421) checks that the file is in the repo.

<p align="center">
  <a href="https://harness.dyu.sh/en/concepts/00-overview#c10">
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

[Try the demo →](https://harness.dyu.sh/en/concepts/00-overview#c10) · [Still image](assets/readme/c10-en-light.png)

## 🧭 Six Core Concepts

<details>
<summary><b>1. Repo as System of Record</b> — If it's not in the repo, it doesn't exist for the agent</summary>

Slack threads, Google Docs, knowledge in people's heads = invisible to the agent. All decisions, specs, and plans must be committed as versioned artifacts.

→ See [concepts/01-repo-as-source-of-truth.md](concepts/01-repo-as-source-of-truth.md)
</details>

<details>
<summary><b>2. Map, Not Manual</b> — AGENTS.md is a table of contents, not an encyclopedia</summary>

A ~100-line entry file pointing to deeper docs. Progressive disclosure: the agent starts from a small, stable entry point and is guided where to look next. Three ways a giant instruction file fails: crowds out context, impossible to maintain, can't be mechanically verified.

→ See [concepts/00-overview.md](concepts/00-overview.md)
</details>

<details>
<summary><b>3. Mechanical Enforcement</b> — Docs rot; lint rules don't</summary>

Custom linters + structural tests = invariant guardians. Lint error messages embed fix instructions so agents can self-correct. Enforce boundaries centrally, allow autonomy locally.

→ See [concepts/02-mechanical-enforcement.md](concepts/02-mechanical-enforcement.md)
</details>

<details>
<summary><b>4. Agent Readability</b> — Optimize for the agent's ability to reason</summary>

Prefer "boring" technologies (stable APIs, well-represented in training data). Sometimes re-implementing a focused subset is cheaper than wrapping opaque upstream behavior. Make the app launchable per git worktree.

→ See [concepts/04-agent-readability.md](concepts/04-agent-readability.md)
</details>

<details>
<summary><b>5. Throughput Changes Merge Philosophy</b> — Correction is cheap; waiting is expensive</summary>

Short PR lifecycles. Flaky tests resolved by re-runs rather than blocking indefinitely. In a system where agent throughput far exceeds human attention, this is usually the right call.

→ See [concepts/05-throughput-changes-merge.md](concepts/05-throughput-changes-merge.md)
</details>

<details>
<summary><b>6. Entropy Management = Garbage Collection</b> — Tech debt is a high-interest loan</summary>

Agents reproduce existing patterns in the repo — including bad ones. Codify "golden rules" into the repo. Run periodic background tasks to scan for drift, update quality scores, and open targeted refactoring PRs.

→ See [concepts/03-entropy-and-garbage-collection.md](concepts/03-entropy-and-garbage-collection.md)
</details>

## 🔑 Key Data Points

| Metric | Data |
|--------|------|
| Team size | 3 → 7 engineers |
| Time span | 5 months |
| Codebase | ~1 million lines |
| PRs merged | ~1,500 |
| PRs per engineer per day | 3.5 (still growing after scaling) |
| Single run duration | 6+ hours (often during human sleep) |
| Efficiency estimate | ~1/10 of manual coding time |

## 📂 Repository Structure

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
├── practice/              # Phase 3: Practice (Ralph demo and diagram repair)
├── feedback/              # Phase 4: Lessons learned (1 article)
├── works/                 # Phase 5: Shareable outputs (42 translations + 1 original + 2 external Chinese captures)
├── tools/                 # Tools that reduce the 6 complexity dimensions
├── prompts/               # Validated prompts collection
└── references/            # External resource index (85 articles with deep summaries)
```

Each subdirectory has its own `AGENTS.md` explaining its purpose and conventions — a direct practice of the "progressive disclosure" principle from the original article.

## 🚀 Learning Path

- [x] **Phase 1: Understand core concepts** — 8 concept notes covering OpenAI's six concepts + Fowler's control-theory extension + Symphony's spec-as-product
- [x] **Phase 2: Form your own opinions** — 12 independent analyses (ongoing)
- [x] **Phase 3: Pick a small project to practice** — [Ralph demo](en/practice/01-ralph-demo/README.md) (321s, $0.31) and [the diagram fix](en/practice/02-rein-labels/README.md)
- [x] **Phase 4: Record feedback & iterations** — 1 article (ongoing)
- [x] **Phase 5: Produce shareable work** — 42 professional translations + 1 original synthesis + 2 external Chinese captures

## 📚 Research Library

85 articles across three knowledge tracks + 2 extended readings:

| Track | Coverage | Perspectives |
|-------|----------|-------------|
| AI-Era Harness Engineering | 81 articles | OpenAI → Fowler → Anthropic → LangChain → Stanford → Claude Code reverse engineering & source leak → Subagent runtime → Sensors/SPDD/ADLC → Out-of-scope, safety auditing & quality postmortems → Evaluation trilogy → Dynamic workflows → Origins (Ralph / Hashimoto) & discipline synthesis → Codex harness anatomy → Loop Engineering trilogy → Self-evolving harnesses & RSI → Formal verification → Multi-agent scaling (Cursor / C compiler) → Official containment & evals methodology → Behavior maps / DSLs / local models / outer-loop accountability → industrial-scale mechanical porting (Bun) & harness-model co-evolution (HarnessX) → long-running harness foundations & eval-environment confounders (Anthropic backfill) → harness operations metrics & reward hacking (Cursor backfill) → tool schemas are not neutral → the software-factory debate (Dex Horthy / Osmani) → agent-swarm cost economics → deleting 80% of the system prompt → a code-review-sensor benchmark (ReviewBench) → empirical refutation of TDD-as-process (Böckeler) → practical loop engineering (Osmani) → an org-scale adoption snapshot (Zalando) → open neutral harnesses & white-box compaction (Pi duo) → frozen-artifact cross-model transfer (StarHarness) → process adherence (AdhereBench) → resource costs (MiniMax Code) → downstream maintenance (SpaghettiCodeBench) → async safety (vHarness) → trajectory evaluation and CLI design (LangChain) |
| Cloud-Native Harness.io | 2 articles | CI/CD platform architecture (same name, different meaning) |
| Efficiency Paradox & Capability Evolution | 2 articles | YDD systematic teardown + METR follow-up (measurement-methodology crisis) |
| Extended Reading | 2 articles | Context Engineering, Human-Agent collaboration |

See [references/articles.md](references/articles.md) — each article includes core thesis, key data, and cross-article connections.

## 📖 Translations

<details>
<summary><b>42 Chinese translations of key articles</b> (click to expand)</summary>

| Translation | Original Author | Source |
|-------------|----------------|--------|
| ⭐ [Eight Years of Wanting](works/maganti-eight-years-building-ai-translation.md) | Lalit Maganti | Personal blog |
| [MiniMax Code: Harness Engineering for Agent Efficiency](works/arxiv-minimax-code-translation.md) | MiniMax Code Team | arXiv |
| [Solving Tasks or Building Spaghetti Repositories? SpaghettiCodeBench: Benchmarking Repository Maintainability Beyond Task Completion](works/arxiv-spaghetticodebench-translation.md) | Qiliang Liang et al. | arXiv |
| [Evaluating code review agents with ReviewBench](works/langchain-reviewbench-translation.md) | Nick Hollon | LangChain |
| [TDD inside the agent loop - theater or actual value?](works/fowler-tdd-in-agent-loop-translation.md) | Birgitta Böckeler | martinfowler.com |
| [Practical Loop Engineering](works/osmani-practical-loop-engineering-translation.md) | Addy Osmani | AddyOsmani.com |
| [Agentic Engineering at Zalando: A Snapshot](works/zalando-agentic-engineering-translation.md) | Bartosz Ocytko | Zalando Engineering |
| [What Is a Harness?](works/pi-what-is-a-harness-translation.md) | Earendil / Pi team | earendil.com |
| [How Compaction Works in Pi](works/pi-compaction-translation.md) | Earendil / Pi team | earendil.com |
| [StarHarness: Evolving Harnesses with Stratified Search](works/arxiv-starharness-translation.md) | ServiceNow / Mila et al. | arXiv |
| [The New Rules of Context Engineering for Claude 5](works/anthropic-context-engineering-claude5-translation.md) | Thariq Shihipar | Anthropic / Claude |
| [Better Models: Worse Tools](works/ronacher-better-models-worse-tools-translation.md) | Armin Ronacher | Personal blog |
| [Rewriting Bun in Rust](works/bun-in-rust-translation.md) | Jarred Sumner | Bun Blog |
| [Building a C Compiler with a Team of Parallel Claudes](works/anthropic-c-compiler-translation.md) | Nicholas Carlini | Anthropic |
| [Scaling Long-Running Autonomous Coding](works/cursor-scaling-agents-translation.md) | Wilson Lin | Cursor |
| [How We Contain Claude Across Products](works/anthropic-how-we-contain-translation.md) | Max McGuinness et al. | Anthropic |
| [Harness Engineering for Self-Improvement](works/weng-harness-self-improvement-translation.md) | Lilian Weng | Lil'Log |
| [Loop Engineering](works/osmani-loop-engineering-translation.md) | Addy Osmani | Personal blog |
| [The Coming Loop](works/ronacher-coming-loop-translation.md) | Armin Ronacher | Personal blog |
| [A Harness for Every Task: Dynamic Workflows](works/anthropic-dynamic-workflows-translation.md) | Thariq Shihipar et al. | Anthropic / Claude |
| [METR: Changing Our Productivity Experiment Design](works/metr-uplift-update-translation.md) | Joel Becker et al. | METR |
| [Inside the Scaffold](works/inside-the-scaffold-paper-translation.md) | Benjamin Rombaut | Huawei / arXiv |
| [Meta-Harness](works/meta-harness-paper-translation.md) | Yoonho Lee et al. | Stanford / arXiv |
| [Harness Engineering (full)](works/fowler-harness-engineering-full-translation.md) | Birgitta Böckeler | Martin Fowler |
| [Harness Engineering (memo)](works/fowler-harness-engineering-memo-translation.md) | Birgitta Böckeler | Martin Fowler |
| [Encoding Team Standards](works/fowler-encoding-team-standards-translation.md) | Rahul Garg | Martin Fowler |
| [Feedback Flywheel](works/fowler-feedback-flywheel-translation.md) | Rahul Garg | Martin Fowler |
| [Scaling Managed Agents](works/anthropic-managed-agents-translation.md) | Lance Martin et al. | Anthropic |
| [Agent Evaluation Checklist](works/langchain-agent-evaluation-checklist-translation.md) | Victor Moreira | LangChain |
| [Agent-driven Development](works/github-agent-driven-development-translation.md) | Tyler McGoffin | GitHub |
| [Continual Learning](works/langchain-continual-learning-translation.md) | Harrison Chase | LangChain |
| [Codex Orchestration Spec: Symphony](works/openai-codex-symphony-translation.md) | Kotliarskyi et al. | OpenAI |
| [Claude Code Architecture (Reverse Engineered)](works/claude-code-architecture-reverse-translation.md) | Vikash Rungta | Substack |
| [Maintainability Sensors for Coding Agents](works/fowler-sensors-translation.md) | Birgitta Böckeler | Martin Fowler |
| [Structured-Prompt-Driven Development (SPDD)](works/fowler-spdd-translation.md) | Wei Zhang et al. | Martin Fowler |
| [The Agent Development Lifecycle (ADLC)](works/langchain-adlc-translation.md) | Harrison Chase | LangChain |
| [Interpreters in Deep Agents](works/deep-agents-interpreter-translation.md) | Hunter Lovell | LangChain |
| [Claude Code Quality Postmortem](works/anthropic-postmortem-translation.md) | Anthropic Eng | Anthropic |
| [Agentic Harness Engineering (paper)](works/arxiv-agentic-harness-engineering-translation.md) | Jiahang Lin et al. | Fudan / arXiv |
| [Overeager Coding Agents (paper)](works/arxiv-overeager-coding-agents-translation.md) | Yubin Qu et al. | arXiv |
| [How I Use AI to Code](works/chris-ai-code-translation.md) | Chris Parsons | Personal blog |
| [How We Built LangSmith Engine](works/langsmith-engine-translation.md) | Palash Shah | LangChain |

</details>

## 🔗 Related Projects & Resources

### Same Series

- [translate-book](https://github.com/deusyu/translate-book) (project page: [translate.dyu.sh](https://translate.dyu.sh/)) — a Chinese reading-guide project by the same author

### Source Material

| Resource | Description |
|----------|-------------|
| [OpenAI Original Article](https://openai.com/zh-Hans-CN/index/harness-engineering/) | The full Harness Engineering exposition |

### Ralph Series — Harness Engineering in Practice

The "Ralph Wiggum Loop" is the core implementation pattern of Harness Engineering: agents work autonomously in a loop until the task is complete.

| Project | Stars | Description |
|---------|-------|-------------|
| [snarktank/ralph](https://github.com/snarktank/ralph) | 13.6k | Original Ralph: bash script that repeatedly spawns AI with fresh context until all PRD items pass. 6 core tenets |
| [ralph-orchestrator](https://mikeyobrien.github.io/ralph-orchestrator/) | 2.3k | Rust evolution: Hat-based personas + event-driven coordination + multi-backend (Claude/Kiro/Gemini/Codex) + backpressure gates + persistent memory |
| [bmad-ralph](https://github.com/qianxiaofeng/bmad-ralph) | 2 | BMAD method + Ralph: parallel Claude Code worktrees + three-layer self-healing (retry → restart → diagnose) + SQLite state machine |

### Ralph Tenets ↔ Harness Engineering Mapping

| Ralph Tenet | Harness Engineering Concept |
|-------------|----------------------------|
| Fresh Context Is Reliability | Agent Readability — re-read everything each iteration |
| Backpressure Over Prescription | Mechanical Enforcement — don't prescribe how; gate bad output |
| The Plan Is Disposable | Entropy Management — regeneration costs one planning loop |
| Disk Is State, Git Is Memory | Repo as System of Record — files are the handoff mechanism |
| Steer With Signals, Not Scripts | Humans Steer — add signs, not scripts |
| Let Ralph Ralph | Agents Execute — sit on the loop, not in it |

### Community & Extended

| Resource | Description |
|----------|-------------|
| [vibe-coding-cn](https://github.com/tukuaiai/vibe-coding-cn) | Chinese Vibe Coding community guide |
| [Mitchell Hashimoto: Engineer the Harness](https://mitchellh.com/writing/my-ai-adoption-journey#step-5-engineer-the-harness) | Where "harness engineering" got its name (now indexed as article #29 in references/articles.md) |
| [OrcaPromptVault](https://github.com/Continuum-AI-Corp/OrcaPromptVault) | Third-party archive maintained by Continuum AI, distinguishing local-proxy captures from inherited reported material. Some capture entries include reproduction commands, for comparing harness prompts and tool interfaces ([capture notes](https://github.com/Continuum-AI-Corp/OrcaPromptVault/blob/main/docs/CAPTURES.md), [source index](https://github.com/Continuum-AI-Corp/OrcaPromptVault/blob/main/docs/UPSTREAM.md)). |

## 🛠️ Development Notes

The repo ships with a consistency checker, `scripts/check-consistency.sh`, guarding against count and fidelity drift across fifteen layers of checks:

- **C1-C2** — `references/articles.md` article count + its 4 downstream claim sites (README × 2 badges, `prompts/deep-research-tracker.md` header, `references/AGENTS.md` overview)
- **C3** — actual `*.md` file counts in `concepts/` / `thinking/` / `feedback/` match the README "X 篇" claims
- **C4** — `works/*-translation.md` file count matches every translation-count claim (badges, table summaries, Phase 5 mentions, AGENTS snapshot, table row counts)
- **C5** — the README structure tree lists every single `concepts/*.md` file
- **C6** — the "不计入 N 篇" exclusion note at the end of `references/articles.md` matches the C1 authority count
- **C7** — per-track counts (Track 1/2/3) stay consistent across their 4 downstream claim sites (README research-library tables × 2, `references/AGENTS.md` track headings, `prompts/deep-research-tracker.md` track lines)
- **C8** — local translation-pipeline guard: once `translate/<...>/sources/<slug>/source-full.md` is captured, the matching `01-analysis.md` may no longer claim "abstract-only / fetch full text later". `translate/` is gitignored, so this auto-SKIPs on CI and clean clones
- **C9** — authored prose in `concepts/` / `thinking/` / `feedback/` must not restate library counts ("N articles / N translations") as live facts; historical mentions must carry a dated-snapshot qualifier, otherwise drop the number and link `references/articles.md`
- **C10** — figure fidelity (purely local, zero network): every translation's frontmatter must declare `sourceFigureCount`, the body must embed at least that many images, and every local embed path must exist on disk (`null` = source unavailable / unaudited → SKIP)
- **C11** — markdown table shape: in the checked files, every table row must carry the same cell count as its header
- **C12** — every numbered entry in `references/articles.md` must carry the **作者：** and **日期：** fields
- **C13** — zero-figure claims need an audit trail. C10 can only falsify OVER-claiming, so `sourceFigureCount: 0` is unfalsifiable locally — that hole shipped a false 0 on 2026-07-27 (the source had 4 body figures). Any translation claiming 0 must therefore also carry `sourceFigureAudit` containing a `YYYY-MM-DD` date, stating how the claim was verified
- **C14** — The docs site builds its sidebar and homepage statistics from the filesystem via `.vitepress/sidebar.mjs`. Do not hardcode library counts in `index.md` or `.vitepress/`. `npm run docs:verify` checks that each primary page appears exactly once in the sidebar and rejects symlinks that could expose files outside the repository.
  - `npm run docs:build` generates the static site. The homepage, its Markdown copy and `llms-full.txt` share recommendations, summaries and reading times.
  - The build renders a 1200 × 630 sailboat card for each published page. It wraps full titles using measured text widths and adds an introduction or the first sentence of the summary when space permits. Images in `.vitepress/dist/og/` use content hashes in their filenames. The homepage image remains available at `/og.png`. npm supplies the fonts, so rendering needs no font service.
  - `npm run docs:verify:dist` also checks image URLs in Open Graph, X and existing structured data, plus dimensions, content hashes and alt text.
  - `npm run docs:verify:dist` checks that the cover, article titles and reading controls render in static HTML. It checks homepage exports, one Markdown copy per page, working links and images in those copies, and the absence of symlinks and preview controls.
  - If the sailboat image fails to load, the homepage shows the rein illustration. `npm run docs:verify:rein` checks that labels clear the curve by at least 6 viewBox units, nodes sit on the curve, and labels neither overlap nor overflow the viewBox.
- **C15** — Site styles use only the design tokens and breakpoints defined in [`DESIGN.md`](DESIGN.md). Hard-coded spacing, type sizes and corner radii fail the check; exceptions need a reason on the same line. `npm run docs:verify:design` opens the built site in Chrome, checks overflow, alignment, minimum type size, touch height and line length, and saves screenshots for review.

**Enable the pre-commit hook after first clone:**

```bash
git config core.hooksPath .githooks
```

Once enabled, every commit touching the README, `AGENTS.md`, `references/articles.md`, `references/AGENTS.md`, `index.md`, `.vitepress/`, `DESIGN.md`, `scripts/check-consistency.sh`, the C15 checker and its baseline, or any `*.md` (nested included) under `concepts/` / `thinking/` / `feedback/` / `works/` / `practice/` / `tools/` / `prompts/` runs the checks automatically; staging a symlink at any path is rejected outright (the repo-wide C14 ban, judged on the staged state). Unrelated commits are left alone.

**Run manually:** `bash scripts/check-consistency.sh`

**CI backstop:** even without the local hook, GitHub Actions (`.github/workflows/consistency.yml`) runs the same script on every push / PR (no path filters, so the branch-protection required check always gets reported). The local hook is fast feedback during development; CI is the actual merge gate.

See the "机械化检查" section of the root `AGENTS.md` for details.

## 🪞 The repo is its own harness (self-reference)

> This archive now curates itself.
>
> Bringing in outside research no longer runs on vibes — it follows a pipeline frozen into a skill, [`curate-research`](.claude/skills/curate-research/SKILL.md): review is automated by parallel agents (the feedback loop), `scripts/check-consistency.sh` keeps counts and fidelity from drifting via C1–C15 (the mechanical rail), and whether something gets in is always a human gate (humans steer, agents execute).
>
> So the constraints themselves became the product — exactly what [concepts/07-spec-as-product.md](concepts/07-spec-as-product.md) argues, except this time the subject is the repo itself.

## 🤝 Contributing

Contributions via Issues and PRs are welcome:
- Add concept notes (`concepts/` has gaps to fill)
- Share your independent thinking (`thinking/`)
- Contribute practice cases (`practice/`)
- Recommend related resources (`references/`)

## 📞 Contact

For corrections, additions, or resource suggestions, please open an [issue](https://github.com/deusyu/harness-engineering/issues) or PR as described above. For discussion or anything else, you can reach me here:

| Channel | Link |
|---------|------|
| X (Twitter) | [@0xdeusyu](https://x.com/0xdeusyu) |
| Telegram | [@DeusThink](https://t.me/DeusThink) |
| Telegram Group (Chinese) | [@talkdeusyu](https://t.me/talkdeusyu) |
| Telegram Channel (Chinese) | [@lovedesuyu](https://t.me/lovedesuyu) |
| Email | [rainman.deus@gmail.com](mailto:rainman.deus@gmail.com) |

The channel is my running log of thinking alongside AI; the group is its discussion space, and Harness Engineering discussion is welcome there too.

## Star History

If you find this project helpful, please consider giving it a Star ⭐!

[![Star History Chart](https://api.star-history.com/svg?repos=deusyu/harness-engineering&type=Date)](https://star-history.com/#deusyu/harness-engineering&Date)

## 💛 Sponsor

If this learning archive has saved you time, consider [sponsoring my open-source work](https://github.com/sponsors/deusyu) — your support keeps it updated, free, and open.

[![Sponsor](https://img.shields.io/github/sponsors/deusyu?label=Sponsor&logo=github)](https://github.com/sponsors/deusyu)

## 📄 License

MIT
