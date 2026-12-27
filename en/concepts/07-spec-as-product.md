---
description: "OpenAI Symphony shows how a community can share a specification, generate local implementations, and use their differences to find ambiguities."
sourceHash: "275286611d1e4f707918fea736c06d7849150ec0c3c2af0d3b2ae97f30cf9a95"
---

# The spec as the product

> This note goes beyond the six core concepts. OpenAI Symphony ([reference #16, in Chinese](../../references/articles.md#article-16)) extends agent readability to teams outside the original project. It also takes the [idea of giving agents a map](00-overview.md#map-not-manual) to its logical conclusion. A file that once helped agents navigate a repository becomes a starting point the whole community can use.

## The main idea

When coding agents can generate an implementation from a specification, **the specification itself can become the product you distribute**.

Traditionally, users get a compiled implementation and documentation that helps them understand it. With the spec as the product, users receive **a formal description of constraints, goals, and workflows**. They can then ask their own coding agents to generate an implementation that fits their environment.

OpenAI Symphony is a particularly clear example. Two files, `SPEC.md` and `WORKFLOW.md`, form the core of the repository. The Elixir implementation explicitly serves as a reference. OpenAI encourages community members to **give the spec to their own agents and build a version themselves**.

## Three things that make this work

### SPEC.md defines the problem

`SPEC.md` describes three things.

1. **The problem to solve.** For every open task, ensure that an agent is running in its own workspace.
2. **The shape of a solution.** Describe the control plane, the mapping to a state machine, and the lifecycle guarantees.
3. **The limits of the design.** Spell out what's out of scope.

The spec **deliberately leaves out** the programming language, libraries, and deployment method. The local agent can make those implementation choices.

### WORKFLOW.md makes team practices explicit

On many teams, only experienced members know the development process. Check out the repository before moving an issue to In Progress. Attach a demo video after submitting a PR. Add a self-assessment before moving the ticket to Review. People pass these practices on by example, and nobody writes them down.

Symphony puts the steps in `WORKFLOW.md` and relies on the orchestrator to ensure the agent follows each one. **When agents need explicit instructions to follow a team's customs, the team has to write those customs down in a form anyone can audit.**

### Multiple languages reveal ambiguities in the spec

OpenAI engineers had Codex implement `SPEC.md` separately in Elixir, TypeScript, Go, Rust, Java, and Python. They then **compared the implementations to locate ambiguities**. If agents working in different languages interpreted a passage differently, that passage needed attention.

This stress test turns a subjective question about the clarity of a specification into a repeatable experiment.

## Connections to the core concepts

### Agent readability beyond the original team

[Agent readability](04-agent-readability.md) asks how to **help agents work in this repository**. AGENTS.md, skills, and the structure of the documentation all serve local agents.

Publishing the spec extends that idea. **Agents on other teams can work from the same specification.** Once you structure all the context and make every constraint explicit, you can distribute the result so others can recreate the system.

### A map that works across repositories

The [second core concept](00-overview.md#map-not-manual) gives local agents **a way to navigate**. AGENTS.md serves as a table of contents of about 100 lines. Progressive disclosure leads agents to more detailed documents when they need them.

Treating the spec as a product takes that principle **across repositories**. SPEC.md can guide local agents and serve as a starting point for community members. An internal map now shows an outside agent how to reproduce the entire system. There are two separate ideas here. Agent readability concerns what agents need to work in a repository. The map concerns how to present that information so agents can find their way without reading a full manual. A distributable spec extends both ideas.

## Connections to other work

### The two directions of control on Martin Fowler's site

The Guides × Sensors framework ([reference #2, in Chinese](../../references/articles.md#article-2)) distinguishes **feedforward and feedback**. Publishing the spec makes the feedforward side, the guides, an artifact you can distribute independently. SPEC gives agents high-level guidance, while WORKFLOW guides the process. Teams usually implement the feedback side locally, using sensors such as CI, linters, and evaluations.

### Extending HumanLayer's approach to AGENTS.md

HumanLayer's 60-line rule for AGENTS.md ([reference #5, in Chinese](../../references/articles.md#article-5)) guides agents within **one repository**. A distributable spec applies the idea **across repositories**. The job expands from writing concise rules for your own agents to writing rules any agent could use to reproduce the system.

### The Meta-Harness paper, from search to distribution

The Meta-Harness paper ([reference #11, in Chinese](../../references/articles.md#article-11)) asks how to automate the search for the best harness design. Distributing a spec gives that search **a social dimension**. People and agents on different teams try their own implementations in different languages and environments. As the community learns which versions work, better specifications can emerge through use.

## Key implications

- **When code is cheap, choose a language for its strengths.** The deciding factor for Symphony's reference implementation was concurrency. Elixir's OTP model fit that central requirement, and team familiarity mattered less. As the cost of generating code approaches zero, teams can give more weight to how closely a stack fits the problem. That points toward greater diversity. The convergence hypothesis in [insight 7](../thinking/cross-article-insights.md) predicts more uniformity. We still need to see which effect dominates.
- **Flaws in a spec multiply.** A single ambiguity in the product specification could lead 100 users' agents to produce 100 incompatible implementations. Cross-checking implementations in multiple languages becomes essential.
- **Responsibility for maintenance shifts.** OpenAI explicitly said it had no plans to maintain Symphony as a standalone product. That changes how the open source project works. Traditionally, maintainers look after an implementation and contributors send them code changes in PRs. Here, maintainers look after the spec and contributors propose revisions to it.

## The principle

> Linus Torvalds said that “good programmers worry about data structures and their relationships.”
>
> An equivalent for this approach might be **“good engineers worry about constraints and their composability.”** When generating code costs almost nothing, much of the value of engineering lies in designing constraints. One way to judge them is to ask how readily the same SPEC fits together with the rest of the system in different environments.
