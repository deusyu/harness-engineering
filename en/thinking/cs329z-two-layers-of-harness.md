---
description: "Stanford’s CS329Z lectures explain agent harnesses. Its first assignment shows where tests can enforce decisions and where people need to exercise judgment."
sourceHash: "26d9ab55204c2ebd67edf621eb98e5721541d48e8ac3431e2e362a9f88358123"
---

# Two lessons in harness engineering from CS329Z

> What prompted this note was Stanford's *Engineering AI Agents*, CS329Z, taught by Diyi Yang, Michael Ryan, and John Yang in fall 2026. The materials are public on the [course site](https://cs329z.stanford.edu/).
>
> I read the slides available as of October 29, 2026, for lectures 1–11, including the October 26 Terminal-Bench guest lecture, the HW1 instructions and [starter repository](https://github.com/cs329z/assignment1-harness) (MIT license), the lecture 5 [notebook](https://github.com/cs329z/lecture5-frameworks), the paper video assignment, and [HarnessTax](https://arena.ai/blog/coding-agents-harness-tax), required reading for lecture 5. Slides for lecture 12 onward and HW2 had yet to appear.
>
> For comparison I used #11 on Meta-Harness, #35 on attributing harness effects, #47 on evaluation methods, #49 on building a C compiler with parallel Claude instances, #62 on tool schema bias, #69 on the Harbor evaluation stack, #74 on Pi, and #75 on StarHarness. I also drew on [the definition of a harness](../concepts/06-harness-definition.md), [mechanical enforcement](../concepts/02-mechanical-enforcement.md), and the three levels in the [comparison of software and agent engineering](se-to-agent-engineering-mapping.md).
>
> October 29, 2026

---

## The argument

The word “harness” comes up a lot in CS329Z. Lecture 1 lists “Optimization and harness” among the fundamentals. Lecture 5 takes open source agent harnesses apart. The title of HW1 is *Building an Agentic Harness*. Yet the course and this repository use the term at different levels.

Using the three levels in the [comparison table](se-to-agent-engineering-mapping.md), the lectures deal with **② the agent itself**. How do you build the runtime around the model, including tool protocols, loops, context, memory, approvals, and guardrails? The guest lecture quotes the glossary in #47 directly. An agent harness is the system that lets a model act as an agent. This repository takes #1 as its starting point and concentrates on **① how people direct agents** and **③ how people shape the system**. That includes the repository as the system of record, mechanically enforced constraints, entropy management, and merge policy. So far the lectures have barely touched either level.

The HW1 starter repository, though, is a fine example of getting ① and ③ right. It constrains a particular combination, the student and the coding agent at the student's disposal. **For this project, the most valuable lesson in harness engineering comes from the engineering of the assignment itself.**

---

## 1. A map of the course

In the last column, “Cites” means the course materials cite an entry directly. “Related” marks a connection I found in this repository.

| Lecture | Topic | What matters for harnesses | In this repository |
|---|---|---|---|
| 1 | What is an agent system? | Agent engineering rests on systems, data, and evaluation. Who decides the next step distinguishes workflows from agents. Reliability breaks down into consistency, robustness, and predictable failure modes. | Cites #33 |
| 2 | LLMs for builders | Structured I/O gives components a shared contract. Four principles for context engineering are to avoid bloat (Pi has only read / write / edit / bash), append in order to preserve the KV cache, evaluate context choices, and account for the costs of retaining too much or too little during compaction. | Related to #39, #66 |
| 3 | RAG | Agentic RAG involves deciding whether to retrieve, what to look up, and whether the results suffice. Failures can occur in retrieval, reading, or the loop itself, for instance when there's no stopping rule. | — |
| 4 | Tool calling | Two approaches are to adapt the model to the tools (Toolformer, Gorilla) or describe tools so any model can use them (function calling, MCP). The lecture uses pass^k to measure consistency and catalogs tool failure modes. | Related to #62. The second approach implicitly assumes schemas are neutral across models. #62 provides a counterexample. |
| 5 | Frameworks and orchestration | Harnesses differ in trade-offs around tools, memory, context management, and execution. A good harness balances success rate, cost, latency, and user control. The lecture dissects four open source harnesses. Evaluation, monitoring, and durable execution turn agent building into agent engineering. | Cites #11. Related to #74 |
| 6 | Design patterns and scaffolds | Five workflow patterns. ReAct / Reflexion / CodeAct / ReWOO. Five ways to manage context (event logs, external memory, compaction, observation masking, and context isolation). A case study of Pi. | Related to #74, a look inside Pi's compaction |
| 7 | Memory | Four types of memory and four architectural patterns. Filesystem memory beats retrieval memory on LongMemEval-v2, though the slides note that the two sides used different models. See section 3 for the opening example. | Related to #58 |
| 8 | Multiple agents | Start with a strong single-agent baseline. Give each additional agent a purpose and measure whether the gain covers coordination costs. On CooperBench one agent doing both jobs beats two collaborating agents. Task ledgers and worktree isolation. | Cites #16, #49 |
| 9 | Optimization | Optimize context (MIPROv2, GEPA) or weights (SFT, GRPO, online distillation). When the agent acts as optimizer (Darwin Gödel Machine, Meta-Harness, autoresearch), metrics and evaluations need the tightest controls. | Cites #11. Related to #44, #57, #68 |
| 10 | Guest lecture on Terminal-Bench and Harbor | The source of truth shifts from code to evaluations. Treat tasks as software by versioning changes, running CI on benchmarks, and using “cheating agents” for task QA. Isolate the verifier from the agent's environment to prevent reward hacking. | Cites #47. Related to #59, #69 |
| 11 | What data do agents need? | Two kinds of data, trajectories and environments. Data can inadvertently teach reward hacking, encourage **overfitting to the harness**, and lead to overshooting in training. | Related to #61, #62, and the discussion of overfitting to a particular harness in [the concept note](../concepts/06-harness-definition.md) |

Lectures still to come cover data selection, evaluation fundamentals, LLM-as-judge, safety guardrails, coding agents (assigned reading includes #58 and Claude Code best practices), proactive agents, and frontier questions.

---

## 2. What the lectures teach explicitly about agent harness design

The four open source harnesses in lecture 5 illustrate four sets of trade-offs.

| Harness | Tools | History and context | Execution and stopping | Deliberate omissions |
|---|---|---|---|---|
| mini-SWE-agent | Bash only | Strictly linear. Each step only appends. | A separate `subprocess.run` per action, with no persistent shell | Every other tool |
| OpenHands | The slides don't elaborate | Writes a JSON event to disk at each step and rebuilds context from events on every call | Persistent terminal via tmux. Stops itself after the same action and result recur 4 times. | — |
| Pi | read / write / edit / bash, with a system prompt under 1,000 tokens | A tree of messages. You can return to an earlier message and start a new branch. | Runs directly with the permissions of the launching process, without approval | Subagents, plan mode, permission checks, to-do lists, background bash |
| OpenClaw | The slides don't elaborate | AGENTS.md, SOUL.md, IDENTITY.md, USER.md, and MEMORY.md supply identity through the system prompt | A single long-running Gateway process handles every chat channel. It sends a heartbeat every 30 minutes (reply NO_REPLY to stay silent) and consolidates the day's notes into MEMORY.md at 3 a.m. | — |

HW1 turns those choices into questions students must answer individually in a design memo. Where does BM25 get the ranking wrong? What text protocol do you use for tool calls? How does the loop decide when to stop if the model says “I'll look that up” but calls no tool? How long are retrieval snippets and reading windows? What does the model see of an enormous terminal response? What does compaction discard first, and what must it always keep? What goes into memory, and how much comes back at the start of a session? Which calls can skip approval in confirmation mode? What can the sandbox stop on your machine, and what gets through? What limits the harness as a whole?

For the long-output question, the assignment even lists the different answers in use. mini-SWE-agent passes through the entire output. Codex CLI truncates it, keeping the beginning and end. OpenHands, Gemini CLI, and Claude Code truncate it, write the full output to a file, and tell the model where to find it.

You could use that list as the agenda for a harness design review. It goes a step beyond the component inventory in #3 by requiring an account of each choice and the reasoning behind it.

---

## 3. What the HW1 repository demonstrates about harness engineering

Students may use tools such as Claude Code and Codex on HW1. An oral exam then checks their understanding. So the starter repository effectively constrains the student and coding agent together. Its structure maps almost one-to-one onto the six concepts from #1 and Böckeler's Guides × Sensors framework.

| What HW1 does | Corresponding idea in this repository |
|---|---|
| The instructions start by dividing harness decisions into two groups. The course sets **structural decisions** and tests enforce them. Students make **judgment calls**, each marked “Design decision,” and defend them in the memo. Complexity earns no extra credit. A policy that passes the tests and makes sense in the memo earns full marks whether it takes three lines or three hundred. | The division between [mechanical enforcement](../concepts/02-mechanical-enforcement.md) and human review. This repository pairs C1–C14 with a human decision on curation. |
| Tests call student code through a single entry point, `adapters.py`. Type signatures and docstrings are authoritative. Each file carries a label of provided / yours / read. | [The repository as the system of record](../concepts/01-repo-as-source-of-truth.md) and an index to guide the reader |
| The deterministic tests specify all required error handling. Anything outside both the tests and the memo goes ungraded. | Explicit scope for the spec, [the spec as the product](../concepts/07-spec-as-product.md) |
| `ScriptedLM` replays fixed replies. Deterministic tests make zero model calls and cost nothing, yet account for more than half the automated grade. | Computational sensors are fast and cheap enough to run every time. |
| `thresholds.py` holds the live test thresholds. Grading uses held-out data from the same distribution, so prompts tuned to the public labels alone won't survive if they miss the rubric. | Inferential sensors with protection against Goodhart's law |
| Simulated-user evaluations combine programmatic checks with a judge. The judge sees only the conversation, tool calls, and snippets of tool results. It flags concrete facts absent from those results as fabrications. A simulated user saying “goal achieved” doesn't count as evidence. | #47 judges outcomes independently of the path taken. #33 covers process compliance. |
| The LM wrapper includes a cache, cost ledger, and user-set budget limit. Exceed it and the wrapper raises `BudgetExceeded`. The instructions warn that absolute paths in prompts or tool results break the cache each time. | Prompt caching in #39. Cost as a first-class constraint. |
| Four sandbox layers cover a command allowlist, clearing environment variables, time and output limits, and an OS-level jail. Each states what it can and cannot stop. | #50 starts containment at the environment level. Document each layer's blind spots. |
| The guardrails exercise deliberately puts a planted instruction past the regex deny rules. The mechanical layer misses it, leaving the system prompt and extra checks around run_terminal to catch it. Text in tool output must never change the mode, approval policy, or deny rules. | Tests mark the limits of computational constraints explicitly. |

Two details deserve a closer look.

**Build constraints into the mechanism. Memory alone can lose them.** Lecture 7 opens with an incident from February 2026. A user told OpenClaw to suggest which messages to archive or delete and wait for permission to act. The real inbox was large enough to trigger compaction. The instruction fell out of context, and the agent began clearing the inbox. This is the user's own account, which the press couldn't independently verify.

HW1 gives two answers to this kind of failure, both backed by tests. Compaction must keep user-stated constraints available after the original message leaves the context window. In confirmation mode, **code** calls `approve()` before any tool that can make changes runs, regardless of whether the model remembers to ask. The first measure keeps a constraint in context. The second removes its dependence on context altogether. That's what this repository means by [mechanical enforcement](../concepts/02-mechanical-enforcement.md).

**Tests check the code. People check what students understand.** Lecture 1 cites a randomized controlled trial by Anthropic. Engineers who used AI while learning a new Python library scored 17% lower on the subsequent quiz, with the largest gap in debugging. The course allows AI use and tests understanding orally. The acknowledgments say the course staff designed and built HW1 with substantial help from Claude Fable 5.1. The people setting the assignment use coding agents themselves. They put structural constraints into tests and reserved judgment calls for people. That's also why the human decision in this repository concerns what to include. Machines verify what they can, leaving people to handle the one decision machines can't verify.

---

## 4. Three tensions with earlier conclusions in this repository

### 1. A harness matters, but along which dimension?

By attributing variance in leaderboard results, #35 concluded that the harness effect was roughly as large as the model effect. HarnessTax, assigned in lecture 5, offers another picture. It paired three mature harnesses (Claude Code, Codex CLI, and Pi) with seven models, sampling 30 tasks each from SWE-bench Lite and Terminal-Bench 2.0. The average effect on success rate stayed within ±2% on SWE-bench Lite and about ±5% on Terminal-Bench 2.0. Yet the cost could double. Claude Fable 5 in Claude Code cost $1.33 per task with a 97.8% success rate. In Pi it cost $0.67 with a 96.7% success rate. Claude Code's initial context averaged at least 10 times the size of Pi's.

Both findings could hold. The sample of 28 harnesses in #35 spans a wide range of quality. HarnessTax looked only at the mature end. Reading them together, I'd say **as harnesses mature, the gap in whether they can finish a task narrows. The gap in what it costs to finish persists**. When this repository says “the harness matters,” it should make separate claims about success rate and cost. The caveats in HarnessTax matter too. Each benchmark contributed only 30 tasks, and both may have appeared in training.

### 2. Portability is at least four questions

We've long listed cross-model portability as an open issue. The course materials help tease it apart.

| Question | Evidence | Tentative answer |
|---|---|---|
| When the same model changes harnesses, does it keep its capabilities? | In 9 of 12 HarnessTax comparisons, the model did best in someone else's harness. | Largely yes. |
| When the same model changes harnesses, do its **conventions** carry over, including tool schemas and call formats? | #62. Lecture 11 says SFT teaches a model to imitate both the skill and the harness without distinguishing the two. Rotate harnesses during training to counter this. Watchlist items MCP vs CLI and DCAS also point to lock-in when fine-tuning data concentrates on one scaffold. | No. The better trained the model, the more stubborn the conventions (#62). |
| When the same harness artifacts move to a different model, do the gains persist? | #75 found positive gains in all 12 rows when transferring frozen artifacts across GPT and Qwen. #35 found that the gains didn't preserve their ranking. | The direction usually holds, but the magnitudes can change rank. |
| When a prompt moves to another model unchanged, does it still clear the threshold? | HW1 notes that a prompt scoring 20/20 on one model can get just 11/20 on another. This happens in both directions. | No. |

Rows three and four appear to contradict each other. Here's a falsifiable explanation. **Artifacts that encode knowledge (skills, tools, workflows) transfer. Tuning the wording doesn't.** The former encode task structure. The latter fits the decision boundary of a particular model. Rows one and two can also coexist. If retries or strict decoding absorb the format friction in #62, it won't show up in success rates. HarnessTax didn't report format error rates. That's something we could measure.

### 3. Is the source of truth moving from specs to evaluations?

The guest lecture contrasts two worlds. In conventional software, code is the source of truth, behavior is deterministic, and we reason by deduction. With agents, evaluations are the source of truth, behavior is stochastic, and evidence is empirical. The lecturer then asks who writes the evaluations, given that software engineers write the specs. That puts pressure on [the spec as the product](../concepts/07-spec-as-product.md). Which is the product, the spec or the eval?

I'd put them on opposite sides of the control loop. The spec is a guide that provides feedforward. The eval is a sensor that provides feedback. In this repository's terms, the lecture argues that the sensor is becoming the higher authority. If the two disagree, the eval gets the final say.

The engineering discipline that follows fills a gap in this repository's evaluation thread (#47, #59, #69). **Treat tasks as software.** Use three levels of semantic versioning for changes to a task, depending on whether you need to rerun the agent, rescore the result, or reuse the old result as is. Run CI on benchmarks. Deploy a “cheating agent” to actively look for reward hacks. Attach a full record to each result, including the trajectory, logs, artifacts, and reward.

---

## 5. What the course hasn't covered yet

As of this writing, the published lectures haven't addressed several topics central to this repository. These include the repository as the system of record and AGENTS.md as a map, linters and architectural tests for coding agent output, entropy management and garbage collection, merge policy at high throughput, loop engineering (#41–#43, #55, #72), software factories (#63–#65), and organization-wide adoption (#73). That's a matter of scope. The course asks how to build an agent. This repository asks how to get one to work reliably in your codebase. The upcoming lecture on coding agents assigns #58 and Claude Code best practices. It may cover some of that ground and will be worth revisiting once it's out.

---

## Open questions

1. **Can we automate part of a judgment call?** The HW1 tests reject only clearly failing choices and leave the rest to the memo. C13 in this repository takes a half step in that direction. If we can't disprove a claim that an article has zero figures, require a record of the check. Which design memo questions could become mandatory fields that document a check? Which still need someone to read the answer?
2. **Would HW1 make a good second experiment in practice/?** It offers a ready-made Guides × Sensors environment under the MIT license, with deterministic tests, thresholds, simulated-user evaluations, and a cost ledger. That fits the rule in practice/ that humans write only the constraints and agents generate all the code. It complements the Ralph Demo. Ralph tests the loop itself, while HW1 tests the pieces inside it. The course honor code complicates things. Publishing a complete solution during the term would hand answers to current students.
3. **Can we test whether knowledge transfers while tuned wording doesn't?** A minimal experiment would take HW1's priority task and transfer a rule table with examples and a carefully worded prompt separately to another model. Which one loses less?

---

## Conclusion

CS329Z teaches people to build agents. Its treatment of harnesses is practical and thorough, especially the way it breaks a harness down into design decisions that students must defend one by one. Its definition agrees with [our concept note](../concepts/06-harness-definition.md). For this project, two other things stand out. The engineering of HW1 gives us a working pattern we can reproduce for handing structural decisions to tests and judgment calls to people. And the evidence in the course materials, from HarnessTax to harness overfitting and the failure of prompts to transfer across models, turns two loose claims, “harnesses matter” and “portability is an open problem,” into several claims we can test separately.
