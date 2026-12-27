---
description: "When agents produce changes faster than people can review them, the cost of waiting reshapes pull requests, review, and merge checks."
sourceHash: "b8b3b67ed8020c53fa72e653f72a42544456e473f210cdc2bb79c78fadcac0c0"
---

# How throughput changes merge decisions

> Concept 5 of 6 in the [overview](00-overview.md).

## The original argument

When Codex generates changes much faster than people can review them, familiar engineering practices start to break down.

The economics have shifted. **Fixing mistakes is cheap. Waiting is expensive.**

## What changes in practice

### Pull requests have shorter lives

- With 1,500 PRs over 5 months and a starting team of 3, the team averaged 3.5 PRs per engineer per day.
- Each PR carries a small change that can move quickly. There's little reason to spend ages polishing it.
- Throughput continued to grow as the team expanded to 7, suggesting that headcount wasn't the bottleneck.

### Fewer checks block merges

- Minimize the number of checks that hold up a merge.
- Rerun flaky tests later so an intermittent failure doesn't block a PR indefinitely.
- This would be irresponsible in a low-throughput environment. At high throughput, it's often the right call.

<MergeLab />

### Agents review other agents' work

- People can review PRs, but **human review is optional**.
- Over time, agents took over nearly all reviews of one another's work.
- In the Ralph Wiggum loop, Codex reviews its changes locally, requests reviews from additional agents, addresses their feedback, and repeats until all reviews pass.

## Further reading

### HumanLayer on faster iteration

HumanLayer's experience suggests prioritizing iteration speed over first-attempt success.

- ❌ Run the entire test suite on every change.
- ✅ Shorten the feedback cycle so you can catch and fix problems quickly.
- ✅ Use less expensive models (Sonnet or Haiku) for subtasks and a more expensive model (Opus) for orchestration.

### LangChain on the Ralph Loop

Long stretches of autonomous work depend on three mechanisms.

1. Save work to the filesystem and track it with Git so it persists across sessions.
2. Have a **Ralph Loop** intercept the agent's attempt to exit and reinsert the original prompt into a fresh context window.
3. Break the goal into steps with planning and self-verification.

### A hypothesis about technology stacks from Martin Fowler's site

As developers spend more time guiding code generation and less time writing code by hand, their personal preferences may carry less weight in technology decisions. Organizations may select stacks for the quality of their harnesses and how well AI can work with them. Over time, teams may converge on the same stacks.

### OpenAI Symphony and throughput per ticket

Symphony ([reference #16, in Chinese](../../references/articles.md#article-16)) **moves the unit of work up a level**. How fast can a whole ticket move through the system?

| Approach | Unit of work | Where people get involved |
|---|---|---|
| Original OpenAI article | 1 PR | Prompt the agent and review the PR |
| Symphony | 1 ticket (0..N PRs) | File a ticket and examine the review packet |

Some teams saw a **500% increase** in PRs merged during the first three weeks. The gain came from **freeing people from having to track every PR**. Within a ticket, the orchestrator handled retries, split changes into PRs, and reran CI. Agents could write each PR at the same speed while the team merged more of them.

**The prerequisites still apply.** Symphony relies on all the backpressure mechanisms in the original article (CI, linting, and tests). It adds a workflow (`WORKFLOW.md`) that can drive the ticket state machine. The original approach to throughput is a **necessary condition**. Symphony shows how to **apply it end to end**.

## The takeaway

At heart, this is **an economics problem**.

```
Traditional teams: Expensive human time + low throughput
  → Scrutinize every PR → Many blocking checks
Agent harnesses: Low-cost agent time + high throughput
  → Iterate and fix quickly → Few blocking checks
```

The trade-off works only with enough **backpressure** from tests, linters, and structural checks to maintain a baseline of quality. Without it, faster iteration just makes the codebase deteriorate faster.
