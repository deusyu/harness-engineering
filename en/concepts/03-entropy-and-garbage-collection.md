---
description: "Agents copy bad patterns as readily as good ones. Turn review feedback into rules and schedule small cleanup jobs to keep drift in check."
sourceHash: "239bb077cce1e04ca9b38e5f82cdf0ed12f5f7fae8f517a09799179d026c2356"
---

# Managing entropy with garbage collection

> Concept 6 of 6 in the [overview](00-overview.md). The filenames follow reading order.

## The problem

Agents reproduce patterns they find in a repository, **including the bad ones**.

Over time, drift creeps in.

- Duplicate helper functions crop up across the codebase.
- Different parts of the code handle errors inconsistently.
- Code makes guesses about data structures by poking at fields and hoping for the best.
- Documentation falls behind the implementation.

## Why manual cleanup failed

> The team spent every Friday cleaning up “AI slop.” That consumed 20% of the workweek. Predictably, it didn't scale.

## What worked for the team

### Golden rules

The team encoded its engineering preferences in the repository as rules that tools could enforce.

1. **Prefer shared utility packages to one-off helpers.** Maintain invariants in one place.
2. **Avoid “YOLO” probing.** Validate data at the boundary or use a typed SDK.
3. **Implement the critical subset yourself.** Integrate it with your telemetry, aim for 100% test coverage, and make its behavior fully predictable.

### The garbage collection cycle

```
Scheduled Codex jobs run in the background
  → Scan for drift
  → Update quality scores
  → Open refactoring PRs
  → Most get a review in under a minute and merge automatically
```

<CleanupLab />

## The high-interest loan analogy

Technical debt works like a high-interest loan.

- ✅ Make small daily payments through continuous garbage collection.
- ❌ Wait until the debt hurts, then try to pay it all off in a rewrite or a major refactor.

## The takeaway

> Once you capture human judgment in a rule, you can apply it consistently to every line of code.

Here's how one engineer's judgment reaches the entire codebase.

```
Human review comment → Documentation update → Lint rule → Automatic checks across the codebase
```
