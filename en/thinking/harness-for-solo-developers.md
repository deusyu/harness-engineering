---
description: "What a solo developer can borrow from OpenAI’s experiment, based on a close look at lalitm’s work on syntaqlite and the cost of reviewing your own code."
sourceHash: "8387ecdfccd629c4f6638f23974a49861bd6a4da0893ae6c9f714dfd56a7fcd7"
---

# Harness engineering for solo developers

> An assessment of what carries over to solo work, drawing on articles by lalitm, GitHub, LangChain, and others.
>
> April 14, 2026

---

## The argument

OpenAI's original article describes an experiment by an elite team. It grew from three to seven people, used a top model (Codex), started with an empty repository, and wrote zero code by hand. Very few developers can reproduce those conditions.

But lalitm's retrospective on syntaqlite demonstrates something important. **An experienced solo developer working in his spare time with a commercial tool (Claude Code Max at £200 a month) can also get enormous value from harness engineering**, provided he recognizes the limits and adjusts his approach.

That leaves a more useful question than whether harness engineering works for solo developers. Which of the six core concepts can we use as they stand, which need scaling down, and which don't apply at all?

---

## OpenAI's implicit assumptions and the realities of solo work

| Dimension | Assumption in OpenAI's experiment | Reality for a solo developer |
|---|---|---|
| Team | 3–7 people working full time | One person, often in spare hours |
| Model | Internal access to Codex, a top model | Commercial APIs (Claude/GPT/Gemini) |
| Codebase | Start with an empty repository | Usually legacy code or dependencies on upstream projects |
| Handwritten code | Zero, a deliberate constraint | A mix of AI and human work |
| CI/CD | A complete pipeline | Possibly just local tests |
| Budget | Unlimited | An explicit ceiling |
| Concurrency | Multiple agents in parallel | Usually one agent |
| Feedback cycle | Teammates available for PR review | Just you |

**The biggest difference is feedback.** Someone else on the OpenAI team can catch an individual's mistake. When you're the only person in the feedback loop, the [evaluation problem](evaluation-elephant-in-the-room.md) gets worse.

---

## Which of the six concepts apply?

### What you can use as is

#### Concept 1. The repository as the system of record

This matters **even more for solo developers**. Teams can still pass tacit knowledge along in Slack or in conversation. Set a solo project aside for a few days and all you remember is what you left in the repository.

lalitm felt this acutely. He lost his mental model of the codebase several times. He hadn't built up the muscle memory he would have gained by typing the code himself. His solution? He made a point of reading all the code as soon as the agent generated it.

**I'd go a step further for a solo project.** Put **the reasons behind design decisions** in the repository along with the knowledge itself. As lalitm found, recording every implicit design decision is prohibitively expensive. At least keep a record of the important ones. There's a practical return on that investment. Three days from now you'll be a different “team member.”

#### Concept 2. Give the agent a map

Progressive disclosure in AGENTS.md works just as well for a solo developer. HumanLayer suggests a limit of 60 lines, plenty for a personal project.

In *Agent-driven Development*, GitHub's Tyler McGoffin confirms that clear prompts and constraint files can significantly improve productivity even in day-to-day work with Copilot. All you need is a Markdown file. You can do it without a team or special infrastructure.

#### Concept 3. Mechanical enforcement, in part

Linters, type checks, and tests work regardless of team size.

Solo developers do need to watch for a trap lalitm discovered. **Tests can give you a false sense of security.** Even 500 passing tests can’t prove a design is sound. Without another reviewer to catch a mistake, you have more reason to spend time on design review outside the test suite, even if the reviewer is you, tired after a long day and looking at your own code again.

### What needs scaling down

#### Concept 5. How throughput changes merge decisions

OpenAI's claim that corrections are cheap and waiting is expensive rests on two assumptions.

1. Multiple agents work in parallel and need changes merged quickly.
2. Teammates can catch problems in review.

A solo developer usually works **one thread at a time**, running one agent task at a time. Throughput is rarely the bottleneck. **Quality is.**

**How I'd scale it down.** Let go of merge speed but keep the central insight. **Rapid iteration beats waiting for perfection.** The problem in lalitm's month of vibe coding was iterating without refactoring. In his account, the speed that makes AI good at writing simple code also makes it good at refactoring. If you use AI to generate code on an industrial scale, you **must** refactor continuously.

#### Concept 6. Managing entropy

OpenAI describes garbage collection agents that scan for drift in the background, update quality scores, and open refactoring PRs. That's a lot of overhead for a solo developer.

**How I'd scale it down.** You can do without automated garbage collection if you maintain **a disciplined rhythm of refactoring**. After each large batch of generated code, lalitm stepped back and asked, “Is this code ugly?” That's entropy management by hand.

Harrison Chase's three levels of learning in *Continual Learning* suggest a lighter approach.

- Model-level learning (fine-tuning) is something a solo developer can skip.
- **Harness-level learning (evolving prompts and tools) belongs in a solo workflow.** Every time you catch the AI making the same mistake again, update AGENTS.md or add a lint rule.
- Context-level learning (runtime memory) is something solo developers already do naturally, for example with Claude Code's CLAUDE.md.

### What needs rethinking from the ground up

#### Concept 4. Agent readability

OpenAI recommends choosing “boring” technology. Ease of use for AI is only one consideration for a solo developer. What led lalitm to Rust was the project's need for performance and type safety. Which language the AI knew best had little to do with it.

**I'd redefine agent readability for a solo developer as a strategy for using the stack you've chosen.** Favor idioms well represented in the AI's training data and avoid excessively clever code.

What lalitm calls the AI's “normalizing instinct,” its tendency to stick to a standard dialect, is an advantage in most places. Trouble arises in the part that gives a project its competitive edge. That's where the value often lies in doing something less obvious.

---

## What one person's harness looked like in practice

lalitm didn't use the term “harness engineering,” yet his workflow fits the framework closely.

| Harness engineering concept | What lalitm did | Effect |
|---|---|---|
| Repository as the system of record | Read the code immediately after generation to keep his mental model intact | Avoided becoming a manager who no longer understood the code |
| Mechanical enforcement | Built scaffolding for code checks, validation, and in-depth testing | Automated checks of AI output |
| Entropy management | Asked “Is this code ugly?” after each batch and refactored | Kept the codebase under control |
| Humans steer | Took back all decision-making authority | Went from a semitechnical manager to a designer with strong views |

**What struck me most** was how different his two ways of using AI were.

1. **Vibe coding in January.** He delegated both design and implementation to AI and took the manager's role. The codebase turned into spaghetti. He had to throw it all out and start over.
2. **Working with a harness from February onward.** He did the design, AI handled the implementation, and he kept reviewing and refactoring. The project shipped.

In effect he went from using AI without a harness to using it with one. That transition required no team or specialized infrastructure. It took one realization. **AI multiplies the force of your judgment. In the absence of judgment, it multiplies your mistakes.**

---

## A minimum viable harness for one person

A solo developer can get by with much less infrastructure than OpenAI describes. Here's what I'd keep.

### Essentials

1. **One AGENTS.md** (≤60 lines) covering the project structure, key conventions, and prohibited actions.
2. **Basic tests and linting.** Cover the core logic even if you don't aim for 100% coverage.
3. **Design first.** Work out what you want, then ask AI to implement it. As lalitm points out, effective communication with the agent depends on having a mental map of the code.
4. **A refactoring habit.** Review each batch of code so the codebase stays understandable.

### Worth adding

5. **A log of key decisions.** Use DECISIONS.md or architectural decision records (ADRs) to explain why you chose A over B.
6. **A glossary.** Give the AI a consistent set of names.
7. **A sense of the limits of the AI's capabilities.** Know where your current task sits on the spectrum from “AI excels at this” to “AI gets in the way.”

### What I'd skip

- Orchestrating multiple agents in parallel
- Automated garbage collection agents
- Complex session management or a meta-harness
- Sprint contracts, since one person has nobody to negotiate with

---

## How this connects to YDD's data

YDD (Miss-you) applied the theory of constraints to the AI productivity paradox. PRs per person increased by 98%, yet none of the four DORA metrics improved. PR size rose by 154% and review time by 91%.

For a solo developer, **you are the review bottleneck**. One advantage over a team is that you can change your own review habits directly.

- Target **the places where AI is most likely to go wrong**, especially architectural decisions, API design, and edge cases, instead of trying to review everything.
- Give AI the first review pass, following the Evaluator idea in Anthropic #4. Do a focused second pass yourself.
- Follow lalitm's strategy. He considers knowing where you stand on those axes at any given moment the central skill in using AI effectively.

---

## Open questions

1. **How long does a solo developer's harness last?** Teams update their harnesses with each model generation (3–6 months). Personal projects often run for less time (1–3 months). Does the harness need to evolve along with the project?

2. **Does zero handwritten code make sense for one person?** OpenAI imposed it as a deliberate constraint. In lalitm's experience, a mix worked better. Write the part that gives the project its competitive edge yourself and let AI handle the rest. That may be a healthier balance.

3. **Can a community provide the feedback a solo developer lacks?** Feedback and issue reports from open source users can partly fill in for team review. But first the project needs users. That's a chicken-and-egg problem.

4. **How should budget limits affect harness design?** lalitm worked on a fixed budget of £200 a month. One run in Anthropic #4 cost $125–$200. A solo developer has to balance how precise the harness is against what it costs to run.

---

## My take

I think harness engineering is **essential** for solo developers. With nobody else to catch a mistake, you have more need for systematic constraints and feedback.

The form it takes is quite different from OpenAI's heavy infrastructure. I'd keep a solo harness **lightweight, centered on human judgment, and weighted more toward design review than automated verification**.

lalitm's story makes the strongest case. Measuring how much harness infrastructure he had in January or added in February would miss what changed. **He found a form of harness that worked for one person.** He made his own design decisions, let AI do the implementation, reviewed continuously, and refactored with discipline.

It's a lot simpler than OpenAI's six concepts. It works, and you don't have to be OpenAI to use it.
