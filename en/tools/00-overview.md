---
description: "Which tasks can a tool make easier for an AI agent? Explore six dimensions of project complexity and the results of a Ralph Orchestrator trial."
sourceHash: "4a4563c7d7797ef72cac32fca98ff0699598078df1031a17ea4d2456189c84d7"
---

# A map of tools for reducing project complexity

> Use this map alongside the six-dimensional framework in [Software project complexity in the age of AI](../thinking/software-project-complexity-in-the-ai-era.md).

---

## How I judge a tool

To get past the feature list and see what a tool is worth, I ask one question.

> **Which part of taking over a project does this tool actually make easier for an AI agent?**

If I can’t identify a dimension of complexity where the tool brings the cost down, it doesn’t belong here.

---

## Tools by dimension

### Six dimensions in the numerator (higher costs mean greater complexity)

| # | Dimension of complexity | Candidate tools and techniques | Field notes |
|---|---|---|---|
| 1 | Pressure on context | To explore · Retrieval, semantic indexing, context compression | Pending |
| 2 | Ease of prompting | To explore · SPEC templates, domain-specific languages, business modeling | Pending |
| 3 | Convergence of exploration | To explore · AGENTS.md, project maps, sitemaps | Pending |
| 4 | State entanglement | To explore · Module boundary checks, dependency graphs, tools like ArchUnit | Pending |
| 5 | Hidden knowledge | To explore · Architecture decision records (ADRs), decision logs, commenting conventions | Pending |
| 6 | Cost of verification | [Ralph Orchestrator](harnesses/ralph-orchestrator.md) makes its biggest contribution here through backpressure gates. Still to explore · Test frameworks, CI, type checks and linters | ✅ In [experiment 01](../practice/01-ralph-demo/README.md), the Builder had to pass every test before handing off. The Critic then independently verified the result. |

### Capsuleability in the denominator (higher is better)

| Dimension | Candidate tools | Field notes |
|---|---|---|
| **Capsuleability** | Major harness frameworks such as Claude Code, Codex and Cursor | The main value of a harness framework is that it lets an AI agent complete tasks within controlled boundaries, bringing down costs across all six dimensions at once. |

### The ultimate test is whether you can refactor and rebuild

> The article closes with two tests that reveal the full complexity of a project. I use them to decide whether a tool belongs here. **Does it make the project easier to refactor or rebuild?**

One tool may help along several dimensions. **List it where it makes the biggest difference. Explain its other contributions on the tool’s own page.**

---

## Tools in the collection (updated over time)

### Harness frameworks

> I focus on tools I’ve used myself. A ✅ marks tools I’ve already tried in the [practice directory (in Chinese)](../../practice/).

- ✅ [Ralph Orchestrator](harnesses/ralph-orchestrator.md) ran in [experiment 01](../practice/01-ralph-demo/README.md) (v2.8.1, 4 iterations, 321 seconds, $0.31).
- Claude Code served as Ralph’s execution backend in experiment 01. Its own profile is still to come.
- Codex CLI and Codex App
- Cursor
- More to come

### Supporting tools

> Organized by the six dimensions of complexity.

- Entries to come

---

## Checklist for a new tool profile

- Which dimensions of complexity does the tool reduce?
- Does the profile give at least one **example of where the tool fails**?
- Does it explain which other tools in the collection work well with it and which ones conflict?
- Does it explain why you’d choose this tool over its alternatives?
