---
description: "Eight observations from comparing the literature with the Ralph experiment, from harness lifecycles and model coupling to the limits of evaluation."
sourceHash: "2ddfba4c40a8d2c7b1f28d8c924617ceef368931030d1ab2908704cf250f88a5"
---

# Eight observations from reading and running harnesses

> A comparison of the articles in references/, the notes in concepts/, and the Ralph experiment in practice/. I wrote the first version when the library held just eight articles and have added to it since. See [the current library (in Chinese)](../../references/articles.md).
>
> April 9, 2026. Updated April 10 to include the full article on Martin Fowler's site.

---

## 1. Harnesses have a lifecycle that nobody discusses

Every article treats the harness as **something you design**. How do you design it well? Put the evidence together, though, and you can trace a harness **from birth to retirement**.

| Stage | Evidence |
|---|---|
| Birth | The original OpenAI article designs AGENTS.md and a linter from scratch. |
| Growth | Anthropic #4 uses three agents and a sprint contract in V1 ($200, 6 hours). |
| Pruning | Anthropic #4 drops sprints in V2 ($125, 4 hours). |
| Obsolescence | In Anthropic #6, context resets become dead weight on Opus. |
| Replacement | Anthropic #7 treats harnesses as cattle. You can swap one out at any time. |

**How long does a harness stay useful?** Anthropic's timeline suggests a lifespan of roughly **one model generation** (3–6 months) from design to obsolescence. If that pattern holds, harness engineering requires **ongoing gardening**. In essence, it's the same job as [managing entropy](../concepts/03-entropy-and-garbage-collection.md) (concept 6). Yet nobody has put the harness itself into the garbage collection loop.

**An extension of the idea.** I'd call this **harness gardening**. Like code, a harness needs regular pruning. After each model upgrade, stress-test each component to see if it's still carrying any weight. Remove the dead weight and add new capabilities. OpenAI's garbage collection agents ought to scan the harness too.

### A case study in OpenAI Symphony, April 27, 2026

Symphony ([#16 in the Chinese library](../../references/articles.md)) gives us a full example of **birth, evolution, and distribution**.

| Stage | What happened with Symphony |
|---|---|
| Birth | In V1, a Codex session in tmux polled Linear and spawned subagents. It was crude and unreliable. |
| Evolution | V2 moved into the main repository, where the existing harness, skills, and guardrails made it much more capable. |
| Extraction | V3 split the design out into standalone `SPEC.md` and `WORKFLOW.md` files, independent of any one repository. |
| Validation | Codex implemented the spec in Elixir, TypeScript, Go, Rust, Java, and Python. Differences revealed ambiguities in the spec. |
| Distribution | On open sourcing it, the team explicitly said it had **no plans to maintain Symphony as a product**. The harness design itself became a distributable artifact. |

**What this adds.** Alongside the lifecycle of an individual harness, **a good design has a distribution cycle**. An internal tool becomes a reproducible specification in SPEC.md. After harness gardening comes what I'd call harness dispersal. Extract mature patterns into portable specifications that other teams' agents can use.

---

## 2. Four schools of thought disagree on the bottleneck

| School | Examples | Main argument | Where's the bottleneck? |
|---|---|---|---|
| **Constraints** | OpenAI, HumanLayer | Improve the constraints. | Too many possible solutions make the model unreliable. |
| **Architecture** | Anthropic #4, #7 | Improve the architecture. | A monolithic design limits scaling. |
| **Control theory** | Böckeler's full article on Fowler's site | Design control loops systematically. | Feedforward and feedback are out of balance. |
| **Skeptics** | YDD | We may be solving the wrong problem. | Something outside coding is holding up delivery. |

**How sharp is the disagreement?**

- The constraints school argues that tighter constraints allow more autonomy. Add more linters.
- The architecture school says the assumptions you encode in a harness will age. Bake in fewer assumptions.
- The control theorists ask whether feedforward and feedback close the loop. Ashby's law requires the regulator to match the variety of the system it regulates.
- The skeptics wonder if you're speeding up a step that already has capacity to spare. Hold off on adding anything.

**All four schools have data on their side.** This repository's concepts lean toward the first one, following the original OpenAI article. I've yet to do enough to integrate the other three.

**My take is that they operate at different levels.**

- The constraints school addresses **reliability with the current model**. That's a tactical question.
- Control theory gives us **a systematic way to design constraints**. That's a question of method.
- The architecture school deals with **maintainability across model generations**. That's a strategic question.
- The skeptics ask **whether this whole approach is worth investing in**. That's a question about the premise.

Böckeler effectively takes the constraints school a step further. Once you've decided to add constraints, you need to design a closed loop of feedforward and feedback. A mature practice of harness engineering should make room for all four perspectives.

---

## 3. The circular dependency in model and harness evolution

LangChain says models overfit to particular harnesses during post-training. Anthropic says harnesses encode assumptions about the capabilities of a particular model.

Together these create a **circular dependency**.

```
Model adapts to harness in training → Harness tailored to model → Model upgrade
          ↑                                                           ↓
          └────────────── Redesign harness ←───────── Harness goes stale
```

**Questions I haven't seen answered**

- If you use a different harness from the one the model adapted to in post-training, how much performance do you lose? LangChain describes a fall from the top 5 to the top 30 on Terminal Bench.
- Will **every model provider eventually bundle its own harness**? That's already happening with Claude Code and Codex.
- Is portability across models an illusion?

**One implication.** If coupling is inevitable, does Anthropic’s meta-harness in #7 really make harnesses interchangeable? It could instead **lock users into Anthropic’s interface standards**. `execute(name, input) → string` and `getEvents()` look generic. The session format, event structure, and tool-calling protocol are all specific to Anthropic.

---

## 4. Evaluation is the Achilles' heel of the whole system

The critique on Fowler's site pointed out that the original OpenAI article left out **verification of functional correctness**. Each subsequent article tried a different approach to evaluation.

| Article | Approach | Result |
|---|---|---|
| OpenAI | Linters and structural tests | Guarantees structure alone. Behavior remains open. |
| LangChain | Awareness of context rot | Detects degradation without fixing it. |
| Anthropic #4 | Separate evaluator and sprint contracts | Self-evaluation fails. An external evaluator is necessary. |
| HumanLayer | Backpressure from tests and builds | Catches only errors you can test for. |
| Anthropic #6 | BrowseComp benchmark | Measures capability without guaranteeing correctness in production. |
| **Full article on Fowler's site** | **Three dimensions** | **Names the elephant in the room, the behavioral harness.** |

Böckeler gives the most candid breakdown in the full article. Harnesses can regulate maintainability (most mature), architectural fitness (intermediate), and behavioral correctness (weakest). She's blunt about how much faith the approach puts in AI-generated tests and how far short they still fall.

**The central gap.** Backpressure from linting, tests, and type checking catches **only structural errors and regressions**. The whole system lacks a reliable answer for code that compiles, passes its tests, and does the wrong thing. In my Ralph experiment, the Builder caught its own character-count bug. A test covered that case. What if the initial understanding of the requirement had been wrong?

**What follows.** For now, harness engineering works reliably only in domains where **requirements are explicit and testable**. In areas with ambiguous requirements or hard-to-formalize correctness, such as design, product decisions, and security audits, backpressure alone offers too little assurance. The evaluator in Anthropic #4 comes closest to solving this, but that account acknowledges that self-evaluation fails. Böckeler suggests mutation testing as one direction and labels it an expensive option.

---

## 5. The human role shrinks from article to article

| Article | What people do |
|---|---|
| Original OpenAI article | Design the environment, break down tasks, prompt agents, and verify results |
| LangChain | Write AGENTS.md and configure components |
| HumanLayer | Adjust six settings |
| Anthropic #4 | Write a prompt of 1–4 sentences |
| Ralph experiment | Write PROMPT.md (7 lines) |
| Anthropic #7 | Unclear. The article doesn't mention people. |

**The direction is clear.** People design the whole environment, then they write a few lines of instructions, then they become API customers. The Managed Agents article **never once mentions the idea of humans steering**.

**My question.** When the harness manages sessions, provisions sandboxes, and chooses its own retry strategy, has [“Humans steer, agents execute”](../concepts/00-overview.md) become a polite fiction? Or has steering moved up a level, from managing operations to setting business goals?

**An analogy.** This reminds me of the shift from micromanagement to managing by objectives and key results (OKRs). A manager once watched every task and later set only the objectives. But OKRs assume the people doing the work can exercise independent judgment. Whether agents can meet that assumption is precisely what the evaluation problem in observation 4 calls into question.

### Evidence from OpenAI Symphony, April 27, 2026

Symphony ([#16 in the Chinese library](../../references/articles.md#article-16)) takes the shift in the human role **beyond engineering**. In the article's account, translated here from the Chinese excerpt,

> Our product managers and designers can now submit feature requests directly to Symphony. They don't need to check out the repository or manage Codex sessions. They describe the feature they want and get a review packet that includes a video demo of the feature running in the real product.

That adds a new category. **Product managers and designers can initiate the work alongside engineers.** My original question was what engineers still do. Symphony asks who else can initiate engineering work. The answer is anyone who can describe a requirement.

| Article | Who can initiate engineering work? |
|---|---|
| Original OpenAI article / LangChain / HumanLayer | Engineers who write AGENTS.md, prompt agents, or adjust settings |
| Anthropic #4 | Engineers writing prompts of 1–4 sentences |
| **Symphony** | **Anyone who can describe a requirement, including PMs, designers, and remote engineers using a phone** |

**What this adds.** The human role is changing in two directions. As the engineer's individual role narrows, **the range of people who can initiate work broadens**. Total participation might actually increase. Each person's work moves closer to product decisions and farther from implementing code. That lends weight to my OKR hypothesis. People as a group are moving toward setting business goals.

---

## 6. OpenAI's figures and YDD's data at scale contradict each other

| Source | Individual efficiency | Organizational efficiency |
|---|---|---|
| OpenAI | 3 people → 1 million lines, 3.5 PRs per person per day, with throughput still rising as the team grew to 7 | ✅ Improved |
| YDD / METR | Measured 19% slower, perceived 20% faster | ❌ Worsened |
| YDD / Faros | PRs per person up 98% | No improvement in any of the four DORA metrics |

**The unexplained gap.** Why did OpenAI's team improve efficiency at both levels when large-scale telemetry points the other way?

I can think of four possible explanations.

1. **OpenAI's team is an outlier.** They have the best models, harnesses, and engineers. Others can't reproduce that combination.
2. **The key constraint is zero handwritten code.** Forcing every task through the harness eliminates the inefficiency of AI writing half the code and people reworking the other half. Most teams can't realistically impose that rule.
3. **They started with an empty repository.** They carried none of the cognitive burden of legacy code. Hypothesis 4 on Fowler's site hints at this when it suggests retrofitting a harness onto legacy code might be uneconomical.
4. **Survivorship bias.** OpenAI published a success story. Teams that used Codex and failed are unlikely to write blog posts about it.

**What I'd do with those numbers.** I'd start from YDD's results as a baseline and measure how much harness engineering can narrow the gap with OpenAI. Using OpenAI's numbers as the benchmark would assume too much.

---

## 7. Convergence on a technology stack risks a monoculture

The article on Fowler's site predicts that stacks will converge as ease of use for AI displaces developer preference in technology selection. Anthropic #7 predicts harness convergence through a meta-harness. LangChain exposes the coupling between model and harness.

If all three happen together, we could get **one dominant model → one dominant harness → one dominant technology stack**.

That's the risk of a **digital monoculture**. Consider the analogy of bananas. If 80% of the world's bananas are Cavendish, a single fungus can threaten the entire industry. If everyone builds with Claude, Claude Code, and TypeScript, one model regression can affect everybody.

**Forces pulling the other way**

- Open source models such as Llama and Mistral offer alternatives.
- LangChain's data suggests switching models may require adapting the harness again. Switching is expensive.
- HumanLayer's “start simple” principle suggests we could keep lock-in low, but deep integration makes migration hard in practice.

None of the articles so far discusses the role of **technical diversity in system resilience**.

### A counterexample and its limits, OpenAI Symphony, April 27, 2026 ([#16 in the Chinese library](../../references/articles.md))

Symphony gives us evidence **in the opposite direction**. When code is free, technology stacks can **diverge**.

OpenAI's engineers explicitly cited Elixir's concurrency support when explaining why they chose it for the reference implementation. Team familiarity and ease of use for AI didn't drive the decision. In the article's words, translated here from the Chinese excerpt,

> When code is effectively free, you can finally choose a language for its strengths.

This **runs counter** to the prediction that ease of use for AI drives convergence. When engineers no longer bear the cost of asking “Can I maintain this code?”, they're free to choose what fits the problem. Elixir or Erlang for concurrency, Julia for numerical computing, Rust for systems programming, Python for prototyping.

Yet Symphony also offers **evidence for convergence at another level**. The team had Codex implement the same SPEC in TypeScript, Go, Rust, Java, and Python. **Every implementation succeeded.** That suggests two outcomes.

- **Specifications (SPEC.md) converge.** Agents working in every language need to understand them.
- **Implementations diverge.** Different languages fit different problem domains.

That **changes the prediction** I made in observation 7. We may see a two-level structure in which specifications and interfaces converge while implementations diversify. The Cavendish analogy may miss the mark. A better analogy might be the interface to the Linux kernel and the variety of implementations flourishing in user space.

**What's still open?** Which factor really drives convergence or divergence? Engineer familiarity, the old constraint? Ease of use for AI, the hypothesis on Fowler's site? Or fit to the problem domain, as Symphony suggests? I haven't seen a systematic comparison of all three.

---

## 8. Harness engineering as supply chain management for AI output

YDD uses the theory of constraints (NCX-10) to analyze the AI productivity paradox. Follow that analogy all the way through and you get this picture.

```
Manufacturing supply chain                AI code supply chain
──────────────────────────                ────────────────────
Factory = model                           Produce code
Quality control = backpressure            Catch bad code with lint and tests
Warehouse = session                       Persist intermediate artifacts
Logistics = harness                       Orchestrate and route work
Retail = delivery (merge/deploy)          Realize the final value
```

**The central insight of the theory of constraints** is that optimizing a step with capacity to spare does nothing for total throughput. YDD's data shows coding wasn't the bottleneck in the case it measured. PRs rose by 98% while DORA metrics stayed flat. So where is the bottleneck?

From a supply chain perspective, I see three candidates.

- **Understanding requirements.** How accurately can a person translate a requirement into a prompt?
- **Review.** PR size increased by 154% and review time by 91%.
- **Integration.** How do you combine code produced by multiple agents?

**Harness engineering currently focuses on the factory and quality control. The bottlenecks may be in logistics and retail.** The meta-harness in Managed Agents tackles logistics, though the team doesn't describe it in these terms.

**An implication.** If this analysis holds, the next big gains in harness engineering will come from **automating reviews** and **orchestrating integration**. That's exactly what the original OpenAI article's agents reviewing agents and the “multiple brains” in Anthropic #7 try to address. The direction looks right. The solutions still have some way to go.

---

## Open questions

1. How often should we run garbage collection on the harness? After each model upgrade? Quarterly? Continuously?
2. Can a harness work across models, or is coupling inevitable?
3. What does human steering mean in the age of meta-harnesses? Böckeler says to direct human attention to where it matters most. Where exactly is that?
4. What solution to evaluation can scale? Formal verification? Adversarial tests? Human spot checks? Can mutation testing carry the weight of a behavioral harness?
5. Where does stack convergence end? A monoculture or diverse implementations behind standard interfaces?
6. Looking at the supply chain, where would an investment in harness engineering have the greatest impact next?
7. Should harnessability be a primary criterion for choosing a stack? If so, is the Java/Spring ecosystem a better fit than Python/TypeScript for building platforms in the age of agents? See [Harnessability and Java](harnessability-and-java.md).
8. How do we measure harness coverage? Böckeler introduced the concept without proposing a method. If a sensor never fires, how do we distinguish high quality from inadequate detection?
