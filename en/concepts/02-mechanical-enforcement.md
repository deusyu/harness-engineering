---
description: "Give the agent a goal, enforce invariants with tests and linters, and turn failures into instructions the agent can act on."
sourceHash: "6759d3404113fa7f00def6996d1d9d243bbfe4df1a81c47c9ad7f8e9079e6126"
---

# Mechanical enforcement

> Concept 3 of 6 in the [overview](00-overview.md). The filenames follow reading order.

## The main idea

> Enforce invariants and leave the implementation details to the agent.

Documentation goes stale. People forget. Lint rules and CI checks run every time.

## Two kinds of constraints

### Architectural constraints in structural tests

- Every domain follows the same layer order (Types → Config → Repo → Service → Runtime → UI).
- Dependencies can only flow forward.
- Cross-cutting concerns must come in through Providers.
- CI blocks the merge on any violation.

### Engineering preferences in custom linters

- Require structured logging and disallow bare `console.log` calls.
- Enforce naming conventions for schemas and types.
- Limit file size.
- Check platform-specific reliability requirements.

<ReinLab />

## Make lint errors double as repair instructions

```
❌ Typical lint error:
Error: File exceeds 500 lines.

✅ With a harness:
Error: File exceeds 500 lines.
Fix: Split into domain-specific modules following docs/ARCHITECTURE.md#splitting-guide.
Consider extracting types to <domain>/types/ and service logic to <domain>/service/.
```

When the error message gives the agent a concrete path to a fix, the agent can close the feedback loop on its own.

## The principle

> Enforce boundaries centrally. Give teams autonomy within them.

Large engineering platform teams often work this way.

- **Be strict** about boundaries, correctness, and reproducibility.
- **Allow discretion** over implementation choices within those boundaries.
- What if a human reviewer would have written the code differently? Generated code meets the bar if it's correct, maintainable, and readable by agents.

## Further reading

### OpenAI Symphony and the limits of prescribing steps

OpenAI Symphony ([reference #16, in Chinese](../../references/articles.md#article-16)) shows **where mechanical enforcement should stop**. Early on, OpenAI engineers treated agents as fixed nodes in a state machine. Each state allowed only a particular action. The team described the limitation in this passage, translated from the Chinese excerpt.

> Treating agents as rigid nodes in a state machine didn't work well. As models get smarter, they can solve bigger problems than we anticipated when we designed the framework.

The team eventually chose to **specify the goal and let the agent decide how to reach it**. With a goal, tools, and context in hand, the agent could reason its way through the task.

**The two approaches divide the work.**

- **The enforcement layer** constrains **the output**. CI enforces invariants, architectural rules, and engineering preferences.
- **The goal layer** sets **intent and boundaries**. It tells the agent which problem to solve and what it must avoid, leaving the path open.

Mechanical enforcement determines what the result must satisfy. The goal explains why the work matters and how far to take it. Turning both layers into a mandatory sequence of steps wastes the model's reasoning ability. The more capable the model becomes, the more awkward that sequence gets.
