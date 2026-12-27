---
description: "Ralph Orchestrator가 네 번의 반복을 거쳐 Python으로 단어 수를 세는 도구를 만들었다. 역할을 넘겨 가며 문자 수 오류를 고친 과정과 테스트 7개를 모두 통과해도 남은 의문을 살펴본다."
sourceHash: "a5ed0c767995e2ca2d9a5a54d0b0ffcef053f5d0071c2079f6b2d003d55a6c68"
---

# 실험 01 · Ralph Orchestrator로 오케스트레이션 루프를 끝까지 돌려 보기

> 검증할 개념 · 모자(Hat)를 활용한 역할 분담, 배압 게이트, 반복 루프, 영속 메모리\
> 실험 날짜 · 2026년 3월 31일\
> 소요 시간 321초 | 비용 0.31달러 | 반복 횟수 4회

## 목표

하네스 엔지니어링을 오픈 소스로 구현한 Ralph Orchestrator로 코딩 과제 하나를 처음부터 끝까지 수행하며 오케스트레이션 루프가 실제로 어떻게 돌아가는지 관찰한다.

## 실험 환경

- Ralph Orchestrator v2.8.1(`npm install -g @ralph-orchestrator/ralph-cli`)
- 백엔드는 Claude Code(claude-opus-4-6)
- 역할 모음(Hat collection)은 `builtin:code-assist`

## 실험 절차

### 1. Ralph 설치하기

```bash
npm install -g @ralph-orchestrator/ralph-cli
```

### 2. 프로젝트 초기화하기

```bash
mkdir -p /tmp/ralph-demo && cd /tmp/ralph-demo
ralph init --backend claude
```

이렇게 생성된 `ralph.yml` 파일의 핵심 설정은 다음과 같다.

```yaml
cli:
  backend: "claude"
event_loop:
  prompt_file: "PROMPT.md"
  completion_promise: "LOOP_COMPLETE"
  max_iterations: 100
```

### 3. 과제 설명 작성하기

사람이 직접 작성한 것은 이 `PROMPT.md` 파일 하나뿐이다.

```markdown
# Task: Build a CLI word counter

Create a simple Python CLI tool called `wc.py` that:
1. Accepts a filename as argument
2. Counts lines, words, and characters
3. Prints the result in a formatted table

Include a test file `test_wc.py` using pytest.

When all tests pass, output LOOP_COMPLETE.
```

### 4. 오케스트레이션 루프 시작하기

```bash
ralph run -c ralph.yml -H builtin:code-assist
```

## 루프가 진행된 과정

Ralph는 네 번의 반복을 스스로 수행했다. 매번 다른 ‘모자’를 쓰고 역할을 바꿨다.

| 회차 | 모자(Hat) | 한 일 |
|------|------|---------|
| 1 | **Planner** | PROMPT.md를 분석하고 작업을 나눴다. 태스크를 등록하고 작업 메모(scratchpad)에 기록한 뒤 Builder에게 넘겼다. |
| 2 | **Builder** | `test_wc.py`부터 작성했다. 테스트 7개가 모두 실패했다. 이어서 `wc.py`를 구현하고 테스트에서 기대하는 문자 수를 23에서 24로 고치자 7개 모두 통과했다. |
| 3 | **Critic** | 독립적으로 pytest를 다시 실행하고 CLI도 다섯 가지 경우를 직접 확인했다(정상 입력, 인수 없음, 파일 없음, 빈 파일, 줄바꿈이 없는 파일). |
| 4 | **Finalizer** | 남은 작업이 없는지 확인한 뒤 작업 메모를 갱신했다. `LOOP_COMPLETE`를 출력하자 루프가 종료됐다. |

## 결과물

### wc.py(49줄)

> 실험 당시의 제목과 CLI 출력에는 모두 49줄로 기록돼 있다. 아래에 인용한 코드는 41줄이며, 저장소에는 이 코드를 그대로 보관했다.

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

### test_wc.py(테스트 7개)

| 테스트 클래스 | 테스트 이름 | 확인 항목 |
|--------|------|------|
| TestNormalFile | counts_lines_words_chars | 줄 수, 단어 수, 문자 수가 정확한지 |
| TestNormalFile | output_is_formatted_table | 출력 형식 |
| TestEmptyFile | empty_file_all_zeros | 빈 파일에서 모든 값이 0인지 |
| TestMissingFile | missing_file_exits_nonzero | 파일이 없을 때의 종료 코드 |
| TestMissingFile | missing_file_prints_error | 오류 메시지 |
| TestNoArgs | no_args_exits_nonzero | 인수가 없을 때의 종료 코드 |
| TestNoArgs | no_args_prints_usage | 사용법 안내 |

이 일곱 가지 테스트로 줄 수를 세는 두 방식을 구별할 수 있을까? 예시의 맨 끝에서 줄바꿈 문자를 지우면 `wc.py`는 한 줄로 센다. 글자가 있는 마지막 줄까지 포함하면 두 줄이다. 두 구현 모두 [복원한 테스트](../../../practice/01-ralph-demo/test_wc.py)를 통과했다. [여덟 번째 테스트를 직접 작성해](../../thinking/evaluation-elephant-in-the-room.md#evaluation-lab) 내가 정한 인수 기준으로는 어느 쪽이 통과하는지 확인해 보자.

### CLI 실행 결과

아래는 실험 당시의 출력이다. 저장소에 보관한 파일로 같은 명령을 실행하면 41줄, 152단어, 1,228자가 나온다.

```
$ python3 wc.py wc.py
File: wc.py
+-------+-------+
| Lines |    49 |
| Words |   166 |
| Chars |  1339 |
+-------+-------+
```

## scratchpad.md로 다음 회차까지 기억을 유지하기

Ralph는 다음 회차에서 읽을 수 있도록 매번 내린 결정과 그 결과를 `.ralph/agent/scratchpad.md`에 기록했다.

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

## 실험에서 관찰한 행동과 하네스 엔지니어링의 핵심 개념

| 관찰한 행동 | 해당 개념 |
|-------------|---------|
| 사람이 입력한 것은 PROMPT.md뿐이었다. | **저장소를 공식 기록으로 삼기** · 과제 설명은 머릿속에만 두지 않고 반드시 파일에 적어 둔다. |
| Planner, Builder, Critic, Finalizer의 역할이 나뉘어 있었다. | **모자를 활용한 역할 분담** · 각자 맡은 책임이 있고 그 범위를 벗어나지 않는다. |
| Builder가 코드를 작성한 뒤에는 테스트를 통과해야 다음 단계로 넘어갈 수 있었다. | **배압 게이트** · 방법은 에이전트에게 맡기되 기준에 맞지 않는 결과는 거부한다. |
| Critic이 독립적으로 테스트를 다시 실행하고 CLI도 직접 확인했다. | **규칙 준수를 자동으로 강제하기** · 검증을 자동화해 자기 평가에 의존하지 않는다. |
| scratchpad.md를 통해 다음 회차에 컨텍스트를 전달했다. | **영속 메모리** · 디스크에 상태를 담고 Git을 기억 장치로 쓴다. |
| `LOOP_COMPLETE`가 나오면 루프가 멈췄다. | **완료 신호** · 종료 조건이 명확하면 언제 멈출지 추측할 필요가 없다. |
| 2회차에 Builder가 테스트의 예상 문자 수가 잘못된 것을 스스로 찾아 고쳤다. | **반복을 통한 자기 수정** · 테스트가 실패하면 자동으로 고친 뒤 다시 검증한다. |

## 보관한 파일

처음 실험을 실행한 곳은 임시 디렉터리인 `/tmp/ralph-demo`였다. ‘저장소를 공식 기록으로 삼기’라는 원칙에 따라 [PROMPT.md](../../../practice/01-ralph-demo/PROMPT.md), [ralph.yml](../../../practice/01-ralph-demo/ralph.yml), [wc.py](../../../practice/01-ralph-demo/wc.py), [test_wc.py](../../../practice/01-ralph-demo/test_wc.py)를 `practice/01-ralph-demo/`에 보관했다. 원래 테스트 파일은 남아 있지 않아 위 표에 기록된 7개 항목을 바탕으로 복원했다. 파일별 출처와 재검증 방법은 [AGENTS.md(중국어)](../../../practice/01-ralph-demo/AGENTS.md)에 정리했다. 도구를 쓰는 이유와 효과를 보기 어려운 상황은 [Ralph Orchestrator](../../tools/harnesses/ralph-orchestrator.md)에서 살펴볼 수 있다.

복원한 테스트만 다시 실행하려면 pytest가 설치된 환경에서 저장소 루트로 이동해 `cd practice/01-ralph-demo && python3 -m pytest test_wc.py -v`를 실행한다.
