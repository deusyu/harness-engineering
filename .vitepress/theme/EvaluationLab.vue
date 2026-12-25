<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { countLines, fragments, sampleText } from './evaluation.mjs'

const stages = ['测试全过了，这算几行？', '第八项测试该怎么写？']
const step = ref(1)
const middle = ref(true)
const final = ref(true)
const includeLast = ref(true)
const showTest = ref(false)
const sample = computed(() => sampleText(middle.value, final.value))
const counts = computed(() => countLines(sample.value))
const same = computed(() => counts.value.breaks === counts.value.lines)
const expected = computed(() => includeLast.value ? counts.value.lines : counts.value.breaks)
const guide = computed(() => {
  if (step.value === 1) return 'Ralph 的计数器通过了七项测试。点一下 ↵，让两边算出不同的行数。'
  if (same.value) return showTest.value
    ? '末尾有换行符，两种验收标准给出的预期值相同。'
    : '末尾有换行符，两种算法都算上了最后一行。'
  if (showTest.value) return '这项测试检查原实现返回的行数。换个标准，看看断言里的预期值怎么变。'
  return '末行没有换行符，算不算一行？切换验收标准，看看谁能通过。'
})
// 用字符串保留 Python 的四格缩进和换行，避免模板压缩空白。
const testCode = computed(() => [
  'def test_lines():',
  '    s = ' + JSON.stringify(sample.value),
  '    assert count(s)[0] == ',
].join('\n'))

const feedback = computed(() => {
  if (step.value === 1) {
    if (!same.value) return { status: '结果不同', message: '末行有文字，却没有换行符。你希望怎么算？', tone: 'warn' }
    return { status: '结果相同', message: middle.value ? '这份样本还分不出两种算法。' : '两行合在了一起。再试试末尾的换行符。' }
  }
  const status = '预期 ' + expected.value + ' 行'
  if (same.value) return {
    status,
    message: showTest.value ? '先点「返回样本」，再去掉末尾换行。' : '两边都通过了。去掉末尾换行再试。',
  }
  return {
    status,
    message: includeLast.value ? '对照组通过。原实现漏掉了最后一行。' : '原实现通过。对照组多算了一行。',
    tone: 'pass',
  }
})

function reset() {
  middle.value = final.value = includeLast.value = true
  showTest.value = false
  step.value = 1
}
function advance() {
  if (same.value) final.value = false
  else step.value = 2
}
</script>

<template>
  <ArticleLab name="evaluation" label="行数验收" :stages="stages" :step="step" :guide="guide"
              :feedback="feedback" footnote="只计算当前样本" @reset="reset">
    <div class="sample">
      <div class="legend">
        <span class="file">{{ showTest ? 'test_wc.py' : 'sample.txt' }}</span>
        <span>{{ showTest ? '第八项测试 · 原实现' : '↵ 换行　＋ 恢复' }}</span>
      </div>
      <div v-if="showTest" class="text test appear" role="group" aria-label="第八项测试的 Python 代码">
        <span>{{ testCode }}<b :key="expected" class="appear">{{ expected }}</b></span>
      </div>
      <TransitionGroup v-else tag="div" class="text" :class="{ joined: !middle }" role="group" aria-label="切换样本中的换行符">
        <div key="start" class="line">
          {{ fragments[0] }}
          <button type="button" aria-label="中间换行符" :aria-pressed="middle" @click="middle = !middle">
            <span :key="middle" aria-hidden="true">{{ middle ? '↵' : '＋' }}</span>
          </button>
        </div>
        <div key="end" class="line">
          {{ fragments[1] }}
          <button type="button" aria-label="末尾换行符" :aria-pressed="final" @click="final = !final">
            <span :key="final" aria-hidden="true">{{ final ? '↵' : '＋' }}</span>
          </button>
        </div>
      </TransitionGroup>
      <div class="results" aria-live="polite" aria-atomic="true">
        <div v-for="(value, key) in counts" :key="key" class="count"
             :class="{ pass: step === 2 && value === expected, warn: step === 2 && value !== expected }">
          <span>{{ key === 'breaks' ? '原实现 · 数换行符' : '对照组 · 数文本行' }}</span>
          <span class="reading">
            <span class="number" :key="value">{{ value }}</span> 行
            <span v-if="step === 2" class="verdict">{{ value === expected ? '通过' : '未通过' }}</span>
          </span>
        </div>
      </div>
    </div>

    <div v-if="step === 2" class="criteria appear">
      <span>验收标准</span>
      <div class="switcher" role="group" aria-label="验收标准" :class="{ second: includeLast }">
        <button type="button" :aria-pressed="!includeLast" @click="includeLast = false">只数换行符</button>
        <button type="button" :aria-pressed="includeLast" @click="includeLast = true">末行也算</button>
      </div>
    </div>

    <template #actions="{ resume }">
      <button v-if="step === 1" type="button" :class="{ primary: !same }" @click="advance">
        {{ same ? '看一个反例' : '写第八项测试' }}<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <template v-else>
        <button type="button" @click="showTest = !showTest">{{ showTest ? '返回样本' : '查看测试' }}</button>
        <button type="button" class="primary" @click="resume">继续阅读<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a href="/practice/01-ralph-demo/README">Ralph 实验记录</a>
    </template>
  </ArticleLab>
</template>

<style scoped>
.sample {
  padding: var(--space-16) var(--space-20) 0;
  background: var(--tint);
  border-radius: var(--corner-block);
  color: var(--he-ink-2);
  font-size: var(--caption);
}
.legend, .line, .count, .criteria, .reading { display: flex; align-items: center; }
.legend { justify-content: space-between; color: var(--quiet); }
.file { font-family: var(--mono); }
.text {
  display: grid;
  grid-template-columns: max-content max-content;
  grid-template-rows: 44px 44px;
  margin: var(--space-16) 0;
  padding-left: var(--space-16);
  border-left: 2px solid var(--lab-track);
  font: var(--type-17)/1.4 var(--mono);
  color: var(--he-ink);
  white-space: nowrap;
  font-variant-ligatures: none;
}
/* 与样本等高，切换到测试代码时维持两个计数器的位置。 */
.text.test {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 88px;
  font: var(--type-14)/1.8 var(--mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.test b { display: inline-block; color: var(--he-rein-strong); }
.line + .line { grid-area: 2 / 1; }
.text.joined .line + .line { grid-area: 1 / 2; }
.line button {
  display: grid;
  place-items: center;
  width: var(--touch);
  height: var(--touch);
  color: var(--he-rein-strong);
  touch-action: manipulation;
}
.line button span {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: var(--corner-block);
  background: var(--he-rein-soft);
  font: var(--type-20)/1 var(--vp-font-family-base);
}
.line button[aria-pressed=false] span {
  background: transparent;
  border: 1px dashed var(--quiet);
  font-size: var(--type-16);
}
.results {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding-block: var(--space-16);
  border-top: 1px solid var(--he-hairline-soft);
}
.count { justify-content: space-between; gap: var(--space-4); }
.count:first-child { padding-right: var(--space-24); }
.count + .count { padding-left: var(--space-24); border-left: 1px solid var(--he-hairline); }
.reading { gap: var(--space-4); color: var(--he-ink); white-space: nowrap; }
.number {
  font: 500 var(--type-24)/1.25 var(--he-serif);
  font-variant-numeric: lining-nums tabular-nums;
}
.verdict { margin-left: var(--space-6); font-weight: 550; }
.warn .reading { color: var(--lab-warning); }
.pass .reading { color: var(--lab-good); }
.criteria { justify-content: center; padding-top: var(--space-12); gap: var(--space-12); font-size: var(--type-14); }
@media (hover: hover) {
  .line button:hover span { transform: scale(1.08); color: var(--he-ink); }
}
@media (prefers-reduced-motion: no-preference) {
  .v-move, .line button span { transition: transform .22s var(--ease-out); }
  .number, .verdict { animation: readout .18s var(--ease-out); }
  .reading { transition: color .14s; }
  @keyframes readout { from { opacity: .3; transform: translateY(3px); } }
}
@container lab (width < 590px) {
  .count { flex-direction: column; align-items: flex-start; }
  .count:first-child { padding-right: var(--space-12); }
  .count + .count { padding-left: var(--space-16); }
  .sample { padding: var(--space-12) var(--space-12) 0; }
  .text { font-size: var(--type-16); margin-block: var(--space-10) var(--space-12); padding-left: var(--space-10); }
  .results { padding-block: var(--space-12); }
  .criteria { padding-top: var(--space-6); }
}
@container lab (width < 360px) {
  .criteria { gap: var(--space-8); font-size: var(--type-13); }
  .sample { font-size: var(--type-12); padding-inline: var(--space-12); }
  .count:first-child { padding-right: var(--space-4); }
  .count + .count { padding-left: var(--space-10); }
  .number { font-size: var(--type-20); }
}
/* 小屏合行时保留两个 44px 的触控区，按常规字宽排样本。 */
@container lab (width < 345px) {
  .text { font-family: var(--vp-font-family-base); font-size: min(var(--type-16), 5.2cqi); }
}
@container lab (width < 400px) {
  .text.test { padding-left: var(--space-6); font-size: clamp(var(--type-12), 4cqi, var(--type-14)); letter-spacing: -.025em; }
}
@media (max-height: 600px) {
  .sample { padding-top: var(--space-8); }
  .text { margin-block: var(--space-4) var(--space-6); }
  .results { padding-block: var(--space-6); }
}
</style>
