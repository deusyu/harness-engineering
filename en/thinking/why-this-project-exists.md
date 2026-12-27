---
description: "Could one engineer and one agent rebuild a working product and keep improving it? This project starts with a way to assess complexity and lays out three tests for the method itself."
sourceHash: "b77a4009b0eca82fbce9732aacc36b7e1b33e62d5903c3fe3466b20dcfd771f0"
---

# From measuring complexity to rebuilding a product — why I started this project

Related essay · [Software project complexity in the age of AI](./software-project-complexity-in-the-ai-era.md)

## The idea behind the project

A better-looking `AGENTS.md` or a stricter linter would be a modest ambition for harness engineering.

The real question is much bigger.

> Once AI agents can understand, explore and change code, where does the bottleneck in software engineering move?

My bet is that the bottleneck moves from writing code to making complex systems understandable, open to constraints, verifiable, reproducible and able to evolve over time.

Here’s the practical difference I want this project to make.

> Put the work of rebuilding a full-fledged product and continually improving it, once reserved for elite teams, within reach of one engineer and one AI agent.

By “rebuilding” I mean understanding an existing project, product or system, extracting its core structure, essential features and key constraints, and building it again with a new stack, toolchain and engineering methods. The goal is to preserve the essentials. A pixel-perfect copy or a 100% behavioral match isn’t required.

I started this project to see whether I could make each step in this chain lead to the next.

```text
We can assess complexity
  ↓
We can make knowledge explicit
  ↓
We can package tasks into self-contained units
  ↓
An agent can take over
  ↓
We can verify the results
  ↓
We can rebuild the product
  ↓
The system can keep evolving
```

---

## 1. Start by measuring project complexity in the age of AI

In [Software project complexity in the age of AI](./software-project-complexity-in-the-ai-era.md), I offered this definition of complexity.

> What it costs people and agents to steer a system together.

Traditional measures still help us understand a project. We can count lines of code, files, modules and dependencies, and measure coupling and cyclomatic complexity.

They describe the structures that carry complexity. How complex the work itself will be is another question.

Once an AI agent is involved, other questions matter more.

```text
Can AI understand it?
Can AI explore it?
Can AI change it?
Can AI verify it?
Can people trust the process at low cost?
```

I group these concerns into six dimensions of complexity.

| Dimension | What we’re really asking |
| ----- | ------------------------ |
| Pressure on context | How much context does one task pull in? |
| Ease of prompting | Can people describe a feature clearly enough for AI to implement it consistently? |
| Convergence of exploration | Does AI have a path, feedback and a stopping point? |
| State entanglement | Will a local edit wake up the entire system? |
| Hidden knowledge | How much of what keeps the system working correctly remains implicit? |
| Cost of verification | How cheaply can we prove the agent’s work is correct? |

There’s also an important denominator in the equation.

> **Capsuleability** is the ability to divide a complex system into pieces small enough to understand, change and verify independently.

When that’s possible, AI can take charge of one piece at a time. Otherwise, every change it makes could put the entire system at risk.

For a decisive measure of complexity, look beyond code size and ask two questions.

```text
Can we refactor it?
Can we rebuild it?
```

Refactoring and rebuilding expose all the problems at once. Do we need too much context? Are the boundaries clear? Is too much knowledge hidden? Can we trust the checks? How tangled is the state?

Put another way,

> Trying to rebuild a system reveals its complexity.

---

## 2. The Apprentice pathway, from recording to transferring

Let me borrow the metaphor of the Apprentice pathway.

By Apprentice I mean a particular set of abilities. Experience level has little to do with it.

```text
Observe → Record → Copy → Reproduce → Transfer
```

Originality takes a back seat. When you see a capability, first record it and then try to reproduce it. You can fall short of a 100% match as long as you capture what’s essential.

Here’s what an apprentice does in engineering terms.

> Study an existing project, break it down into structures you understand, then rebuild it in your own language, with your own tools or stack. See how close you can get.

That’s how independent developers and small teams can do more with limited resources in the age of AI.

Each of the four actions after observation draws on a different part of harness engineering.

| Apprentice’s action | Engineering task | How harness engineering helps |
| ---- | ---------------- | --------------------------------- |
| Record | Make implicit project knowledge explicit | Repository as the system of record, `AGENTS.md`, SPEC, thinking |
| Copy | Build an equivalent system on the same stack | Map, not manual. Spec as product. |
| Reproduce | Get it working at a different time, in another environment or with another team | Mechanical enforcement, tests, CI, scripts, constraints |
| Transfer | Rebuild in a different language, stack or setting | Agent readability, separating structure from implementation |

One insight matters most here.

> A rebuild can settle for a partial match.

The bar stays high. What changes is the goal.

Rebuilding a product doesn’t necessarily require all of the following.

```text
100% equivalent behavior
100% identical tech stack
100% identical interactions
100% coverage of edge cases
```

These are the questions I care about more.

```text
Do users get the same core value?
Have we reproduced the core business processes?
Have we reproduced the core data structures?
Have we preserved the key constraints?
Have we held the line on minimum quality?
```

Insist on a 100% match and the work you hand to AI can easily grind to a halt over a handful of edge cases, historical baggage and unwritten conventions.

Accept a controlled approximation of 70%–90%, rebuild the core first and keep iterating, and you can really pick up speed.

That’s the point of the Apprentice pathway.

> Record it, then reproduce it. Start with a resemblance and work toward a closer match. Get it running and keep it evolving.

---

## 3. How rebuilding leads to building

Once a project is easy enough for an apprentice to reproduce, a chain reaction starts.

```text
We record what we know about the project
  ↓
We break the complexity down
  ↓
We can package tasks into self-contained units
  ↓
An agent can take charge of a piece
  ↓
We can verify the results
  ↓
One engineer can rebuild a production-grade system
  ↓
A small team can keep improving several products
```

The strength of AI as a programmer explains only part of that chain.

Code generation itself is less and less of a bottleneck.

Here’s where we still get stuck.

```text
What should we write?
Which rules apply?
Where do we start?
What must we leave alone?
What counts as done?
How do we prove it’s correct?
How do we keep it running over time?
```

These are the problems harness engineering sets out to solve.

A trick for generating code once won’t carry us far. We need to design the engineering environment around the agent so we can guide its work, constrain it, verify it and reuse it.

By that measure, a lone developer getting lucky on one project falls short of the goal I have in mind.

> One person should be able to deliver N projects reliably, with each new project costing less at the margin.

That’s what I mean by rebuilding a product and continually improving it.

---

## 4. Why now?

Until recently, this wouldn’t have worked.

Early AI programming tools mostly completed code, generated snippets or answered narrowly scoped questions. They made us faster, but could rarely explore, understand and change a complex project on their own.

Today’s AI agents are beginning to acquire a few crucial abilities.

```text
They can search the code on their own.
They can read documentation and error logs.
They can run commands and make corrections based on feedback.
They can follow a call chain across files.
They can get closer to the goal over several attempts.
```

Alongside generating code, AI is starting to act as an independent participant whose work we can orchestrate.

That presents a new problem.

Once AI can explore on its own, our job shifts from spelling out every step to designing an environment where that exploration converges.

```text
Where’s the entry point?
Where are the constraints?
Where are the specifications?
Where are the tests?
Where does failure show up?
Where does a person review the work?
```

That shift explains why harness engineering is emerging now.

While the model is too weak, work on a harness amounts to little more than organizing documentation.

Once the model can explore independently but lacks constraints and verification, the harness becomes essential engineering infrastructure.

In other words,

> Once AI can take on a piece of engineering work, the scarce skills shift from generating code to imposing constraints, providing feedback and verifying results.

---

## 5. What this project is for

In one sentence,

> Turn harness engineering from a collection of concepts into a repeatable method for building products.

Collecting attractive ideas in a repository is easy. I want to test something here.

```text
Can we develop engineering methods that we can preserve, apply and carry between projects,
so AI agents can reliably help rebuild production-grade software and keep improving it?
```

Every directory in this repository should serve one purpose, reducing the cost of handing complex projects over to AI.

| Directory | How it reduces complexity |
| ------------- | -------------- |
| `concepts/` | Distill the core ideas so they’re easier to understand. |
| `thinking/` | Develop independent judgment to avoid the cost of following others blindly. |
| `practice/` | Run real experiments to avoid wasting time on empty talk. |
| `tools/` | Turn methods into tools to cut down on repeated work. |
| `works/` | Produce work others can reproduce to test its ultimate value. |
| `references/` | Keep the system current by incorporating developments elsewhere. |
| `feedback/` | Record failures and counterexamples to refine the method. |
| `prompts/` | Capture repeatable techniques to reduce the cost of collaboration. |

If I can’t say which part of that complexity a directory helps reduce, it has no place here.

Counting documents and rules won’t tell you the value of harness engineering. What matters is whether it keeps answering these questions.

```text
Is this system easier for AI to understand?
Is this task easier to break down?
Is this constraint easier to follow?
Is this result easier to verify?
Is this product easier to rebuild?
```

---

## 6. What this project needs to prove

Ultimately this project has to pass several tests.

### 1. The smallest test of a product rebuild

Pick a product small enough to tackle but complete in its own right. Here are some candidates.

```text
A CRUD system
A content management tool
A lightweight SaaS product
An internal operations console
A data dashboard
```

Then start with a SPEC, constraints, prompts and a toolchain. See whether one engineer and one AI agent can turn them into a working version.

We’ve seen AI write code. Here’s what we still need to prove.

```text
From understanding to building, building to verification, verification to iteration,
can we build a harness around that whole process?
```

### 2. The test of a partial rebuild

We can accept less than 100% equivalence, provided we say exactly where we’ve made concessions.

```text
Which features did we preserve in full?
Which behaviors did we simplify?
Which edge cases did we leave out?
Which parts of the stack did we replace?
Which constraints must remain in force?
```

If the compromises remain implicit, I can’t trust the rebuild.

Make those compromises explicit and rebuilding becomes a form of product design.

### 3. The recursive test

This project should meet its own standards.

Could someone else use this repository to create an equivalent learning archive, system of methods or product development process?

Until they can, we haven’t really built a harness for the project itself.

---

## Open questions

Some questions remain open. They’re exactly why I think this project is worth pursuing.

```text
What’s the smallest example that would count as a real test of rebuilding a product?
```

```text
If working with AI keeps getting simpler, what will an engineer’s central responsibility become?
```

```text
Can we quantify how easy a system is to reproduce?
```

```text
Do the six dimensions cover complexity, or are we missing token costs, model drift, tool reliability and other factors?
```

```text
Can this project pass its own recursive test?
```

One round of thinking won’t settle those questions. We’ll have to keep trying things, documenting what happens and correcting course.

---

## Next steps

I see three things to do next.

First, pick the smallest viable case for rebuilding a product.

Resist the temptation to start with a large system. Start small, with a working, testable product whose boundaries are clear and whose features are complete.

Second, give the method a tangible form.

Turn complexity assessment, SPEC extraction, packaging tasks into self-contained units, agent execution and feedback from verification into tools, templates, prompts and checklists.

Third, let experience correct the theory.

An idea that doesn’t help us rebuild a product is still just an idea.

A tool that doesn’t lower the cost of verification is decoration.

A process that doesn’t help an agent finish tasks more reliably has no place in harness engineering.

---

## Closing thoughts

There’s more to software engineering in the age of AI than asking AI to write code.

These questions matter more.

```text
How do we make a complex system possible to describe?
How do we make tacit knowledge possible to record?
How do we make tasks easier to divide?
How do we help an agent’s exploration converge?
How do we make generated results verifiable?
How do we make a product possible to rebuild, transfer to new settings and continually improve?
```

That’s why this project exists.

The ultimate measure of harness engineering is a capability. More documentation alone won’t give it to us.

> One engineer and one AI agent can reliably understand a complex system, rebuild production-grade software and keep it evolving.
