---
description: "Ralph Orchestrator に Python の単語数カウンターを作らせた。4 回の反復で役割をどう引き継ぎ、文字数の誤りをどう直したのか。7 件のテストがすべて通っても残った疑問を追う。"
sourceHash: "a5ed0c767995e2ca2d9a5a54d0b0ffcef053f5d0071c2079f6b2d003d55a6c68"
---

# 実験 01　Ralph Orchestrator のループを最後まで回す

> 検証する概念　Hat による役割分担、バックプレッシャーをかけるゲート、反復ループ、記憶の永続化\
> 実施日　2026 年 3 月 31 日\
> 所要時間 321 秒 | 費用 0.31 ドル | 反復回数 4 回

## 目的

ハーネスエンジニアリングをオープンソースで実装した Ralph Orchestrator を使って、コーディングの課題をゼロからやり遂げる。その間、オーケストレーションのループが実際にどう動くかを観察する。

## 実行環境

- Ralph Orchestrator v2.8.1（`npm install -g @ralph-orchestrator/ralph-cli`）
- バックエンドは Claude Code（claude-opus-4-6）
- Hat のセットは `builtin:code-assist`

## 手順

### 1. Ralph をインストールする

```bash
npm install -g @ralph-orchestrator/ralph-cli
```

### 2. プロジェクトを初期化する

```bash
mkdir -p /tmp/ralph-demo && cd /tmp/ralph-demo
ralph init --backend claude
```

生成された `ralph.yml` の主な設定は次のとおり。

```yaml
cli:
  backend: "claude"
event_loop:
  prompt_file: "PROMPT.md"
  completion_promise: "LOOP_COMPLETE"
  max_iterations: 100
```

### 3. タスクの内容を書く

人間が書いたのは、この `PROMPT.md` だけだ。

```markdown
# Task: Build a CLI word counter

Create a simple Python CLI tool called `wc.py` that:
1. Accepts a filename as argument
2. Counts lines, words, and characters
3. Prints the result in a formatted table

Include a test file `test_wc.py` using pytest.

When all tests pass, output LOOP_COMPLETE.
```

### 4. オーケストレーションのループを開始する

```bash
ralph run -c ralph.yml -H builtin:code-assist
```

## ループの中で起きたこと

Ralph は計 4 回の反復を自動でこなした。毎回違う帽子（Hat）をかぶり、役割を切り替えた。

| 回 | Hat | 作業内容 |
|------|------|---------|
| 1 | **Planner** | PROMPT.md を分析し、作業を分解。タスクを登録し、作業メモ（scratchpad）に記録して Builder に引き継いだ。 |
| 2 | **Builder** | 先に `test_wc.py` を書いた。テストは 7 件とも失敗。続いて `wc.py` を実装し、テストで期待する文字数を 23 から 24 に直したところ、7 件すべてが通った。 |
| 3 | **Critic** | 独立に pytest を再実行。CLI も手動で 5 通り試した（正常な入力、引数なし、ファイルなし、空ファイル、改行のないファイル）。 |
| 4 | **Finalizer** | 未完了のタスクがないことを確認し、作業メモを更新。`LOOP_COMPLETE` を出力してループを終了した。 |

## 成果物

### wc.py（49 行）

> 実験当時の見出しと CLI の出力には、どちらも 49 行と記録されている。以下に引用したコードは 41 行で、保存したファイルもこの引用のとおりだ。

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

### test_wc.py（テスト 7 件）

| テストクラス | テスト名 | 確認項目 |
|--------|------|------|
| TestNormalFile | counts_lines_words_chars | 行数、単語数、文字数が正しいか |
| TestNormalFile | output_is_formatted_table | 出力の書式 |
| TestEmptyFile | empty_file_all_zeros | 空ファイルならすべて 0 になるか |
| TestMissingFile | missing_file_exits_nonzero | ファイルがない場合の終了コード |
| TestMissingFile | missing_file_prints_error | エラーメッセージ |
| TestNoArgs | no_args_exits_nonzero | 引数がない場合の終了コード |
| TestNoArgs | no_args_prints_usage | 使い方の表示 |

この 7 件のテストで、行の数え方が違う二つの実装を見分けられるだろうか。サンプルの末尾から改行を取り除くと、`wc.py` は 1 行と数える。文字のある最終行も含めれば 2 行になる。どちらの実装も[復元したテスト](../../../practice/01-ralph-demo/test_wc.py)をすべて通過した。[8 つ目のテストを書いて](../../thinking/evaluation-elephant-in-the-room.md#evaluation-lab)、自分の受け入れ基準ならどちらが通るか試してみよう。

### CLI の実行結果

以下は実験当時の出力だ。保存したファイルで同じコマンドを実行すると、41 行、152 語、1,228 文字になる。

```
$ python3 wc.py wc.py
File: wc.py
+-------+-------+
| Lines |    49 |
| Words |   166 |
| Chars |  1339 |
+-------+-------+
```

## scratchpad.md で反復をまたいで記憶を残す

Ralph は各回の判断と結果を `.ralph/agent/scratchpad.md` に記録し、次の回から読み返せるようにした。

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

## ハーネスエンジニアリングの基本概念との対応

| 観察した動き | 対応する概念 |
|-------------|---------|
| 人間からの入力は PROMPT.md だけだった。 | **リポジトリに公式の記録を残す**　タスクの内容を頭の中だけに置かず、必ずファイルに書く。 |
| Planner、Builder、Critic、Finalizer の役割が分かれていた。 | **Hat による役割分担**　それぞれが自分の責任範囲を守る。 |
| Builder がコードを書いた後は、テストが通るまで先に進めなかった。 | **バックプレッシャーをかけるゲート**　やり方は任せ、基準を満たさない結果を退ける。 |
| Critic が独立にテストを再実行し、CLI も手動で確認した。 | **ルールの自動適用**　検証を自動化し、自己評価に頼らずに済むようにする。 |
| scratchpad.md を通じて次の回にコンテキストを引き継いだ。 | **記憶の永続化**　状態はディスクに残し、Git を記憶として使う。 |
| `LOOP_COMPLETE` が出るとループが終了した。 | **完了シグナル**　明確な終了条件があれば、終わったかどうかを推測せずに済む。 |
| 2 回目に Builder がテストで期待する文字数の誤りに自分で気づき、修正した。 | **反復による自己修正**　テストに失敗したら自動で修正し、再び検証する。 |

## 保存したファイル

実験を実行したのは一時ディレクトリの `/tmp/ralph-demo` だった。「リポジトリに公式の記録を残す」という原則に沿って、[PROMPT.md](../../../practice/01-ralph-demo/PROMPT.md)、[ralph.yml](../../../practice/01-ralph-demo/ralph.yml)、[wc.py](../../../practice/01-ralph-demo/wc.py)、[test_wc.py](../../../practice/01-ralph-demo/test_wc.py) を `practice/01-ralph-demo/` に保存した。元のテストファイルは残っていなかったので、上の表の 7 件をもとに復元した。各ファイルの由来と再検証の手順は [AGENTS.md（中国語）](../../../practice/01-ralph-demo/AGENTS.md) にまとめた。ツールを使う理由と、うまく機能しない場面については [Ralph Orchestrator](../../tools/harnesses/ralph-orchestrator.md) を参照してほしい。

復元したテストだけを再実行するには、pytest をインストールした環境で、リポジトリのルートから `cd practice/01-ralph-demo && python3 -m pytest test_wc.py -v` を実行する。
