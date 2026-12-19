// 复原测试 test_counts_lines_words_chars 的英文样本。只切换两个 LF，保留四个词。
export const fragments = ['hello world', 'second line']

export function sampleText(middle, final) {
  return fragments.join(middle ? '\n' : ' ') + (final ? '\n' : '')
}

export function countLines(text) {
  // 原实现与 practice/01-ralph-demo/wc.py 的 text.count("\n") 一致。
  // 对照实现只多计一个非空、未以 LF 结束的末行。
  const breaks = text.split('\n').length - 1
  const lines = breaks + Number(text !== '' && !text.endsWith('\n'))
  return { breaks, lines }
}
