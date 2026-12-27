---
description: "How much code must an agent read to make a small change? Six questions about the context, hidden knowledge and verification costs that shape project complexity."
sourceHash: "676755d0085fb1076e4d6f4e16fd8f0e2d77e28a136bbf26def3fb10542bdf31"
---

# Software project complexity in the age of AI

To assess how complex a software project was, we used to start with lines of code, file and module counts, cyclomatic complexity, and coupling.

Those measures still work.

Once AI agents join the engineering process, though, we need to know more.

Code gives machines instructions and lets people pass knowledge on to one another. Now it also gives people and agents a way to work together. A person describes an intent, AI explores the project, tools run and return feedback, and the person decides whether to trust the result.

That changes the central question about software complexity.

```text
The size of the project tells us little on its own.
Can AI understand, explore, change and verify it?
How much does it cost a person to trust that process?
```

In the age of AI, software complexity comes down to **what it costs people and agents to steer a system together**.

---

## 1. How size puts pressure on context

The number of files, lines and modules still gives us a first look at complexity.

They describe where complexity can live. They tell us little about how much of it lives there.

A million lines of well-structured, repetitive CRUD code may be easier to follow than 5,000 lines of dense algorithms, trading logic, risk controls or compiler internals.

When I look at the size of a codebase today, my first question is this.

```text
How much context will this project consume?
```

For a particular task, how many files must AI read, modules must it cross, configurations must it load and call chains must it trace? Those counts matter more than the total size of the codebase.

So we can think of the complexity that comes with size as **pressure on context**.

More code needn’t mean more complexity.
But when even a minor request drags in a huge amount of context, you already have a complex system.

---

## 2. Semantics and how easily a feature fits into a prompt

A feature count also tells only part of the story.

What matters more is whether we can describe those features clearly.

For a simple feature, plain language consistently gets the idea across.

```text
When a user places an order, the system creates the order and deducts stock. Once payment succeeds, it sends a notification.
```

With a complex one, this may be as precise as we can get.

```text
It’s basically order processing, but the path depends on the channel, customer, legacy version, promotion rules, exceptions and manual intervention.
```

Here complexity arises from what gets lost in translation between language and code.

A feature that people struggle to explain is hard for AI to implement consistently. AI can generate code. It can’t conjure up unstated business boundaries, historical reasons or constraints on exceptional cases.

That gives us a name for this aspect of functional complexity in the age of AI.

```text
The difficulty of expressing a feature in a prompt.
```

The harder a feature is to specify in a prompt, the harder it is for AI to understand, change, test and reproduce.

---

## 3. Context and whether exploration converges

Today’s AI agents are already good at exploring on their own.

An agent can find an entry point, read the README, analyze dependencies, trace calls, run commands, observe errors and use that feedback to make further corrections.

We used to ask a more limited question.

```text
Can AI explore this project?
```

Now we also have to ask the next one.

```text
Will that exploration converge?
```

Give a project clear entry points, a reliable build, useful error messages, runnable tests and a consistent directory structure, and AI can gradually map even unfamiliar territory.

Scatter the logic across code, configuration, databases, scripts, queues, scheduled jobs and old patches, and the search can go on forever.

AI keeps uncovering more context and struggles to tell what’s central, what’s noise and what’s a binding constraint.

So to judge complexity, look at what happens once the agent starts exploring.

```text
Does AI have a path to follow, feedback along the way and a stopping point?
```

---

## 4. Boundaries, module coupling and tangled state

Software engineers traditionally talk about coupling.

Working with AI makes it even more important to talk about how state gets tangled.

When the boundaries are clear and each module has well-defined inputs, outputs, dependencies, side effects and verification methods, we can split the work into relatively independent tasks.

Those modules are good candidates for delegating to AI.

Within a limited scope, AI can complete a whole cycle.

```text
Understand the requirement
Locate the code
Change the implementation
Run the tests
Make corrections based on feedback
```

Now imagine a feature that depends on global state, implicit settings, historical data, external services, customer-specific branches and hacks nobody dares to delete. The boundaries of the module disappear in that tangle of state.

In a system like that, the smallest action an agent takes can have consequences everywhere.

Look beyond whether the modules depend on one another and ask this.

```text
Will a local edit wake up the entire system?
```

The more tangled the state, the harder AI finds it to work locally and the harder people find it to review changes safely.

---

## 5. Hidden knowledge beyond the visible code

AI can read code, documentation, tests and logs.

It can’t read what nobody wrote down.

In many projects, the key to understanding the complexity lies outside the repository.

```text
Why do we sleep for 50 ms here?
Why can’t we delete this field?
Why can’t we call this API concurrently?
Why have we kept this ugly if branch all this time?
Why must this seemingly redundant check stay in place?
```

The answers might live in a veteran’s memory, a postmortem, a chat thread or a customer contract. They might date back to a production incident, a migration or a long series of real-world compromises.

That’s what I mean by hidden knowledge.

The more of it there is, the easier it is for AI to be confidently wrong.

It may dismiss an old patch as redundant, treat a special case as a code smell or turn an ugly implementation into an elegant one that’s wrong.

So a large part of software complexity in the age of AI hinges on one question.

```text
How much of what we need to know to run the system correctly remains implicit?
```

As far as AI is concerned, knowledge absent from the code, documentation, tests and constraints might as well not exist.

---

## 6. Verification and the cost of trust

AI has dramatically lowered the cost of generating code.

Writing a piece of intricate logic might once have taken days. Today AI can produce what looks like a complete implementation in minutes, sometimes in tens of seconds.

With generation so cheap, verification is where the costs mount up.

```text
Did it get the code right?
What did it miss?
What did it break?
Can I trust its explanation?
Does someone still have to read through the source again?
```

That’s the asymmetry of verification.

AI can propose a solution quickly. A person may still spend a long time making sure it won’t cause trouble in the real system.

On a project with no tests, little observability, an unstable environment and fuzzy boundaries, every increase in AI output adds to the human verification burden.

Once we can write the code, the difficult question becomes this.

```text
Can we prove that what we wrote is correct?
```

That makes the cost of verification one of our central measures of complexity in the age of AI.

Ultimately, what makes a system suitable for collaboration with AI is the ability to verify AI’s changes quickly, reliably and cheaply.

---

## A simple formula

Here’s how I’d express software project complexity in the age of AI as a formula.

```text
Project Complexity ≈
Semantic Density
× Context Span
× State Entanglement
× Implicit Knowledge
× Verification Cost
÷ Capsuleability
```

In words, the relationship looks like this.

```text
Denser semantics increase complexity.
A wider span of context increases it.
More tangled state increases it.
More hidden knowledge increases it.
Costlier verification increases it.
The easier it is to package work into self-contained units, the lower the complexity.
```

I’m using the formula as a guide to judgment. The arithmetic is approximate at best.

```text
The physical size of the code tells us only so much.
Can we describe the system, fit it into context, work on it in pieces, bring exploration to a close, make changes and verify them?
```

---

## How refactoring and rebuilding reveal complexity

In the end, two questions can tell you how complex a project is.

```text
Can we refactor it?
Can we rebuild it?
```

Refactoring means improving the structure while preserving behavior.

Here’s what that tests.

```text
Are the boundaries of the behavior clear?
Can we trust the tests?
Have we made hidden knowledge explicit?
Is it safe to make a local change?
```

Rebuilding means extracting the core functionality and implementing a new system that’s equivalent or nearly so.

That puts a different set of questions to the test.

```text
Can we explain the main features clearly?
Do we have all the business rules?
Can we make sense of the data model?
Can we spell out where each exceptional case begins and ends?
```

Some projects have dreadful code and simple features. They’re hard to refactor and easy to rebuild.

Other codebases look tidy, yet their business rules, historical data, exceptional states and external dependencies are extraordinarily complex. A local refactor may be easy while a full rebuild is exceedingly difficult.

Refactoring and rebuilding are decisive tests because they bring the full complexity into view.

They expose every problem with size, semantics, context, state, hidden knowledge and verification.

---

## In brief

We can distill software project complexity in the age of AI into six questions.

```text
1. How much pressure does it put on context?
2. How densely is meaning packed in?
3. Can we describe it clearly in a prompt?
4. Does exploration converge?
5. Can we disentangle the state?
6. Can we verify changes at low cost?
```

Or more simply,

```text
AI can produce code even on a complex project.
The hard part for a person is telling whether AI understood the problem, fixed it correctly and left the rest of the system intact.
```

That brings us to the question at the heart of harness engineering.

Once AI can generate code, how do we design an engineering environment where it can understand context, obey constraints, explore, receive feedback and correct mistakes, all while keeping the human cost of establishing trust low?

The focus of software engineering is shifting from writing code to designing systems agents can steer.

Analyzing complexity is the first step toward understanding that shift.
