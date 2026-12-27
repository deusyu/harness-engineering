---
description: "A CLI word counter took Ralph Orchestrator four iterations, 321 seconds and $0.31. The run shows where test gates help and what a separate reviewer can still miss."
sourceHash: "1e5fd5a6be5a8095fb89f9be70fe3020478db30ea958890c2ed2ae5aab04c649"
---

# Ralph Orchestrator

> The first tool I’ve profiled here based on a hands-on trial. See the [Ralph demo report](../../practice/01-ralph-demo/README.md) for the run with v2.8.1 on March 31, 2026.

## What it does

The original [snarktank/ralph](https://github.com/snarktank/ralph) Bash script keeps an agent in a loop until the job is done. Ralph Orchestrator builds on that idea in Rust, adding roles called Hats, event-driven coordination, backpressure gates, a persistent scratchpad and interchangeable backends (Claude, Kiro, Gemini and Codex).

## Which dimensions of complexity does it reduce?

Here’s how I’d assess this run against the [six dimensions of project complexity](../../thinking/software-project-complexity-in-the-ai-era.md).

| Dimension | Does it help? | Evidence from the run |
|---|---|---|
| Cost of verification (the biggest gain) | ✅ Substantially | The backpressure gate required all tests to pass before the Builder could hand off. The Critic independently reran pytest and manually checked five CLI scenarios, so verification didn’t rely on the Builder’s self-assessment. |
| Convergence of exploration | ✅ | Each iteration stayed within the responsibilities of a single Hat (Planner, Builder, Critic or Finalizer), keeping exploration on track. |
| Hidden knowledge | ✅ A little | The agent wrote decisions to scratchpad.md so they were explicit and available across iterations. “Disk is state. Git is memory.” |
| Pressure on context | ◐ Indirectly | Under the Fresh Context principle, each iteration starts with a clear context and reads what it needs again. That avoids the degradation of a long session, though it shifts the cost of context elsewhere. |
| Ease of prompting / State entanglement | ✗ Neither | Ralph can’t make the task easier to describe or loosen the coupling in the code. |
| **Capsuleability (the denominator)** | ✅ | The loop itself becomes a self-contained unit. The human oversees it from outside and supplies just one file, PROMPT.md. |

## What I saw in practice

- **Where it worked.** A small, testable task with clear requirements. The CLI word counter took 4 iterations, 321 seconds and $0.31. The run included test-driven development, self-correction (the Builder corrected the character count it had expected in a test), independent review and an explicit completion signal (`LOOP_COMPLETE`).
- **What it depends on.** The entire gating system assumes that tests can express what counts as correct. As I argued in [The elephant in the room is evaluation](../../thinking/evaluation-elephant-in-the-room.md), the Critic Hat is a compromise. **It’s still an LLM.** If the agent misunderstood the requirement in the first place, even a fully passing test suite won’t save it.
- **Failure modes and unknowns**
  1. On tasks with ambiguous requirements or no easy way to formalize correctness, such as design and product decisions, the backpressure gate has no reliable way to recognize a bad result.
  2. `completion_promise` relies on string matching. The model can end the loop early by emitting `LOOP_COMPLETE` too soon. The Finalizer’s Whole-Prompt Gate reduces that risk without eliminating it.
  3. I haven’t tested how cost scales with task size. I have no data beyond this toy task.

## How to run it again

- Use the archived configuration (`ralph.yml` and `PROMPT.md`) from the [Ralph demo report](../../practice/01-ralph-demo/README.md) to repeat the run.
- Use Claude Code as the backend, as I did here. Spell out the completion signal and test requirements in PROMPT.md so you control the conditions that apply backpressure.

## Alternatives

| Project | How it differs from Ralph Orchestrator |
|---|---|
| [snarktank/ralph](https://github.com/snarktank/ralph) (the original) | A Bash script that implements the six principles in their simplest form, without Hats or event-driven coordination. A good starting point for understanding the original idea. |
| [bmad-ralph](https://github.com/qianxiaofeng/bmad-ralph) | Combines the BMAD method, parallel Claude Code worktrees, three layers of self-repair and a SQLite state machine for heavier workloads with multiple tasks running in parallel. |

For the full mapping between Ralph’s six principles and the concepts of harness engineering, see the “Ralph 系列” section of the repository’s [README.md (in Chinese)](../../../README.md).
