---
description: "What Bun’s Rust port reveals about changing the process that generates code, the value of language-independent tests, and the cost of verification."
sourceHash: "8e04d249341d6bda788884ae0ca4bbfb90f3a7890edfb890a7b8805fc8342f75"
---

# What the Bun rewrite taught me about fixing the process

> Prompted by Jarred Sumner's “Rewriting Bun in Rust” ([entry #56 in the Chinese library](../../references/articles.md), [Chinese translation](../../works/bun-in-rust-translation.md)).
>
> I compared it with #36 on dynamic workflows, #48 on scaling at Cursor, #49 on parallel Claude instances building a C compiler, and #55 on accountability for the outer loop.
>
> July 22, 2026

---

## The argument

The Bun rewrite gives us a succinct formulation of the reversal of roles in harness engineering. Here's how Sumner put it, translated from the Chinese excerpt.

> A language-independent test suite with over a million assertions, adversarial code review, **and, when something actually goes wrong, fixing the process that produced the code instead of editing the code by hand.**

The idea of repairing the process that produced a faulty artifact appears in several earlier articles. In #26 the approver becomes a trainer. In #55 the engineer changes the harness to fix the artifact. Both were proposals for how we should work. The Bun case is the first **end-to-end demonstration under an industrial workload** I've seen. A mechanical port of 535,496 lines of Zig to Rust took 11 days, 6,778 commits, about 50 dynamic workflows, and a peak of 64 concurrent Claude instances. The result then went into the production runtime of Claude Code itself. The human engineer spent that time writing `PORTING.md`, `LIFETIMES.tsv`, workflow instructions, and veto rules for adversarial reviewers. He didn't write the implementation line by line.

**The engineer delivers the generation process itself. The code is what comes out of one run.**

---

## Three comparisons

### #36. What dynamic workflows can carry in practice

The launch post for dynamic workflows (#36) demonstrated a capability. The model could write its own orchestration harness on the fly. Bun demonstrated **the load that mechanism can carry**. It ran for 11 days straight, drove the production of roughly 780,000 lines of Rust, cost about $165,000 at API prices, and ultimately landed in a runtime with 22 million downloads a month.

Sumner remarked that otherwise he'd have had to write a harness himself to get it done. Read that the other way around. Dynamic workflows have brought the fixed cost of a one-off orchestration harness within the reach of an individual. That's the harness-as-a-service (HaaS) model predicted in #31, now at work on a real project.

### #49. Where the oracle comes from determines how well the method travels

The C compiler in #49 was feasible because it had a nearly perfect verifier. GCC provided an external oracle to check the results against. Bun follows the same pattern, but **the oracle came from the project's own TypeScript test suite, built up over five years**. The tests were independent of the implementation language, so they could judge the new Rust implementation unchanged. Across three platforms that came to about 3.65 million `expect()` assertions.

This adds a dimension to harnessability (#2) that I haven't seen on anyone's list. **A test suite that's independent of the implementation language is a strategic asset in its own right.** It turns the all-or-nothing gamble of a rewrite into a mechanical task you can verify incrementally. Choosing a language becomes a reversible decision, a way out of what Sumner called a one-shot deal. It also explains why the method first flourished in ports and migrations. Cursor's Solid-to-React migration in #48 is another example. When the job is to preserve behavior, you already have a rich oracle.

### #55. What accountability for the outer loop involves

In #55, agents run the inner loop and engineers remain accountable for the outer loop. Osmani described that outer work in abstract terms. Bun gives us a checklist.

| Principle in #55 | What Sumner actually did |
|---|---|
| Design the loop and put verification inside it | Built a phased pipeline (porting guide → lifetime analysis → trial on 3 files → rollout to 1,448 files) |
| Monitor and adjust backpressure | Read workflow output himself. When he saw Claude stubbing out functions and writing long comments in its own defense, he **changed the adversarial reviewers' veto rules** and left the edits to the agents. |
| Keep verification independent of the party under review | Personally checked before merging that the tests were actually running and none were being skipped. |
| Handle environment failures | The outer loop had to catch an IOPS configuration error, crashes when the disk filled up, and concurrent `git stash` operations interfering with each other. |

One process fix deserves a note of its own. If it takes a whole paragraph of comments to argue that a workaround is fine, the code is wrong. Go fix it. This **put a human reviewer's intuition into the constraint system while it was running**. A single prompt edit, and within hours the symptom vanished. The turnaround time for constraints shrank from a release cycle to the time it takes to change one line during a run.

---

## Two things new to this archive

### 1. The regression list is a taxonomy of semantic traps

Almost all 19 known regressions came from **the same syntax with different semantics**. Zig's `assert` is a function that always evaluates its arguments. Rust's `debug_assert!` is a macro that disappears in release builds. Zig's `ReleaseFast` removes bounds checks, while Rust release builds keep them. A `comptime` format string becomes runtime formatting.

These are precisely the errors **process rules can eliminate systematically and people can't catch at scale in line-by-line review**. Each time you identify a class of errors, add a rule to the porting guide or reviewer prompt. The next few hundred files benefit automatically. It's a minimal working example of the feedback flywheel in #9 within a single project.

### 2. The hidden denominator in the cost figures

Compare $165,000 in API costs with a year of work by three engineers who know the project inside out, and the cost advantage looks roughly tenfold. The hidden denominator is **the existing suite of over a million assertions**. Five years of human engineering had already gone into it. Without it, even intensive adversarial review offers only a probabilistic defense. That's the lesson of #47. Your evaluation determines how much autonomy you can grant.

This lines up with the verification-cost dimension in [Software project complexity in the AI era](software-project-complexity-in-the-ai-era.md). **The completeness of the verification infrastructure determines how the costs of the same method vary across projects. The difference can span orders of magnitude.**

---

## Open questions

1. **Where does the method stop working?** Mechanical ports offer about as complete an oracle as you can get. Behavior stays fixed and assertions carry over. Greenfield development comes with no ready-made oracle. In #49 Claude wrote tests before implementing the code, but those tests carry far less authority than Bun's five years of accumulated cases. How far can we get by fixing the process when the task changes behavior?
2. **What are the economics of adversarial review?** One implementer, two adversarial reviewers, and one fixer means at least four agent passes over every line. Was that ratio a guess or an optimum? I haven't seen public data on the marginal return from adding a third reviewer.
3. **Is a rework leaderboard a new sensor?** The interactive graphic in the original article ranks files by how many times they needed rework. Which files keep coming back? That's exactly the signal the inferential sensors in #19 are after, and here it falls out of process telemetry for free. Observing the process itself, from rework rates and reviewer veto rates to repair rounds, may give us a ready-made source of signals for the next generation of harnesses.

---

## Conclusion

Put Bun alongside #48 (planner/worker/judge) and #49 (no orchestrator, with an oracle). Three large-scale demonstrations from the first half of 2026 converge on one point. **Verifier quality sets the ceiling on autonomy. People have the greatest leverage when they can edit the process.** Bun's distinctive contribution was to take the idea from a compiler or browser in the lab to production infrastructure with 22 million monthly downloads and real operational responsibilities. The full cost ledger and regression list finally give others a concrete way to ask what's missing in their own project. Is it a better model, or a language-independent test suite?
