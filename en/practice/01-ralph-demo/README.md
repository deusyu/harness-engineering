---
description: "Ralph built a Python word counter in four iterations. What did it catch, and what question did seven passing tests leave unanswered?"
sourceHash: "a5ed0c767995e2ca2d9a5a54d0b0ffcef053f5d0071c2079f6b2d003d55a6c68"
---

# Experiment 01 · A full loop with Ralph Orchestrator

> Concepts tested · The Hat system, backpressure gates, the iteration loop and persistent memory\
> Date · March 31, 2026\
> Time · 321 seconds | Cost · $0.31 | Iterations · 4

## Goal

Use Ralph Orchestrator, an open-source implementation of harness engineering, to tackle a coding task from scratch and watch the orchestration loop in action.

## Environment

- Ralph Orchestrator v2.8.1 (`npm install -g @ralph-orchestrator/ralph-cli`)
- Claude Code backend (claude-opus-4-6)
- Hat collection · `builtin:code-assist`

## Procedure

### 1. Install Ralph

```bash
npm install -g @ralph-orchestrator/ralph-cli
```

### 2. Initialize the project

```bash
mkdir -p /tmp/ralph-demo && cd /tmp/ralph-demo
ralph init --backend claude
```

Here are the key settings in the generated `ralph.yml` file.

```yaml
cli:
  backend: "claude"
event_loop:
  prompt_file: "PROMPT.md"
  completion_promise: "LOOP_COMPLETE"
  max_iterations: 100
```

### 3. Describe the task

The only file I wrote was `PROMPT.md`.

```markdown
# Task: Build a CLI word counter

Create a simple Python CLI tool called `wc.py` that:
1. Accepts a filename as argument
2. Counts lines, words, and characters
3. Prints the result in a formatted table

Include a test file `test_wc.py` using pytest.

When all tests pass, output LOOP_COMPLETE.
```

### 4. Start the orchestration loop

```bash
ralph run -c ralph.yml -H builtin:code-assist
```

## How the loop ran

Ralph completed four iterations on its own, wearing a different “Hat” each time.

| Iteration | Hat | What it did |
|------|------|---------|
| 1 | **Planner** | Analyzed PROMPT.md, broke down the work, created a task, wrote to the scratchpad and handed off to the Builder. |
| 2 | **Builder** | Wrote `test_wc.py` first. All seven tests failed. Implemented `wc.py` and corrected the expected character count in the test from 23 to 24. All seven tests passed. |
| 3 | **Critic** | Reran pytest independently and manually checked five CLI cases (normal input, no arguments, missing file, empty file and a file with no newline). |
| 4 | **Finalizer** | Confirmed that no tasks remained, updated the scratchpad and emitted `LOOP_COMPLETE` to end the loop. |

## Results

### wc.py (49 lines)

> The original heading and CLI output both report 49 lines. The code block below has 41 lines. The archived file reproduces this block exactly.

```python
#!/usr/bin/env python3
"""CLI word counter — counts lines, words, and characters in a file."""

import sys

def count(text: str) -> tuple[int, int, int]:
    lines = text.count("\n")
    words = len(text.split())
    chars = len(text)
    return lines, words, chars

def format_table(filename: str, lines: int, words: int, chars: int) -> str:
    col_w = max(len(str(v)) for v in (lines, words, chars, "Lines", "Words", "Chars"))
    sep = "+" + "-" * (col_w + 2) + "+" + "-" * (col_w + 2) + "+"
    row = lambda label, val: f"| {label:<{col_w}} | {val:>{col_w}} |"
    return "\n".join([
        f"File: {filename}",
        sep,
        row("Lines", lines),
        row("Words", words),
        row("Chars", chars),
        sep,
    ])

def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: wc.py <filename>", file=sys.stderr)
        return 1
    filename = sys.argv[1]
    try:
        with open(filename) as f:
            text = f.read()
    except FileNotFoundError:
        print(f"Error: file not found: {filename}", file=sys.stderr)
        return 1
    lines, words, chars = count(text)
    print(format_table(filename, lines, words, chars))
    return 0

if __name__ == "__main__":
    sys.exit(main())
```

### test_wc.py (7 tests)

| Test class | Test | What it checks |
|--------|------|------|
| TestNormalFile | counts_lines_words_chars | Correct line, word and character counts |
| TestNormalFile | output_is_formatted_table | Output format |
| TestEmptyFile | empty_file_all_zeros | Zero counts for an empty file |
| TestMissingFile | missing_file_exits_nonzero | Exit status when the file is missing |
| TestMissingFile | missing_file_prints_error | Error message |
| TestNoArgs | no_args_exits_nonzero | Exit status when no arguments are given |
| TestNoArgs | no_args_prints_usage | Usage instructions |

Can these seven tests tell two ways of counting lines apart? Remove the sample’s final newline and `wc.py` counts one line. Include the nonempty last line and you get two. Both implementations pass the [reconstructed tests](../../../practice/01-ralph-demo/test_wc.py). [Write an eighth test](../../thinking/evaluation-elephant-in-the-room.md#evaluation-lab) to see which implementation meets your acceptance criterion.

### CLI output

The output below comes from the original run. Running the same command on the archived file gives 41 lines, 152 words and 1,228 characters.

```
$ python3 wc.py wc.py
File: wc.py
+-------+-------+
| Lines |    49 |
| Words |   166 |
| Chars |  1339 |
+-------+-------+
```

## How scratchpad.md preserved memory across iterations

Ralph recorded each iteration’s decisions and results in `.ralph/agent/scratchpad.md` for later iterations to read.

```
## Iteration 1 — Planner: Initial Decomposition
Objective: Build CLI word counter (wc.py + test_wc.py).
Plan: 2 steps. Step 1 covers both implementation and tests. Step 2 is manual verification.

## Iteration 2 — Builder: Implement wc.py + test_wc.py
- Wrote test_wc.py first (TDD)
- Fixed test char count (24 not 23)
- All 7 tests pass. Emitting review.ready.

## Iteration 3 — Critic: Fresh-Eyes Review
- 7/7 pytest tests pass (re-verified independently)
- All CLI paths verified
- Verdict: PASSED

## Iteration 4 — Finalizer: Whole-Prompt Gate
- All objective requirements met
- Verdict: LOOP_COMPLETE
```

## How the run illustrates harness engineering

| What I observed | Concept |
|-------------|---------|
| PROMPT.md was the only human input. | **The repository as the system of record** · Write the task down in a file so it’s accessible outside your own head. |
| Ralph separated the Planner, Builder, Critic and Finalizer roles. | **The Hat system** · Each role has its own responsibilities and stays within them. |
| Once the Builder wrote the code, the tests had to pass before the loop could proceed. | **Backpressure gates** · Reject bad results while leaving the approach up to the agent. |
| The Critic independently reran the tests and checked the CLI by hand. | **Mechanical enforcement** · Automated checks remove the need to rely on self-assessment. |
| scratchpad.md carried context from one iteration to the next. | **Persistent memory** · State lives on disk. Git provides the memory. |
| `LOOP_COMPLETE` ended the loop. | **Completion signal** · An explicit exit condition takes the guesswork out of stopping. |
| In iteration 2, the Builder spotted and corrected the test’s expected character count on its own. | **Self-correction through iteration** · A test fails, the agent fixes the problem and the test runs again. |

## Archived files

The original run took place in a temporary directory, `/tmp/ralph-demo`. To make the repository the system of record, I archived [PROMPT.md](../../../practice/01-ralph-demo/PROMPT.md), [ralph.yml](../../../practice/01-ralph-demo/ralph.yml), [wc.py](../../../practice/01-ralph-demo/wc.py) and [test_wc.py](../../../practice/01-ralph-demo/test_wc.py) under `practice/01-ralph-demo/`. The original test file wasn’t saved, so the archived copy was reconstructed from the seven cases above. [AGENTS.md (in Chinese)](../../../practice/01-ralph-demo/AGENTS.md) documents the origin of each file and how to rerun the checks. See [Ralph Orchestrator](../../tools/harnesses/ralph-orchestrator.md) for a discussion of when to use the tool and where it falls short.

With pytest installed, run `cd practice/01-ralph-demo && python3 -m pytest test_wc.py -v` from the repository root to rerun just the reconstructed tests.
