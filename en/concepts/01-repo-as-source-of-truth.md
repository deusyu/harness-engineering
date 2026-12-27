---
description: "Where should a team keep decisions, plans, and work in progress so a new agent can find them when it takes over a task?"
sourceHash: "0b7c332a2acd8534f935203be3821c2f6ef46c30c4532d0c19777d27fa507727"
---

# The repository as the system of record

> Concept 1 of 6 in the [overview](00-overview.md).

## The original argument

If an agent can't access something at runtime, that information effectively **doesn't exist** for the agent.

Where the team keeps its knowledge determines who can use it.

| Where the knowledge lives | People | Agents |
|---|---|---|
| Google Docs | ✅ | ❌ |
| Slack threads | ✅ | ❌ |
| Team members' heads | ✅ | ❌ |
| Markdown in the repository | ✅ | ✅ |
| Code and comments | ✅ | ✅ |
| Lint rules | ✅ Indirectly | ✅ Enforced |

## How the team organized its documentation

```
AGENTS.md              ← Table of contents (~100 lines)
ARCHITECTURE.md        ← Map of domains and package layers
docs/
├── design-docs/       ← Design decisions and verification status
├── exec-plans/        ← Execution plans, progress and decision logs
│   ├── active/
│   └── completed/
├── product-specs/     ← Product specifications
├── references/        ← External references (llms.txt)
├── generated/         ← Generated files (database schemas, etc.)
├── QUALITY_SCORE.md   ← Quality scores by domain
├── RELIABILITY.md
├── SECURITY.md
└── ...
```

## Key practices

1. **Use AGENTS.md as an index.** Keep it to about 100 lines and point readers to the documents they need.
2. **Check the knowledge base with dedicated linters and CI.** Verify that the documents are current, link to one another, and follow the expected structure.
3. **Run a doc-gardening agent.** Have it scan regularly for stale documentation and open pull requests with fixes.
4. **Treat execution plans as first-class artifacts.** Commit them to version control and log progress as work proceeds.

<HandoffLab />

## Further reading

### OpenAI Symphony and the issue tracker

OpenAI Symphony ([reference #16, in Chinese](../../references/articles.md#article-16)) **extends the system of record to the issue tracker**. Each open Linear ticket records a unit of work in progress. The state machine maps directly to the ticket's status field (Backlog → In Progress → Review → Merging → Done).

The tracker and the repository each have a job.

> **Keep code and documentation in the repository. Keep work in progress in the tracker. The agent needs access to both.**

If an agent can't read the state of a ticket in Linear, Jira, or GitHub Issues, it can see only what has already merged. It has no way to tell what's underway. It might duplicate work, take over someone else's task, or keep going after the team has abandoned an issue. Symphony's `WORKFLOW.md` spells out what each state means for work in progress and puts those definitions under version control in the repository.
