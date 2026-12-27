---
description: "Two line counters pass the same seven tests and return different answers. How can we tell whether an agent solved the user’s problem?"
sourceHash: "a63b09ec121959e675910526ffdd19efca1097cbc8fbd8c3d4c3d043bed1d388"
---

# The elephant in the room is evaluation

> A comparison of approaches to evaluation across 15 key articles.
>
> April 14, 2026

---

## The argument

Every article on harness engineering discusses ways to **guide** and **constrain** agents. A better AGENTS.md, stricter linters, cleverer architecture. Collectively, they sidestep a fundamental question.

**How do you know the agent did the right thing?**

The code compiles. The tests pass. Did it actually solve the user's problem?

In the full article on Martin Fowler's site, Böckeler gives the problem its most candid name. The behavioral harness is **the elephant in the room**. Naming it only gets us so far. I read all 15 articles in the library at the time of writing. Each tried a different approach to evaluation, and none gave a convincing answer.

---

## How the approaches compare

| # | Article | Approach | What it can verify | What it can't establish |
|---|---|---|---|---|
| 1 | OpenAI | Linters and structural tests | Code structure and consistent style | Functional correctness |
| 2 | Fowler / Böckeler | Guides × Sensors applied across three dimensions | Maintainability (strong), architectural fitness (moderate) | **Behavioral correctness (weak)** |
| 3 | LangChain | Awareness of context rot | Context degradation | Output quality |
| 4 | Anthropic #4 | Separate evaluator and sprint contracts | Scores for design, originality, craft, and functionality | Self-evaluation tends to overpraise |
| 5 | HumanLayer | Backpressure from tests, builds, and type checks | Testable regressions | Misunderstood requirements |
| 8 | Encoding Team Standards | Three stages of encoding (word of mouth → examples → automation) | Adherence to team conventions | Whether those conventions are sound |
| 9 | Feedback Flywheel | Observe failure → find root cause → fix → verify | Known failure modes | Unknown failure modes |
| 10 | LangChain Evaluation Checklist | Five-stage evaluation process | Measurable success criteria | Whether the criteria are complete |
| 11 | Meta-Harness | Automated search for the best harness | Performance at the harness level | Requires a reliable evaluation function to begin with |
| 13 | Inside the Scaffold | Architectural classification of 13 scaffolds | Diversity of architectural choices | Which choices work best in which situations |
| 14 | ⭐ lalitm | Human review and continuous refactoring | Design judgment and API quality | Doesn't scale |

---

## Three levels of verification, each less mature than the last

Böckeler's three dimensions give us the clearest framework I've seen so far.

### Level 1. Maintainability is the most mature

The tools are well established. Linters, type checkers, coverage tools, ArchUnit, and OpenRewrite are **computational sensors**. They're deterministic, they run on every commit, and you can trust the results.

I see little cause for concern here. OpenAI's [mechanical enforcement](../concepts/02-mechanical-enforcement.md) (concept 3) and HumanLayer's backpressure both work well at this level.

### Level 2. Architectural fitness is somewhere in the middle

Fitness functions detect architectural drift in dependency direction, module boundaries, and performance SLOs. This is where the cracks start to show.

- Inside the Scaffold found seven strategies for context compression and multiple patterns for state management across 13 scaffolds. **There's no consensus on which approach works best where.**
- The Meta-Harness paper automates the search for an optimal harness, provided you have a reliable evaluation function. **How do you evaluate that function?**

### Level 3. Behavioral correctness is the weakest link

Here's the elephant. **Backpressure catches only structural errors and regressions.** The whole system lacks a reliable answer for code that compiles, passes its tests, and does the wrong thing.

You can see this in four ways.

1. **Tests fall short of proving correctness.** The hardest lesson comes from lalitm. More than 500 tests felt reassuring, but neither people nor AI have the imagination to anticipate every edge case they'll encounter. During his vibe-coding phase, he repeatedly discovered that a component's design was fundamentally wrong and needed a complete rewrite. **Every test had passed.**

2. **Self-evaluation fails.** In Anthropic #4, agents tended to lavish praise on their own work even when the quality was mediocre. The team introduced a separate evaluator. That evaluator is also an LLM, with the same tendency.

3. **Automated checks can’t detect a misunderstanding of the requirement.** If the agent gets the requirement wrong from the start, every lint rule, test, and architectural check will pass. The checks encode the agent's idea of correctness, which can be far removed from what the user needs.

4. **An LLM judge needs calibration anchors.** LangChain's evaluation checklist acknowledges that an LLM judge needs human labels as reference points and regular recalibration. How much work people put in therefore limits the quality of the evaluation system. **Reducing that very effort is one of the aims of harness engineering.**

### All seven tests passed. Does the last line count?

In the [Ralph experiment (in Chinese)](../../practice/01-ralph-demo/README.md), I asked an agent to count lines, words, and characters in a file. The [original implementation](../../practice/01-ralph-demo/wc.py) counted newline characters (`\n`) to get the line count. What happens if we also count a final line that contains text but has no trailing newline?

| File contents (`\n` represents a newline) | Count only newlines | Count a nonempty final line too |
|---|---:|---:|
| `hello world\nsecond line\n` | 2 lines | 2 lines |
| `hello world\nsecond line` | 1 line | 2 lines |

Both implementations passed the [seven tests reconstructed from the experiment notes](../../practice/01-ralph-demo/test_wc.py). The Critic who reviewed the work even tried a file without a trailing newline by hand. Yet the next person changing this code still couldn't tell from those seven tests which behavior to preserve. **The eighth test needs to specify how many lines the second sample should return.**

<EvaluationLab />

## Where the existing solutions fall short

### Anthropic's separate evaluator comes closest

The sprint contract is the most sophisticated design I've seen so far. The Generator and Evaluator negotiate what “done” looks like. Then the Evaluator uses Playwright MCP to operate the running application and check the result.

**Its limits are clear.**

- It works only where you can **verify by interacting** with the system, as with a frontend UI or an API endpoint.
- How much can the Evaluator detect about internal logic, data processing pipelines, or algorithmic correctness?
- It's expensive. The V1 harness cost $200 over six hours, with the Evaluator accounting for a significant share.
- Anthropic acknowledges that the Evaluator's value depends on where the task falls relative to the model's capabilities. It's wasteful inside the boundary and helps only beyond it.

### Böckeler's suggestion of mutation testing

Böckeler suggests mutation testing to gauge the quality of the tests themselves. If you change the code at random and the tests still pass, they're too weak.

I like the direction, though she calls it an expensive option. Mutation testing tells us **whether the tests really exercise the logic they cover**. We still don't know if that's the logic the user needs.

### The Feedback Flywheel looks most practical

Rahul Garg's feedback flywheel may be the most practical answer so far. Set up a continuous learning loop. Observe failure → diagnose the root cause → fix it systematically → measure the improvement → repeat.

It acknowledges that **perfect evaluation up front may be out of reach, while repeated corrections after the fact can gradually converge**.

The flywheel does require **observable failure**. When a mistake looks like a success, as in lalitm's deferred design decisions or Anthropic's overly generous self-evaluations, the failure may take a long time to surface.

---

## Why this is so hard

Consider the control theory perspective, borrowing Böckeler's use of Ashby's law.

> A regulator needs at least as much variety as the system it regulates.

An LLM can generate almost anything. Its outputs have enormous variety. To verify them reliably, the verifier would have to be at least as capable as the generator.

**That's the circular argument.** You need a system as smart as the LLM to check what the LLM produces. If you have such a system, why don't you use it to generate the answer directly?

Anthropic's separate Evaluator uses one LLM to assess another. That can help in borderline cases, since two LLMs are less likely to make the same mistake than one is to make it. The fundamental problem remains.

---

## Where does that leave harness engineering?

If there's no general solution to behavioral verification, the reliability of harness engineering depends on the kind of software work involved.

| Conditions | Reliability of harness engineering | Examples |
|---|---|---|
| Clear requirements, testable | **High** | API implementation, data pipelines, CRUD |
| Clear requirements, untestable | **Moderate** | UI design, user experience |
| Ambiguous requirements, testable | **Moderate** | Exploratory prototypes |
| Ambiguous requirements, untestable | **Low** | Architecture, product decisions, security audits |

lalitm's experience fits this classification precisely. AI excelled at well-constrained tasks such as writing tests, refactoring, and implementing APIs. It failed where judgment mattered, including architectural decisions, API design, and performance optimization.

---

## Open questions

1. **Who evaluates the evaluation?** Meta-Harness relies on an evaluation function to automate the search. Who assesses the quality of that function? That's an infinite regress.

2. **Can human spot checks scale?** If human review is ultimately the answer, human attention puts a hard ceiling on the [throughput-first approach](../concepts/05-throughput-changes-merge.md) (concept 5). The Critic Hat in the Ralph experiment is a compromise, but it's still an LLM.

3. **Adversarial evaluation.** Could an LLM specifically designed to find faults, a red team, evaluate another LLM's output? That comes close to Anthropic's GAN-inspired architecture. I've yet to see anyone propose a systematic framework for adversarial evaluation.

4. **The limits of formal verification.** Formal verification can give deterministic guarantees in some domains, including cryptography, protocols, and mathematical proofs. Most software engineering situations don't lend themselves to formal methods.

5. **What counts as good enough?** It may be more useful to ask how much evaluation each kind of task needs than to seek perfect evaluation. But setting that standard takes judgment. We're back to people again.

---

## My take

I doubt a single technical breakthrough will solve evaluation. I expect incremental progress along three paths.

1. **Deeper tooling.** From linting to mutation testing, property-based testing, and formal verification of selected pieces, we can keep widening the coverage of computational sensors.
2. **Adversarial architectures.** From one agent to a separate evaluator, red and blue teams, and cross-checks across models, redundancy can reduce systematic bias.
3. **Targeted human intervention.** From reviewing everything to spot checks, review at critical points, and targeted review driven by anomaly detection, we can draw on people where they're needed most.

Böckeler is right. A good harness should leave room for human input and direct it where it matters most.

**Evaluation is where it matters most.**
