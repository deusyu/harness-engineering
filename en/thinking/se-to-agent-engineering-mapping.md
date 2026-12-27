---
description: "An 18-row comparison of software and agent engineering distinguishes who acts, where judgment sits, and which practices may outlive the next model upgrade."
sourceHash: "82ecf87d64667f5a56f3fb21caaafdcc3c089318f0cbcefecd9759930bd895ed"
---

# From software engineering to agent engineering

> I started with a 15-row comparison I jotted down on July 22, 2026, reproduced below in its original form. Here I treat the table as a testable proposition and check it row by row against [the literature in this repository (in Chinese)](../../references/articles.md). That led to three corrections. I had conflated three different actors and roles, left out three rows, and missed two shifts in meaning. The table also needs a date stamp.
>
> July 22, 2026

---

## The original table, unchanged since July 22, 2026

| Traditional software engineering | AI agent / LLM engineering |
|---|---|
| Stakeholder communication, clarifying requirements | User intent, system prompt, task context, human in the loop |
| User stories, functional and nonfunctional requirements | Task goals, behavioral boundaries, output schema, quality/time/cost (Q/T/C) constraints |
| Architectural principles, modularization, separation of concerns | Separate data, control, and feedback flows. Layer prompts, context, plans, tools, and hooks. |
| Data management, persistence, data architecture | Retrieval / RAG, short- and long-term memory, knowledge bases, caching and invalidation, assembling context |
| Coding standards, team conventions | AGENTS.md, CLAUDE.md, system prompts, skills, templates |
| Version control, configuration management, dependency locking | Version prompts, context, and skills. Pin model versions. Lock tools and dependencies. Keep a baseline to roll back to. |
| Technical proposals, task decomposition, design reviews | Plan-before-Act, dependencies between steps, fallbacks, abort conditions |
| Writing and changing code | Incremental edits with diffs and patches, atomic tool calls, control over the size of changes, traceable intent behind edits |
| Least privilege, change control, security review | Tool allowlists, classifying side effects, pre-hooks, human approval |
| Acceptance criteria, Definition of Done | success_criteria, quality thresholds, stopping conditions |
| Unit tests, integration tests, static analysis, CI gates | Post-hooks, test suites, linters, schema validation, golden sets |
| Code review, QA, acceptance review | Semantic evaluation, LLM-as-judge, human on the loop, escalation mechanisms |
| Deployment, releases, staged rollouts, rollbacks | Ship prompt and model changes, canaries and A/B tests, shadow traffic, one-click rollback |
| Logging, monitoring, tracing, SRE | Structured logs, metrics, traces, online evaluation, distribution drift detection |
| Retrospectives, root cause analysis, continuous improvement | Attribution, ablation studies, trace replay, skill updates |

The implicit proposition is that **AI agent engineering maps isomorphically onto traditional software engineering activities**. Every traditional activity has a counterpart in the age of agents. The broad idea holds up, as the references for each row below show. The word “isomorphic” needs three corrections.

---

## First correction. The right column mixes three levels

In the left column a person always does the work. The right column overlays three tables. Using the inner and outer loops in #55 and the distinction between being in and on the loop in Fowler's *Humans and Agents*, I get three levels.

- **① What people do to direct an agent** (inputs and constraint design in the outer loop). This includes intent, schemas, AGENTS.md, allowlists, and success_criteria.
- **② What the agent does itself** (execution in the inner loop). This includes Plan-before-Act, diff/patch edits, and self-correction using sensors inside the loop.
- **③ What people do to the human–agent system** (accountability and operations in the outer loop). This includes staged rollouts, observability, attribution, and skill updates.

The clearest giveaway is the row mapping “writing and changing code” to “incremental edits with diffs and patches.” On the left, a human writes code. On the right, an agent edits code. **The actor has changed.** The row-by-row format makes it look like a new way to do the same job. What the table actually records is the shift described in #1, #55, and #56. **People move up a level, from performing these activities to designing the systems in which agents perform them.**

The original table did get one distinction right intuitively. It placed a human **in** the loop for requirements and **on** the loop for acceptance. Those two prepositions mark the boundary between ① and ③.

---

## Second correction. Three missing rows

The original table missed three recurring themes in the library. Two of them happen to be among the areas where the shift in thinking is greatest.

| Traditional software engineering | AI agent / LLM engineering | Level | Evidence |
|---|---|---|---|
| Refactoring and paying down technical debt | Manage entropy through garbage collection. Background agents scan for drift, update quality scores, and open refactoring PRs. **Prune the harness itself** by asking “what can I stop doing?” | ③ | Concept 6 in #1, #6, and harness gardening in [observation 1](cross-article-insights.md) |
| Branching strategy, parallel teamwork, merge process | Multi-agent orchestration (planner/worker/judge), worktree isolation, task locks, optimistic concurrency. **Throughput changes merge decisions** when fixes cost less than waiting. | ①③ | Concept 5 in #1, #48, #49, #56 |
| Projects spanning months (the implicit time dimension on the left) | Sessions as event logs, snapshots and checkpoint recovery, progress files, handoffs across sessions, rebuilding the environment with init.sh | ① | Brain/hands/session in #7, Osmani's three walls (watchlist), OpenAI Agents SDK (watchlist) |

The third row deserves a closer look. Almost all the terms in the original right column describe **mechanisms inside a single session**. Think pre- and post-hooks, tool calls, and assembling context. Yet the biggest common theme across official releases in the first half of 2026 was persistence across sessions. The model remembers the transcript. The harness has to remember the truth. The left column takes it for granted that a project can last several months. The right column needs to make that explicit.

---

## Third correction. Two shifts in meaning

**Version pinning reverses the direction of risk.** A traditional dependency lock can leave you vulnerable when you go too long without upgrading. Pinning a model also freezes the assumptions in the harness that compensate for that model's shortcomings. When you upgrade, those compensations turn into dead weight. The way Opus 4.5 made context resets obsolete in #6 is a textbook example. The circular dependency in [observation 3](cross-article-insights.md) explains the mechanism. The mapping holds, but the failure modes are **mirror images**. One side worries about keeping the lock too long. The other worries about the day the lock comes off.

**The table flattens evaluation into two ordinary activities.** The original maps testing to post-hooks and golden sets, then review to LLM-as-judge. Every row carries the same visual weight. Yet the evaluation trilogy (#34/#35/#38), #47, and #56 all suggest that evaluation has **changed status** in the age of agents. It sets the upper limit on the autonomy you can grant across the pipeline. In the Bun case, the whole method rested on a language-independent test suite with over a million assertions ([my note on fixing the process](fix-the-process-not-the-code.md)). I've [argued elsewhere](evaluation-elephant-in-the-room.md) that verifying behavioral correctness is the system's Achilles' heel. A row-by-row format can't convey that this one row determines how much autonomy you can grant in every other row.

---

## The revised table with 18 rows, levels, and sources

| # | Traditional software engineering | AI agent / LLM engineering | Level | Key evidence |
|---|---|---|---|---|
| 1 | Stakeholder communication, clarifying requirements | User intent, system prompt, task context, human in the loop | ① | SPDD in #20, SPEC.md in #16 |
| 2 | User stories, functional and nonfunctional requirements | Task goals, behavioral boundaries, output schema, quality/time/cost (Q/T/C) constraints | ① | Measuring boundary violations in #25, usage governance in #43 |
| 3 | Architectural principles, modularization, separation of concerns | Separate data, control, and feedback flows. Layer prompts, context, plans, tools, and hooks. | ① | My own mapping. Checking against the nine dimensions (D1–D9) in #57 reveals two omissions, the execution environment and the training bridge. |
| 4 | Data management, persistence, data architecture | Retrieval/RAG, short- and long-term memory, knowledge bases, caching and invalidation, context assembly | ①② | Interpreter in #22, prompt caching in #39 |
| 5 | Coding standards, team conventions | AGENTS.md, CLAUDE.md, skills, templates | ① | Concept 2 in #1, #8 |
| 6 | Version control, configuration management, dependency locking | Version prompts and skills, pin models ⚠, keep a baseline for rollback | ①③ | #23. ⚠ Risk runs in the opposite direction (third correction). |
| 7 | Technical proposals, task decomposition, design reviews | Plan-before-Act 🕐, dependencies between steps, fallbacks, abort conditions | ② | #4. 🕐 The cell most likely to change (see the date caveat below). |
| 8 | Writing and changing code | Incremental diff/patch edits, atomic tool calls, traceable intent behind edits | ② | Tool primitives in #17/#30, #13 |
| 9 | Least privilege, change control, security review | Tool allowlists (granting capabilities), classifying side effects, pre-hooks, human approval | ① | #50, #33, claude-code-harness R01–R13 |
| 10 | Acceptance criteria, Definition of Done | success_criteria, quality thresholds, stopping conditions, sprint contracts | ① | Negotiating contracts in #4, independent stopping decisions for `/goal` in #43 |
| 11 | Unit tests, integration tests, static analysis, CI gates | Post-hooks, test suites, linters, schema validation, golden sets ⚠ | ② (people design these, the loop runs them automatically) | Computational sensors in #2, #19. ⚠ Change of status (third correction). |
| 12 | Code review, QA, acceptance review | Adversarial review (separate incentives), LLM-as-judge, human on the loop, escalation | ③ | Separate implementers and reviewers in #56, #19 |
| 13 | Deployment, releases, staged rollouts, rollbacks | Ship prompt and model changes, canaries and A/B tests, shadow traffic, one-click rollback | ③ | Firsthand counterexample in #23 |
| 14 | Logging, monitoring, tracing, SRE | Structured logs, metrics, traces, online evaluation, drift detection | ③ | Three pillars in #24, #27 |
| 15 | Retrospectives, root cause analysis, continuous improvement | Attribution, ablation studies, trace replay, skill updates | ③ | Flywheel in #9, #15, capturing the result as a skill in #36 |
| 16 | Refactoring, paying down technical debt | Manage entropy through garbage collection and prune the harness itself | ③ | Concept 6 in #1, #6 |
| 17 | Branching strategy, parallel teamwork | Multi-agent orchestration, worktree isolation, throughput changing merge decisions | ①③ | Concept 5 in #1, #48, #49, #56 |
| 18 | Projects spanning months | Session event logs, resuming from snapshots, progress files, handoffs across sessions | ① | #7, Osmani's three walls (watchlist) |

---

## Why the date of this snapshot matters

The left column has been stable for fifty years. By the estimate in observation 1, the right column has a half-life of one model generation. Every entry on the right deserves the same question. **Is this a structural correspondence or a temporary workaround for a limitation of the current model?**

- Some cells have already changed. Context resets disappeared after Opus 4.5 (#6). Boris Cherny himself has given up starting in plan mode (see the watchlist).
- Other cells are probably structural. Allowlists and classes of side effects preserve security boundaries that smarter models won't make redundant (#50). Evaluation assets (#47) and session persistence (#7) seem likely to last too.
- One cell remains open. Plan-before-Act in row 7 is among the first candidates named in #45's prediction that models will eventually internalize harness capabilities.

The best use of this table is to **review it with every model generation**. Which cells should go because the workaround has outlived its purpose? Which should we add because a new weakness needs compensation? Which stay exactly where they are because they're structural? That last subset gives us the real foundations of AI agent engineering as a discipline.

---

## Open questions

1. **Is the left column complete?** I checked the right side of row 3 against the nine dimensions in #57. I still owe the left column an equivalent check. Run through the SWEBOK knowledge areas and look for missing activities. Configuration audits? Usability engineering?
2. **Can we quantify the distribution of roles?** Will the proportions of rows in ①, ②, and ③ shift with model capability? If #45's prediction holds, models will absorb activities in ② and the share of ③ will rise. The shape of the table itself might measure how the paradigm evolves.
3. **Should this become a standalone piece?** If I label each cell structural or compensatory and keep a record of my review at each model generation, this might merit a second original article in works/. For now I'll keep it here and see if it survives the next generation.
