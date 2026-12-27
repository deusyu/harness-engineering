---
description: "How a shared glossary, five rounds of editing, and parallel agents helped translate technical articles into Chinese, and what still needed human review."
sourceHash: "fa162e97487bb75808743ff40223df1d30f9878e90a66e3e07d6866ac072b143"
---

# Translation as a harness

> April 14, 2026
>
> Related material lives in works/ and the article index at references/articles.md. At the time of writing there were 11 translations and 18 indexed articles. See those locations for the current collection.

---

## The problem

I had two weeks to produce 11 high-quality Chinese translations, including two academic papers, from more than 50,000 characters of source text. Doing it all by hand was unrealistic. Straight AI translation gave me inconsistent terminology, Chinese sentences that followed European syntax, and missing context. I couldn't accept that quality.

How could I get agents to translate reliably while keeping the terminology consistent and the writing good enough to publish?

Looking back, I realized our translation workflow was an exercise in harness engineering. We'd simply moved from code to prose.

---

## How the workflow maps to harness engineering

### The constraints file plays the role of AGENTS.md

For translation, `EXTEND.md` serves as AGENTS.md.

```yaml
target_language: zh-CN
default_mode: refined
audience: technical
style: technical
chunk_threshold: 4000
chunk_max_words: 5000
```

Six lines set the target language, quality mode, audience, style, and chunking parameters. Add a glossary of 40-plus entries, and you have the kind of AGENTS.md HumanLayer recommends keeping at 60 lines or fewer.

### The glossary acts as a custom linter

A glossary of more than 40 term mappings gives us mechanical enforcement for translation.

| Glossary rule | Equivalent lint rule |
|---|---|
| `Harness → Harness` (keep the English term) | Naming convention |
| `Feedforward → 前馈` | Standard terminology |
| `AGENTS.md → AGENTS.md` (leave unchanged) | Immutable constant |

Like a code linter, the glossary sets **invariants**. However the AI chooses to translate a passage, it has to handle these terms the same way. That's how backpressure leaves room for judgment about the rest of the translation.

<GlossaryLab />

### Five passes make a feedback flywheel

The refined mode in baoyu-translate has five stages.

```
01-analysis.md  → Analyze the source (domain, tone, terms, difficult passages)
02-prompt.md    → Assemble instructions (glossary, style, context)
03-draft.md     → Translate the first draft
04-critique.md  → Diagnose accuracy, unnatural syntax, adherence to strategy, and phrasing
05-revision.md  → Revise based on the critique
translation.md  → Final polished version
```

This is Rahul Garg's feedback flywheel in action. Observe failures (04-critique), diagnose their causes, fix them systematically (05-revision), and check the results. Each translation goes through the whole loop.

**One important detail.** The job of 04-critique ends with diagnosis. Fixes happen in 05-revision. That follows the logic of Anthropic #4's separate Evaluator. When the evaluator doubles as the fixer, it's too easy to fool yourself.

### Parallel translation requires coordinating agents

*Inside the Scaffold* ran to 19,547 characters, more than we could translate well in one pass. Here's what we did.

1. **Split the paper.** We used `scripts/main.ts --max-words 5000` to create five chunks (4,989, 4,740, 4,847, 4,444, and 1,817 characters).
2. **Share context.** Every chunk used the same `02-prompt.md`, including the glossary, tone analysis, and notes on difficult passages.
3. **Translate in parallel.** Five subagents each translated a chunk at the same time.
4. **Merge and clean up.** After merging, we removed leftover HTML (`<sup>` tags) and replaced LaTeX notation (`$\rightarrow$` → `→`).

This is a simplified version of the “multiple brains” architecture in Anthropic #7. Stateless translation agents stay consistent by reading a shared `02-prompt.md`. It's much like external session storage. Files put the context within reach of every agent, freeing it from any single session.

### Consistent terminology comes from consistent context

We kept terms consistent across five independently translated chunks by embedding the full glossary in `02-prompt.md`. That's the principle behind OpenAI's repository as the system of record. All the agents read one file, just as every developer reads the same AGENTS.md.

In practice, terminology stayed remarkably consistent across all five chunks. After the merge, most of the cleanup concerned HTML and LaTeX formatting. We had little translation repair to do.

---

## Why the process worked

### What went well

1. **The constraints were tight enough.** The glossary, mode, audience, and style limited the AI's choices to an acceptable range. In terms of Ashby's law, we defined a topology to reduce the variety of possible outputs.

2. **Feedback closed the loop.** Each draft went through critique and revision before acceptance. The critique looked specifically for Chinese phrasing that copied European syntax, inconsistent terminology, and misunderstandings of context. Those are some of the most common AI translation errors.

3. **Dividing the work let us scale.** We split a 19,000-character paper into five chunks, most between 4,000 and 5,000 characters, keeping each within a range the model handled well. This fits OpenAI's approach to throughput. Break the job up so one agent doesn't have to do everything.

4. **We saved every intermediate artifact.** Analysis, prompt, draft, critique, and revision all lived on the filesystem. When I came back three days later for a review, I could trace the reasoning behind each translation choice. That's the repository as the system of record.

### What went wrong

1. **LaTeX and HTML cleanup was manual.** After the merge we had to run batch replacements by hand with sed to clean up scraps such as `$\rightarrow$` and `<sup>`. Our translation harness lacked a **format validation sensor**. Ideally a post-processing step would spot and clean these up automatically.

2. **The critique could only go so deep.** The same LLM performed 04-critique, leaving room for the self-evaluation bias Anthropic #4 observed. I'd prefer a different model for critique, or human spot checks.

3. **Our first translation started with an empty glossary.** We built it up as we went, so early translations were less consistent than later ones. We could improve that by scanning the full collection for terms before translating the first article.

---

## What we've implemented and what I'd improve

### In place

- **EXTEND.md configuration.** Set it once and every translation inherits the settings.
- **A glossary of over 40 entries.** We add to it with each translation.
- **Refined mode.** Five passes for quality control.
- **Parallel chunks.** Split long documents, share a prompt, translate in parallel, and merge.
- **Saved intermediate work.** The `translate/` directory keeps the full record.

### Still to improve

- **Automate formatting cleanup.** Add a step to find and fix leftover LaTeX and HTML automatically.
- **Use another model for critique.** For example, have GPT review Claude's translation.
- **Scan for glossary terms in advance.** Extract terms from all the articles in the queue before starting the first one.
- **Run regression tests on translation quality.** Keep a few passages whose translations we've confirmed as correct and use them to spot changes after model upgrades.

---

## What I learned

### 1. Harness engineering extends beyond code

The translation process shows that the principles of harness engineering **generalize**. Constraints, feedback, division of labor, and persistence apply to code, text, design, and other tasks where we need agents to work reliably.

One thing stays constant. **People define what “good” means through the glossary, style, and audience. AI does the work. The harness checks it.**

### 2. The glossary gives the best return in a translation harness

The glossary gives us the same kind of return a linter does in a coding harness. Forty terminology rules eliminated most consistency problems across the first 11 translations and across five chunks translated in parallel.

### 3. The intermediate artifacts are worth more than the final output

The analysis, critique, and revision files under `translate/` are more valuable to me than the final `translation.md`. They record **the judgments we made during translation**. When a user asks for a change, I can go back to the critique to see if the AI already spotted the same issue.

### 4. Five passes beat one, with diminishing returns

Refined mode (five passes) produced noticeably better results than quick mode (one pass). The gains varied by stage.

- Analysis → translation gave us the biggest gain. Understanding context made the translation more accurate.
- Critique → revision gave us a moderate gain. We fixed awkward syntax and departures from the glossary.
- Polishing brought a small gain. The language read better, with few substantive changes.

This fits Anthropic #4's observation that as models improve, the space of interesting harness combinations shifts without shrinking. Better models might make the early passes less valuable while increasing the value of the later ones. Once the baseline is good enough, polishing becomes worthwhile.
