<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { useLabCopy } from './lab-i18n.mjs'
import copy from './labs/startup.mjs'

const { t, common, localLink } = useLabCopy('startup', copy)
const samples = [[180, 560, 200], [430, 140, 370]]
const target = 800
// 两份样本共用 0 至 1000 ms 的时间轴，切换时目标线不动。
const percent = ms => ms * 100 / 1000 + '%'
const sample = ref(0)
const choice = ref(-1)
const step = ref(1)
const guide = computed(() => step.value === 1 ? t.value.guess(target) : t.value.guide)

// 先选再揭晓。每次都从原始耗时计算，切换样本时保留同一个假设。
const trace = computed(() => {
  let total = 0
  const rows = samples[sample.value].map((original, i) => {
    const start = total
    const time = step.value === 2 && i === choice.value ? original / 2 : original
    total += time
    return { name: t.value.names[i], start, original, time }
  })
  const baseline = rows.reduce((sum, row) => sum + row.original, 0)
  return { rows, total, baseline, saved: baseline - total, delta: total - target }
})
const feedback = computed(() => {
  const { delta, saved } = trace.value
  const text = t.value
  const status = delta > 0 ? text.over(delta) : delta === 0 ? text.exact : text.under(-delta)
  const tone = delta > 0 ? 'warn' : 'pass'
  const name = text.names[choice.value]
  if (step.value === 1) return { status, tone, message: name ? text.picked(name) : text.pick }
  if (!name) return { status, tone, message: text.original }
  const hint = delta > 0 ? text.retry : sample.value === 0 ? text.next : text.done
  return { status, tone, message: text.saved(name, saved) + hint }
})
function reset() {
  sample.value = 0
  choice.value = -1
  step.value = 1
}
</script>

<template>
  <ArticleLab name="startup" :label="t.label" :stages="[common.question, ...t.stages]" :step="step" :guide="guide"
              :feedback="feedback" :footnote="t.footnote" @reset="reset">
    <div class="board" :style="{ '--target': percent(target) }">
      <div class="header">
        <span v-if="step === 1">{{ t.heading }}</span>
        <div v-else class="switcher appear" :class="{ second: sample === 1 }" role="group" :aria-label="t.choose">
          <button v-for="(run, i) in t.samples" :key="run" type="button"
                  :aria-pressed="sample === i" @click="sample = i">{{ run }}</button>
        </div>
        <span class="goal">{{ t.goal }} ≤ {{ target }} ms</span>
      </div>
      <div class="row axis" aria-hidden="true">
        <span>{{ t.stage }}</span>
        <span class="scale"><span>0</span><span class="half">{{ target / 2 }}</span><span class="limit">{{ target }}</span></span>
        <span>{{ t.duration }}</span>
      </div>
      <div role="group" :aria-label="t.select">
        <button v-for="(row, i) in trace.rows" :key="row.name" type="button" class="row task"
                :aria-pressed="choice === i" :aria-label="row.name"
                :aria-description="step === 1 ? t.unknown : row.time === row.original
                  ? t.time(row.time) : t.reduced(row.original, row.time)"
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
        <span>{{ t.total }}<span class="visually-hidden">{{ t.unit }}</span></span>
        <span class="track" aria-hidden="true">
          <span class="bar" :style="{ width: percent(trace.total) }" />
        </span>
        <span class="time"><span v-if="trace.saved" class="old">{{ trace.baseline }} → </span>{{ trace.total }}</span>
      </div>
    </div>
    <template #actions="{ resume }">
      <button v-if="step === 1" type="button" class="primary" :disabled="choice < 0" @click="step = 2">
        {{ t.reveal }}<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <template v-else>
        <button type="button" :aria-disabled="choice < 0" @click="choice = -1">{{ t.undo }}</button>
        <button type="button" class="primary" @click="resume">{{ common.resume }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a :href="localLink('/thinking/subagent-is-child-runtime#delegation-lab')">{{ t.source }}</a>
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
.name { gap: var(--space-4); }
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
