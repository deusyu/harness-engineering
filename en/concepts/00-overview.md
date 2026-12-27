---
description: "Six principles for giving agents context, constraints, and feedback, drawn from a team that used Codex to build a million-line codebase."
sourceHash: "bce1f837250bd3bff2981af58b0d6dbd8092400b086978e7934bc80b16902d7b"
---

# Harness engineering at a glance

> Based on [Ryan Lopopolo's article for OpenAI (in Chinese)](https://openai.com/zh-Hans-CN/index/harness-engineering/), published February 11, 2026.
> A team of three started with an empty repository. In five months, they used Codex to produce a million lines of code without writing any by hand.

## A one-sentence definition

Harness engineering is the practice of **designing the environment, making intent explicit, and building feedback loops** so AI agents can do their work reliably.

An [agent harness](06-harness-definition.md) gives a model tools, memory, and an execution loop. Harness engineering also covers how a team states its requirements, checks results, and corrects course. Consider [the lectures and assignments for Stanford CS329Z](../thinking/cs329z-two-layers-of-harness.md). The lectures teach you how to build an agent. The assignment repository shows which requirements you can check with tests and which judgments a person needs to explain.

<C10Guard />

## Six core concepts

> This overview and the README use the same concept numbers. The numbers in the `concepts/` filenames indicate **reading order**. See the [cross-reference in AGENTS.md (in Chinese)](../../concepts/AGENTS.md).

### 1. The repository as the system of record

- If something is missing from the repository, it effectively doesn't exist for the agent.
- Slack threads, Google Docs, and knowledge that lives in people's heads are invisible to it.
- Commit decisions, specifications, and plans to the repository so each has a version history.

→ [The repository as the system of record](01-repo-as-source-of-truth.md)

<a id="map-not-manual"></a>

### 2. Give the agent a map

- Treat AGENTS.md as a table of contents. About 100 lines should do.
- Use progressive disclosure. Start with a small entry point that directs the agent to more detailed documents as needed.
- A giant instruction file crowds out useful context, becomes impossible to maintain, and defies automated checks.

This section covers the second concept in full. To see how it applies across repositories, read [The spec as the product](07-spec-as-product.md).

### 3. Mechanical enforcement

- Documentation goes stale. Lint rules keep running.
- Use custom linters and structural tests to enforce invariants.
- Put repair instructions in lint errors so the agent can correct its own mistakes.

→ [Mechanical enforcement](02-mechanical-enforcement.md)

### 4. Agent readability

- Favor “boring” technologies with stable APIs and plenty of examples in the training data.
- Reimplementing a small subset can cost less than wrapping an upstream library whose behavior is hard to predict.
- Let agents launch an isolated instance of the app in each Git worktree.

→ [Agent readability](04-agent-readability.md)

### 5. How throughput changes merge decisions

- When fixes are cheap and waiting is expensive, pull requests (PRs) are short-lived.
- Rerun flaky tests later so an intermittent failure doesn't hold up a merge.
- This trade-off often makes sense when agents generate changes much faster than people can review them.

→ [How throughput changes merge decisions](05-throughput-changes-merge.md)

### 6. Managing entropy with garbage collection

- Agents reproduce patterns they find in the repository, including bad ones.
- Encode “golden rules” in the repository and run background jobs to check for drift.
- Treat technical debt like a high-interest loan. Make small, frequent repayments.

→ [Managing entropy with garbage collection](03-entropy-and-garbage-collection.md)

## Humans steer, agents execute

The opening line of this repository's README captures the principle behind all six concepts.

- Human time is the scarcest resource.
- When something goes wrong, asking people to try harder misses the point. Ask what context, tool, or constraint the agent lacked.
- The engineer designs the environment, breaks down the task, prompts the agent, and verifies the result.

## The architecture

```
Layer order in every business domain
Types → Config → Repo → Service → Runtime → UI

Providers handle cross-cutting concerns (auth, telemetry, feature flags).
A linter enforces one-way dependencies along the chain.
```

## The numbers

- A team that started with 3 engineers produced roughly 1 million lines of code and 1,500 PRs in 5 months.
- The team averaged 3.5 PRs per engineer per day. Throughput continued to rise as the team grew to 7.
- A single Codex run could last 6 hours or more, often while the team slept.
- The team estimated that the work took about one-tenth of the time it would have taken to write the code by hand.
