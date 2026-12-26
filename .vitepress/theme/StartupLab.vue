<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'

const stages = ['启动慢了 140 毫秒，先改哪里？', '两次都慢在同一处吗？']
const names = ['读取配置', '载入索引', '建立连接']
const samples = [
  { label: '样本甲', times: [180, 560, 200] },
  { label: '样本乙', times: [430, 140, 370] },
]
const target = 800
// 两份样本共用 0 至 1000 ms 的时间轴，切换时目标线不动。
const percent = ms => ms * 100 / 1000 + '%'
const sample = ref(0)
const choice = ref(-1)
const step = ref(1)
const guide = computed(() => step.value === 1
  ? `智能体只看得到总耗时。要在 ${target} 毫秒内启动，你会先把哪个阶段的耗时减半？`
  : '三个阶段依次进行。点一行将耗时减半，换个样本看看效果。')

// 先选再揭晓。每次都从原始耗时计算，切换样本时保留同一个假设。
const trace = computed(() => {
  let total = 0
  const rows = samples[sample.value].times.map((original, i) => {
    const start = total
    const time = step.value === 2 && i === choice.value ? original / 2 : original
    total += time
    return { name: names[i], start, original, time }
  })
  const baseline = rows.reduce((sum, row) => sum + row.original, 0)
  return { rows, total, baseline, saved: baseline - total, delta: total - target }
})
const feedback = computed(() => {
  const { delta, saved } = trace.value
  const status = delta > 0 ? `超出 ${delta} ms` : delta === 0 ? '正好达标' : `余量 ${-delta} ms`
  const tone = delta > 0 ? 'warn' : 'pass'
  if (step.value === 1) return {
    status, tone,
    message: choice.value < 0 ? '先选一个阶段，再看每一步花了多久。' : `已选「${names[choice.value]}」。展开时间线，验证你的猜测。`,
  }
  if (choice.value < 0) return { status, tone, message: '现在显示原始耗时。选一段试试。' }
  const result = `${names[choice.value]}省了 ${saved} ms。`
  if (delta > 0) return { status, tone, message: result + '换个更耗时的阶段试试。' }
  return { status, tone, message: result + (sample.value === 0
    ? '试试样本乙，还能达标吗？'
    : '有了分段耗时，智能体才知道该先查哪里。') }
})
function reset() {
  sample.value = 0
  choice.value = -1
  step.value = 1
}
</script>

<template>
  <ArticleLab name="startup" label="启动诊断" :stages="stages" :step="step" :guide="guide"
              :feedback="feedback" footnote="模拟耗时 · 串行启动" @reset="reset">
    <div class="board" :style="{ '--target': percent(target) }">
      <div class="header">
        <span v-if="step === 1">样本甲 · 仅有总耗时</span>
        <div v-else class="switcher appear" :class="{ second: sample === 1 }" role="group" aria-label="选择启动样本">
          <button v-for="(run, i) in samples" :key="run.label" type="button"
                  :aria-pressed="sample === i" @click="sample = i">{{ run.label }}</button>
        </div>
        <span class="goal">目标 ≤ {{ target }} ms</span>
      </div>
      <div class="row axis" aria-hidden="true">
        <span>阶段</span>
        <span class="scale"><span>0</span><span class="half">{{ target / 2 }}</span><span class="limit">{{ target }}</span></span>
        <span>耗时 / ms</span>
      </div>
      <div role="group" aria-label="选择一个耗时减半的阶段">
        <button v-for="(row, i) in trace.rows" :key="row.name" type="button" class="row task"
                :aria-pressed="choice === i" :aria-label="row.name"
                :aria-description="step === 1 ? '分段耗时未知' : row.time === row.original
                  ? `${row.time} 毫秒` : `从 ${row.original} 毫秒减至 ${row.time} 毫秒`"
                @click="choice = choice === i ? -1 : i">
          <span class="name">{{ row.name }}</span>
          <span class="track" aria-hidden="true">
            <span v-if="step === 2" class="bar" :style="{ left: percent(row.start), width: percent(row.time) }" />
            <span v-else class="unknown">···</span>
          </span>
          <span class="time">
            <span v-if="step === 1">?</span>
            <template v-else>
              <span v-if="choice === i" class="old">{{ row.original }} → </span>{{ row.time }}
            </template>
          </span>
        </button>
      </div>
      <div class="row total" :class="{ pass: trace.delta <= 0 }" aria-live="polite" aria-atomic="true">
        <span>总耗时<span class="visually-hidden">（毫秒）</span></span>
        <span class="track" aria-hidden="true">
          <span class="bar" :style="{ width: percent(trace.total) }" />
        </span>
        <span class="time"><span v-if="trace.saved" class="old">{{ trace.baseline }} → </span>{{ trace.total }}</span>
      </div>
    </div>
    <template #actions="{ resume }">
      <button v-if="step === 1" type="button" class="primary" :disabled="choice < 0" @click="step = 2">
        展开时间线<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <template v-else>
        <button type="button" :aria-disabled="choice < 0" @click="choice = -1">撤销优化</button>
        <button type="button" class="primary" @click="resume">继续阅读<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a href="/thinking/subagent-is-child-runtime#delegation-lab">委派与回传</a>
    </template>
  </ArticleLab>
</template>

<style scoped>
.board {
  --row: var(--space-48);
  --inset: var(--space-8);
  padding: var(--space-10) var(--space-12) var(--space-6);
  background: var(--tint);
  border-radius: var(--corner-block);
  color: var(--he-ink-2);
  font-size: var(--type-14);
  font-variant-numeric: tabular-nums;
}
.header, .name { display: flex; align-items: center; }
.header {
  min-height: var(--touch);
  padding-inline: var(--inset);
  margin-bottom: var(--space-4);
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
  font-size: var(--caption);
  color: var(--quiet);
}
.header .switcher::before { background: var(--he-rein-soft); }
.goal, .limit { color: var(--he-rein-strong); font-weight: 550; }
.row {
  display: grid;
  grid-template-columns: 5.5em minmax(0, 1fr) 5.5em;
  align-items: center;
  gap: var(--space-12);
  padding-inline: var(--inset);
  text-align: left;
  white-space: nowrap;
  width: 100%;
  height: var(--row);
}
.row > :last-child { text-align: right; }
.axis { height: 30px; border-bottom: 1px solid var(--he-hairline); color: var(--quiet); }
.axis > span { font-size: var(--type-12); }
.scale, .track { position: relative; }
.half, .limit { position: absolute; top: 0; transform: translateX(-50%); }
.half { left: calc(var(--target) / 2); }
.limit { left: var(--target); }
.task { border-radius: var(--corner-small); touch-action: manipulation; }
.name { gap: var(--space-6); }
.name::before {
  content: '';
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1px solid currentColor;
}
.task[aria-pressed=true] {
  color: var(--he-rein-strong);
  background: var(--he-rein-soft);
  font-weight: 550;
}
.task[aria-pressed=true] .name::before { background: currentColor; box-shadow: inset 0 0 0 2px var(--he-paper); }
.track { height: 14px; border-radius: var(--corner-small); background: var(--he-hairline-soft); }
.track::after {
  content: '';
  position: absolute;
  top: 50%;
  left: var(--target);
  height: var(--row);
  transform: translateY(-50%);
  border-left: 1px dashed var(--he-rein-strong);
  box-shadow: -1px 0 var(--he-paper);
}
.unknown { display: block; text-align: center; letter-spacing: .26em; line-height: 14px; }
.bar { position: absolute; inset-block: 0; left: 0; border-radius: var(--corner-small); background: var(--he-rein); }
.task[aria-pressed=true] .bar { background: var(--he-rein-strong); }
.time { font: var(--type-14)/1.4 var(--mono); }
.old { color: var(--quiet); font-size: var(--type-12); }
.total { border-top: 1px solid var(--he-hairline); color: var(--lab-warning); font-weight: 550; }
.total.pass { color: var(--lab-good); }
.total .bar { background: currentColor; }
.total .track::after { clip-path: inset(0 -1px 10px); }
.total .time { font-weight: 600; }
.actions button:is(:disabled,[aria-disabled=true]) { color: var(--quiet); cursor: default; }
@media (hover: hover) {
  .task:hover { box-shadow: inset 0 0 0 1px var(--he-rein); }
}
@media (prefers-reduced-motion: no-preference) {
  .bar { transition: width .24s var(--ease-out), left .24s var(--ease-out), background-color .2s; }
  .task { transition: color .14s, background-color .14s; }
}
@container lab (width < 520px) {
  .board { --row: var(--touch); --inset: var(--space-4); padding: var(--space-8) var(--space-8) var(--space-4); font-size: var(--type-13); }
  .header { font-size: var(--type-12); }
  .row { gap: var(--space-6); }
  .time { font-size: var(--type-13); }
}
@container lab (width < 360px) {
  .board { padding-inline: var(--space-6); }
  .header .switcher button { padding-inline: var(--space-8); }
  .row { gap: var(--space-4); }
}
</style>
