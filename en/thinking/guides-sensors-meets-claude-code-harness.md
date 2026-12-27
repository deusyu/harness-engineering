---
description: "Five tensions emerge when Böckeler’s Guides × Sensors framework meets a working product, from conditional advice to the cost of tracking upstream changes."
sourceHash: "d676b9bd2ff772409ca3e524a0ffe3c399a78befba6378169fedbd31372df6df"
---

# Guides × Sensors meets claude-code-harness v4.2

> I compared Böckeler's classification (feedforward/feedback × computational/inferential) with a production-grade open source implementation, [Chachamaru127/claude-code-harness](https://github.com/Chachamaru127/claude-code-harness/tree/v4.2.0) v4.2 “Hokage,” to see what the product does that the framework leaves out.
>
> April 21, 2026
>
> **Version cited.** All upstream links point to the `v4.2.0` tag. The relevant commits correspond to the README section “v4.2 Update — Claude Code 2.1.99-110 + Opus 4.7.” Upstream has already reached v4.3.x. Where versions differ, the references here follow the v4.2.0 tag.

---

## Why make this comparison?

In [Harness engineering for coding agent users](https://martinfowler.com/articles/harness-engineering.html), Böckeler presents a clean 2×2 matrix. See the sections on feedforward and feedback and on computational and inferential controls in the [Chinese translation](../../works/fowler-harness-engineering-full-translation.md). She explicitly describes it as a taxonomy and cautions against using it as a design template. All her examples, including AGENTS.md, ArchUnit, and skills, are individual components. She doesn't analyze a complete product end to end.

claude-code-harness v4.2 gives us just such a case.

- **Public.** All the code and configuration are available under the MIT License.
- **Complete.** It covers all five verbs, Setup → Plan → Work → Review → Release.
- **Mature.** By v4.2 it has already been through a rewrite from v3 (bash + Node.js) to v4 (native Go).
- **Self-referential.** It uses the harness to improve the harness ([CLAUDE.md#L9](https://github.com/Chachamaru127/claude-code-harness/blob/v4.2.0/CLAUDE.md#L9)). That's a living example of “harness gardening,” the idea I raised in observation 1 of cross-article-insights.

I'll leave the question of whether this product is pleasant to use aside. **When a real product implements Böckeler's framework across the board, what cracks do the product and the framework reveal in each other?**

---

## A first pass at fitting v4.2 into the 2×2 matrix

| | Computational (deterministic, CPU) | Inferential (semantic, LLM) |
|---|---|---|
| **Guides (feedforward)** | `harness.toml`, the status markers in `Plans.md` (`pm:依頼中` → `cc:WIP` → `cc:完了` → `pm:確認済`), the pointer structure in CLAUDE.md | The five verb skills (`/harness-plan` `/harness-work` `/harness-review` `/harness-release` `/harness-setup`), prompts in `agents/scaffolder.md` and `agents/worker.md` |
| **Sensors (feedback)** | **R01–R13 guardrail engine** (native Go, under 10 ms), `harness doctor --residue` (checks for leftovers), health monitors in `monitors/monitors.json`, `PreCompact` hook | The reviewer agent's four perspectives (Security / Performance / Quality / Accessibility), `/harness-review` at xhigh effort, consultations with the Advisor |

Apply Böckeler's categories literally and **all four quadrants seem to have candidates**. Look closer and the classification is already stretching. I put R01–R13 on the feedback side only because they run in the PreToolUse hook. **In tension 2 I'll argue that they handle both feedforward and feedback.** The Advisor looks like an inferential sensor. **In tension 1 I'll argue that it doesn't belong in any of the four cells.** A condition triggers it, independently of its place in the sequence.

**The matrix gives us a way to spot problems. Filling every cell proves little about how well we can engineer all four quadrants.** The interesting findings come from the five places where the product stretches the boundaries of the classification.

---

## Tension 1. Where does an Advisor that runs on demand fit?

**Böckeler's premise.** Inferential sensors such as LLM-as-judge are expensive and run selectively. She puts them on the feedback side.

**What v4.2 does.** It introduces an Advisor agent (`docs/advisor-strategy.md`). **The reviewer runs on each commit and skills supply guidance up front. The Advisor waits for one of three triggers.**

- A high-risk task calls for a preflight consultation.
- Repeated failures call for a corrective consultation.
- A detected plateau calls for an escalation consultation.

This is **inferential control activated by conditions**. It doesn't fit neatly into either guidance before acting or a conventional review after acting. Think of it as **a reserve reasoning loop that comes online when needed**.

Böckeler divides controls by when they run, before or after an action. The Advisor reveals another question about timing. **Under what conditions should we call it in?** That's a central design choice in a long-running harness (`docs/long-running-harness.md`). A cheaper model keeps the work moving. Expensive reasoning kicks in when things get difficult.

**My objection.** The Advisor's existence suggests that **we have to schedule the cost of control itself**. Böckeler's framework treats a control like an on/off switch. In v4.2 the operator has a whole panel of settings. The framework needs another axis, **activation policy** (always on / per commit / conditional / summoned by a person).

---

## Tension 2. Stricter guardrails blur the line between feedforward and feedback

**Böckeler draws a clear distinction.** Feedforward guides before an action. Feedback corrects afterward.

**In v4.2, R01–R13** intercept calls in a PreToolUse hook. `R06 git push --force` returns “deny”, `R05 rm -rf` returns “ask”, and `R12 push to main/master` returns “warn”.

**When a rule returns “deny” and refuses to execute an action, is that feedforward or feedback?**

- From Claude's perspective, the system turned it back before it acted. That looks like feedforward.
- From the system's perspective, Claude had already issued the tool call. A sensor intercepted it, and only then did the system turn it back. That looks like feedback.

There's a subtler case. **R13 (Protected file edits) only warns. It lets the edit proceed.** We're back to pure feedback. Across 13 rules in a single engine, the severity of the response gives us **a continuum between feedforward and feedback** that the discrete quadrants can't express.

**Where the tension comes from.** The matrix assumes we can separate interception by the engine (feedforward) from messages produced by a linter (feedback). Enforce rules mechanically at the hook level and that boundary disappears. **The v4.2 guardrail engine performs both functions at once.** To me that's a mature form of mechanical enforcement as described in the original OpenAI article, yet Böckeler's framework leaves no place for it.

---

## Tension 3. How v4.2 sidesteps the elephant in the room

**Böckeler's diagnosis.** Of the three areas a harness can regulate, maintainability is the most mature, architectural fitness is in the middle, and behavioral correctness is the weakest, the elephant in the room. See the section on behavioral harnesses in the [Chinese translation](../../works/fowler-harness-engineering-full-translation.md).

**The response in v4.2 looks serious.** The reviewer agent examines Security, Performance, Quality, and Accessibility. It runs at `xhigh` effort ([CLAUDE.md#L17](https://github.com/Chachamaru127/claude-code-harness/blob/v4.2.0/CLAUDE.md#L17)). Plans.md enforces a four-state machine (`pm:依頼中 → cc:WIP → cc:完了 → pm:確認済`).

**Look more closely and all these mechanisms are structural.** The four perspectives check whether code matches known problem patterns in each category. The state machine checks whether the process ran to completion. **None of these mechanisms can tell you whether the code did what the user actually wanted.**

Users write the acceptance criteria in Plans.md in natural language. The reviewer checks for four classes of common code problems. In that loop **only a person still has the authority to decide whether the behavior is correct**. No harness will move the status from `cc:完了` to `pm:確認済` for you.

**In my reading, v4.2 assumes that a harness cannot determine on its own whether behavior is correct, so it makes human approval mandatory.** That's pragmatic. It sits uneasily, though, with the suggestion I take from Böckeler's framework that we may eventually be able to put harnesses around all three areas.

**My take.** Classifying behavioral verification as the weakest of three comparable categories strikes me as **optimistic**. The experience of v4.2 suggests it's **on a different dimension altogether**. The first two are engineering problems. The third is a question of how we can know something. A production harness can **give people good evidence for the final decision** through a clear plan, traceable review records, and explicit gates between states. That fits Böckeler's own argument for directing human input where it matters most. I think she understates what's happening here. **The structure routes the decision around the unsolved problem. It doesn't gradually solve it.**

---

## Tension 4. The framework underestimates the pressure on harnesses to keep changing

**Böckeler mentions an open challenge.** Harness templates will face versioning and contribution problems. She treats this as a future risk.

**In v4.2 it's already part of everyday maintenance.** The README records the problem plainly. To translate the passage from the Chinese excerpt,

> `harness sync` could silently delete your `monitors`/`agents` blocks (**four previous incidents**). The v4.2 fix adds two layers of protection, a shell idempotency test and a Go struct test.

**Four incidents.** In a product mature enough to have reached v4.2, the sync command alone had silently damaged its own configuration four times. This is the “harness gardening” problem from observation 1 of cross-article-insights. **A harness remains under continual pressure from changes that can undermine its own design.**

The triggers tell an even sharper story. I classified each of the seven major changes in the README's v4.2 update table.

| # | Change | Trigger |
|---|---|---|
| 1 | PreCompact hook keeps compaction from cutting a task short | Upstream added the PreCompact hook in CC 2.1.105. |
| 2 | Adopt the public schema for `monitors/monitors.json` | Upstream tightened the plugin spec. |
| 3 | Two layers of protection for `harness sync` | **Internal repair after four self-inflicted incidents** |
| 4 | Opt in to a one-hour prompt cache | New upstream capability in CC v2.1.108 |
| 5 | Raise Reviewer/Advisor to `xhigh` effort | New upstream capability in CC v2.1.111 and Opus 4.7 |
| 6 | Retune agent prompts for the way Opus 4.7 follows instructions literally | Upstream change in how Opus 4.7 interprets instructions |
| 7 | Realign R01–R13 with the CC 2.1.110 hook protocol | Upstream hook protocol evolved. |

**Six of seven changes caught up with upstream. One of seven fixed an internal bug. Zero were new capabilities initiated by the harness project itself.**

**What I take from this.** Böckeler's framework treats a harness as **something engineers design proactively**. In v4.2, what we see is largely **a response to changes in the host runtime**. My reading is that 95% of the effort goes into surviving host upgrades or repairing self-inflicted damage. There's little left to improve capabilities on the team's own initiative.

**The blind spot.** Guides × Sensors analyzes a harness as **a closed system**. Yet the real cost center is **maintaining the interfaces to the host (Claude Code) and the model (Opus 4.x)**. That whole layer is invisible in the framework.

---

## Tension 5. A harness locks in a set of values

**Böckeler's premise of neutrality.** Guides and sensors are technical tools you can move and replace.

**What actually ships in v4.2.** [`CLAUDE.md#L38`](https://github.com/Chachamaru127/claude-code-harness/blob/v4.2.0/CLAUDE.md#L38) hardcodes “All responses must be in **Japanese**.” Install this harness and Claude immediately starts answering in Japanese.

That's a design decision. It reveals how **any mature harness inevitably carries its designers' values, conventions, language, and taste**. R01–R13 encode what you shouldn't do. The five verbs encode what constitutes a reasonable workflow. Mandatory Japanese encodes who the intended user is.

**What the framework misses.** Böckeler discusses the prospect of harness templates forking but leaves out **lock-in to a set of values**. A harness makes **a strong statement about how people should work**. When you install v4.2 you accept 13 guardrails and a whole set of assumptions drawn from Japanese enterprise development culture, including native Japanese speakers, Conventional Commits, and GitFlow branch names.

**Connecting this to the risk of stack convergence in observation 7 of cross-article-insights.** A future mainstream harness will carry the conventions of the organization that designed it. That compounds the risk of monoculture. **We could end up with a monoculture in engineering practice as well as technology.**

**I'd extend Böckeler's concept of harnessability.** Strong typing, module boundaries, and framework maturity constitute the technical dimension. There's also a social dimension, **how closely the culture of a repository matches the assumptions of the harnesses available to it**. Java/Spring lends itself to harnesses on both counts because it already encodes enterprise development conventions in the framework.

---

## Open questions that lead back to cross-article-insights

1. **How should we classify activation policies?** The Advisor reveals a range from always on to per commit, conditional, and summoned by a person. Should Böckeler's 2×2 become 2×2×N?
2. **When a guardrail engine handles both feedforward and feedback, are mechanical enforcement and sensors still separate concepts?** Should we bring them together under a third category of runtime controls?
3. **How do we measure the cost of maintaining a harness's interfaces?** My estimate for v4.2 puts 95% of the effort into keeping up with upstream. Is this normal for mature harnesses?
4. **Should we formally recognize routing around behavioral verification as a legitimate strategy?** The goal would be to put people in a strong position to judge behavior, leaving the final decision to them.
5. **How do we disclose the values a harness locks in?** Much as a software package comes with a license, should a harness include a “Harness Manifesto” stating its assumptions about work culture?
6. **Returning to harness gardening in observation 1**, could the four sync incidents and the six of seven changes driven by upstream give us a starting point for **a taxonomy of harness failure modes**?

---

## Summary

Here's what claude-code-harness v4.2 does to Böckeler's Guides × Sensors framework.

| | Confirms | Adds | Challenges |
|---|---|---|---|
| Matrix | The four quadrants are a useful starting point. They don't prove coverage (see tensions 1 and 2). | We need an activation-policy dimension. | Feedforward and feedback merge at the hook level. |
| Three areas of control | Maintainability is the most mature ✓ | The architecture routes around behavioral verification. Calling it a weaker point on a common scale misses the difference. | — |
| Harnessability | Strong typing and module boundaries ✓ | Include **cultural alignment**. | Technical neutrality is an illusion. |
| Harness evolution | Templates will fork ✓ | By my estimate, keeping up with host upgrades takes 95% of maintenance effort. | The framework underestimates the pressure to catch up. |

**My strongest conclusion.** Böckeler's framework makes **an excellent checklist for a physical exam**. Put a real product on **the operating table**, though, and you see anatomy the checklist leaves out. In particular, the harness has three interfaces worth drawing into the next version of the framework. One connects it to the host, one to people, and one to the culture in which they work.
