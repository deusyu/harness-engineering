---
description: "What does an agent need to reason about your code? Familiar APIs, context it can retrieve, and an app it can launch, inspect, and measure."
sourceHash: "68656f792ad9cdc1fba56d5c2ee4114c148ec4ebdd76bd1d6758f7e2f14351c4"
---

# Agent readability

> Concept 4 of 6 in the [overview](00-overview.md).

## The original argument

Anything an agent can't bring into context at runtime effectively **doesn't exist** for it. The design priority shifts from making the code easy for people to read to making the system easy for agents to reason about.

## Key practices

### Choose “boring” technology

- Favor technologies with stable APIs and good coverage in the training data.
- Agents can more easily model familiar tools because the parts compose well, APIs change little, and examples abound.

### Know when to reimplement a small piece

The OpenAI team considered a general-purpose package in the style of `p-limit`. They ended up writing their own concurrent map helper. It had three advantages.

- It integrated closely with the team's OpenTelemetry instrumentation.
- It had 100% test coverage.
- It behaved exactly as their runtime required.

How **opaque** is the upstream behavior? If you can't easily tell what the library will do, reimplementing the subset you need may cost less than wrapping it.

### Give agents a way to operate the app

- Support launching the app from each Git worktree so every change has an isolated instance.
- Connect the Chrome DevTools Protocol to the agent runtime so the agent can inspect DOM snapshots, take screenshots, and navigate the app.
- Give the agent a temporary local observability stack. It can query logs with LogQL and metrics with PromQL. Tear down the environment when the task ends.

Now you can ask the agent to verify performance directly.

- “Make sure the service starts within 800 ms.”
- “No span in any of these four critical user journeys may take more than two seconds.”

<StartupLab />

## Further reading

### LangChain on context rot

As the context window fills up, model performance can degrade. LangChain calls this the “dumb zone” and suggests three ways to manage it.

1. **Compaction.** Summarize context selectively and move material out of the window.
2. **Offload tool output.** Keep the beginning and end of long results in context. Save the full output to the filesystem.
3. **Progressive disclosure through skills.** Load tools on demand to avoid filling the window at startup.

### HumanLayer's 60-line rule

Keep AGENTS.md to **60 lines or fewer**. HumanLayer found that longer files made agents less effective.

### How constraints enable autonomy, from Martin Fowler's site

> Narrowing the solution space can make AI more reliable.

The result seems counterintuitive. Every additional degree of freedom gives the agent another chance to make a mistake. Architectural rules narrow the solution space, which can substantially improve how well the agent works within it.
