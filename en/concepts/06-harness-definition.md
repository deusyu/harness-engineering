---
description: "A harness gives a model tools, memory, and a way to act. Guides steer the agent before it acts, and sensors help it correct mistakes afterward."
sourceHash: "786289d17959441bb7acdb82582bda177f3fa1434a4e35d767bd0776e3e2d1c8"
---

# What makes up an agent harness?

> This note goes beyond the six core concepts in the original OpenAI article. It brings together accounts from LangChain, HumanLayer, and Martin Fowler's site.

## Definition

> **Agent = Model + Harness**
>
> The harness comprises all the code, configuration, and execution logic outside the model.

A bare model takes in text, images, audio, or video and returns text. On its own, it can't maintain state, run code, retrieve live information, or set up an environment. It becomes an agent when a harness gives it state, a way to execute tools, feedback loops, and enforceable constraints.

## The full component list

### LangChain's breakdown

| Component | What it covers |
|---|---|
| System prompts | AGENTS.md, CLAUDE.md |
| Tools and MCP | Tools and protocols that extend the agent's capabilities |
| Skills | Knowledge packages that load progressively |
| Sandbox infrastructure | Filesystems, browsers, and isolated execution environments |
| Orchestration logic | Spawning subagents, handing off tasks, and routing requests to models |
| Hooks and middleware | Context compaction, resuming work, and lint checks |

### HumanLayer's six configuration choices

| # | Component | Guidance |
|---|---|---|
| 1 | AGENTS.md | Keep it to 60 lines or fewer. Don't auto-generate it. |
| 2 | MCP servers | Set trust boundaries and limit the number of tools. |
| 3 | Skills | Use progressive disclosure and load skills on demand. |
| 4 | Subagents | Isolate context to keep it from degrading as it grows. |
| 5 | Hooks | Run scripts at lifecycle events. Stay silent on success and report failures. |
| 6 | Backpressure | Give the agent a self-verification loop with tests, builds, and type checks. |

### The three layers on Martin Fowler's site

```
┌─────────────────────────────────────────┐
│        Context Engineering              │  Knowledge base + dynamic context
├─────────────────────────────────────────┤
│     Architectural Constraints           │  LLM review + linters + structural tests
├─────────────────────────────────────────┤
│     Garbage Collection Agents           │  Periodically detect and repair drift
└─────────────────────────────────────────┘
```

## How model training couples a model to its harness

The LangChain article makes several observations.

- During post-training, models train with a particular harness.
- A model can **overfit to that harness**. Switching to a different one may cause performance to plummet.
- On Terminal Bench 2.0, **optimizing the harness alone** could move a result from the top 30 into the top 5.
- The harness that best fits your task may differ from the one used in post-training.

## How guides and sensors work together

The lists above tell us which parts a harness contains. How do they work together? In the full article published on Martin Fowler's site on April 2, 2026, Birgitta Böckeler brings a control theory perspective to that question.

### A 2×2 matrix

| | Computational (deterministic, CPU) | Inferential (semantic, LLM) |
|---|---|---|
| **Guides / feedforward** | Bootstrap scripts, OpenRewrite, LSP | AGENTS.md, skills, architecture.md |
| **Sensors / feedback** | Linters, ArchUnit, type checks, coverage | AI code review, LLM-as-judge |

- **Guides** provide feedforward before the agent acts, improving the odds it gets the task right on its first attempt.
- **Sensors** observe the results afterward and give the agent feedback it can use to correct itself.
- **Computational checks** are deterministic, fast, and inexpensive. Run them on every commit.
- **Inferential checks** are probabilistic, slow, and expensive. Run them selectively.

Agents need both kinds of direction. With feedback alone, they keep making the same mistakes. With feedforward alone, you can't tell if the rules work.

### Three aspects of software a harness can regulate

| Aspect | Maturity | What the harness can check |
|---|---|---|
| Maintainability | Most mature | Many tools already check internal code quality. |
| Architectural fitness | Intermediate | The checks are essentially architectural fitness functions. |
| Behavior | **Least mature** | Functional correctness is the elephant in the room. We still lack a reliable way to verify it. |

### Harnessability

Some codebases lend themselves to a harness more readily than others.

- **Strongly typed languages** provide a built-in sensor through type checking.
- **Clear module boundaries** make it possible to enforce architectural rules.
- **Mature frameworks** such as Spring improve the odds of an agent succeeding simply through the structure they provide.
- **Ambient affordances**, Ned Letcher's term, are structural properties of the environment itself. How easily can an agent read, navigate, and work with it?

### Ashby's law of requisite variety

> A regulator needs at least as much variety as the system it regulates.

An LLM can produce almost anything, so the variety of possible outputs is enormous. Choosing a particular system topology cuts down that variety enough to make comprehensive controls feasible. Control theory thus helps explain why tighter constraints can give agents more autonomy.

## How this relates to the Harness.io CI/CD platform

Harness engineering for AI and the Harness.io platform are distinct, but they share an engineering principle.

```
AI harness engineering              Harness.io (CI/CD)
Constrain agent behavior            Constrain code delivery
AGENTS.md + linter + backpressure   Pipeline + Policy-as-Code + gates
Goal: reliable code generation      Goal: reliable deployment

Both apply deterministic constraints to systems with uncertain outcomes.
Backpressure over Prescription
```
