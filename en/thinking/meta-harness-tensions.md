---
description: "Anthropic’s Managed Agents raises five questions about returns on harness design, context selection, orchestration, trust boundaries, and operating costs."
sourceHash: "4730e28ae04b00884678c085db7b271d8d96aeb077ad79dc8a4df9fef741fac2"
---

# Five tensions in the meta-harness idea

> After reading Anthropic's “Scaling Managed Agents,” I compared it with the seven articles then in references/. These questions reflect what I knew at the time. I haven't rewritten the piece as the library has grown. See [the current library (in Chinese)](../../references/articles.md).

## Background

Managed Agents introduces another level of abstraction. Once you've asked how to design a good harness, you can ask how to turn the harness itself into replaceable infrastructure. That puts pressure on the framework I'd built up from the previous six articles.

---

## 1. Does a meta-harness undermine the case for investing in harness engineering?

**The consensus so far** is that Agent = Model + Harness, and that engineers should design the harness carefully, down to AGENTS.md, linters, and sprint contracts.

**Managed Agents implies** that harnesses are cattle. You should be able to replace them. Investment should go into the interfaces, especially standardized sessions and sandboxes, with less going into the details of any particular harness.

**Here's the tension.** You spend two weeks refining AGENTS.md and closing the verification loop. The next model release could make all of it obsolete. Anthropic #4 already offers an example. After the upgrade from Sonnet to Opus, context resets became dead weight. How do you calculate the return on investment in harness engineering?

**My take.** Both positions make sense on different timescales. Harness engineering is **tactical optimization for the current model**. A meta-harness is **strategic design across model generations**. The problem is that most teams have a budget only for tactics.

---

## 2. External session storage and the low-tech fixes for context rot

**LangChain** tackles context rot in the harness with compaction, the Ralph Loop, and progressive disclosure. These heuristics make decisions you can't undo.

**Managed Agents** avoids irreversible decisions. Store the full event stream in the session and retrieve slices on demand with `getEvents()`.

**Are we trading storage for intelligence?** If the model struggles to pick the relevant slices out of a 200k-token event stream, this design degenerates into saving everything and handing it all to the model. At that point you've effectively given up on context management.

**Where things stand**

- Anthropic #6 reports 84% compaction quality for Opus 4.6. That suggests the model can already select context reasonably well.
- But 84% falls short of 100%. A 16% loss of information could accumulate into a fatal error on a long-running task.
- LangChain's low-tech fixes may prove more robust with today's models because they're deterministic.

**An open question.** Who decides how `getEvents()` slices the stream? If the model decides, we're back to asking how well a model can manage context. If the harness decides, its heuristics limit the flexibility gained by storing sessions externally. How different is that from LangChain's approach?

---

## 3. The cognitive burden of multiple brains and multiple pairs of hands

**The article makes an optimistic case.** Claude must reason about multiple execution environments and decide where to send work. As its intelligence scales up, the authors expect this to cease being a problem.

**The evidence so far gives me pause.**

- In Anthropic #4, Sonnet 4.5 struggles with self-evaluation even inside a single container.
- HumanLayer recommends inexpensive models for subtasks and expensive ones for orchestration. Coordination consumes a substantial share of the reasoning budget.
- In Anthropic #6, context anxiety shows up even in a single environment.

**My concern.** Multiple pairs of hands mean the model has to maintain mental models of multiple execution environments at once. How does that square with context anxiety? If it gets anxious in one environment, how will it fare in several?

**A possible rejoinder** is that Opus 4.5 and 4.6 have already eliminated context anxiety. That still leaves the question of whether they can orchestrate multiple environments. The article uses time to first token (TTFT) to demonstrate the infrastructure gains. It gives no task completion rates for work spanning multiple environments.

---

## 4. Where the security boundary moves

**Managed Agents keeps tokens out of the sandbox** by isolating them behind an MCP proxy and a vault.

**My concern** is that `execute(name, input) → string` itself grants access to capabilities. If Claude can provision containers through tool calls and pass arbitrary input, the attack surface shifts. Where the risk used to be reading environment variables inside the sandbox, it now includes persuading the harness to route a malicious tool call.

The article leaves three questions unaddressed.

- How does the harness audit tool calls?
- What permission limits apply to `provision({resources})`?
- What happens to the chain of trust when one brain passes a pair of hands to another brain?

**Compare that with HumanLayer**, which explicitly raises the MCP trust boundary and advises against connecting to an MCP server you don't trust. The architecture in Managed Agents assumes all MCP proxies are trustworthy without making the case for that assumption.

---

## 5. The missing cost figures

**What we already know about cost**

- Anthropic #4 went from $9 for Solo to $200 for V1 and $125 for V2.
- YDD describes a productivity paradox. AI writes code faster while delivery stays flat.

**Managed Agents gives us** TTFT measurements and no cost figures.

**My concern.** Multiple brains and pairs of hands, persistent sessions, MCP proxies, and vaults add substantial infrastructure and inference costs. If operating the meta-harness costs more than the engineering time it saves, it makes sense only for organizations on Anthropic's scale.

For the small and midsize teams YDD discusses, a meta-harness could be overengineering. HumanLayer's advice to start simple and add pieces as needed may be more practical.

---

## Overall assessment

The value of Managed Agents lies in the direction it points out for harness engineering. **The design problem expands from the harness to the system that hosts it.**

I found this article more aspirational than the six I read before it. It shows where Anthropic hopes the world is headed. The earlier articles were more candid about the limitations of current models.

- LangChain acknowledges there's no silver bullet for context rot.
- Anthropic #4 acknowledges that self-evaluation fails.
- HumanLayer acknowledges that most problems stem from gaps in users’ skills. In those cases, the architecture isn’t at fault.
- YDD uses data to show how productivity gains can fail to translate into better delivery.

**Managed Agents sidesteps the central question. Can the models' reasoning abilities keep up with the ambitions of the architecture?**
