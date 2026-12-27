<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { useLabCopy } from './lab-i18n.mjs'
import copy from './labs/merge.mjs'

const { t, common, localLink } = useLabCopy('merge', copy)
const important = [true, false, false, true, false, false]
const intervals = [2, 4, 8]
const fixes = [12, 24, 96]
const review = 6
const interval = ref(intervals[0])
const fix = ref(fixes[1])
const step = ref(1)
const guide = computed(() => t.value.guides[step.value - 1])

// 一人按提交顺序审查。等待从提交算到审完，免审的改动直接合并。
function schedule(focusOnly, spacing) {
  let available = 0
  return important.map((priority, index) => {
    const arrival = index * spacing
    if (focusOnly && !priority) return 0
    available = Math.max(available, arrival) + review
    return available - arrival
  })
}
const scale = Math.max(...schedule(false, intervals[0]))
const plans = computed(() => t.value.plans.map((label, i) => {
  const waits = schedule(i === 1, interval.value)
  const sum = waits.reduce((total, n) => total + n, 0)
  const rework = i === 1 && step.value === 2 ? fix.value : 0
  return { label, waits, sum, rework, total: sum + rework }
}))
const feedback = computed(() => {
  const [all, focused] = plans.value
  const gap = all.total - focused.total
  const status = gap === 0 ? t.value.tie : t.value.faster(gap > 0 ? focused.label : all.label, Math.abs(gap))
  const message = step.value === 2
    ? t.value.cost(all.sum - focused.sum, focused.rework)
    : t.value.delay(all.waits.at(-1) - review, review)
  return { status, message }
})
function reset() {
  interval.value = intervals[0]
  fix.value = fixes[1]
  step.value = 1
}
</script>

<template>
  <ArticleLab name="merge" :label="t.label" :stages="[common.question, ...t.stages]" :step="step" :guide="guide"
              :feedback="feedback" :footnote="t.footnote" @reset="reset">
    <div class="chart">
      <div class="legend"><span>{{ t.legend[step - 1] }}</span><span class="priority">{{ t.priority }}</span></div>
      <div class="matrix">
        <div class="column labels" aria-hidden="true">
          <span v-for="(priority, i) in important" :key="i" :class="{ priority }">0{{ i + 1 }}</span>
        </div>
        <div v-for="plan in plans" :key="plan.label" class="column" role="group" :aria-label="plan.label">
          <div class="head">
            {{ plan.label }}
            <span class="total" :key="plan.total"><span class="appear">{{ plan.total }}</span></span>
          </div>
          <div v-for="(wait, i) in plan.waits" :key="i" class="row">
            <span class="visually-hidden">{{ t.row(i + 1, important[i]) }}</span>
            <span class="track"><i :style="{ transform: 'scaleX(' + wait / scale + ')' }" /></span>
            {{ wait }}<span class="visually-hidden">{{ t.unit }}</span>
          </div>
          <div v-if="step === 2" class="sum">{{ t.sum(plan.sum, plan.rework) }}</div>
        </div>
      </div>
    </div>
    <div class="settings">
      <div class="setting">
        {{ t.interval }}
        <div class="switcher" role="group" :aria-label="t.interval" :style="{ '--index': intervals.indexOf(interval) }">
          <button v-for="n in intervals" :key="n" type="button" :aria-pressed="interval === n"
                  @click="interval = n">{{ t.time(n) }}</button>
        </div>
      </div>
      <div v-if="step === 2" class="setting appear">
        {{ t.rework }}
        <div class="switcher" role="group" :aria-label="t.rework" :style="{ '--index': fixes.indexOf(fix) }">
          <button v-for="n in fixes" :key="n" type="button" :aria-pressed="fix === n"
                  @click="fix = n">{{ t.time(n) }}</button>
        </div>
      </div>
    </div>
    <template #actions="{ resume }">
      <button v-if="step === 1" class="primary" type="button" @click="step = 2">
        {{ t.add }}<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <template v-else>
        <button type="button" @click="step = 1">{{ t.back }}</button>
        <button class="primary" type="button" @click="resume">{{ common.resume }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source><a :href="localLink('/thinking/subagent-is-child-runtime#delegation-lab')">{{ t.source }}</a></template>
  </ArticleLab>
</template>

<style scoped>
.chart {
  padding: var(--space-16) var(--space-20);
  color: var(--quiet);
  font-size: var(--caption);
  font-variant-numeric: tabular-nums;
  border-radius: var(--corner-block);
  background: var(--tint);
}
.legend, .head, .settings, .setting { display: flex; align-items: center; }
.legend, .head { justify-content: space-between; }
.legend { flex-wrap: wrap; column-gap: var(--space-8); padding-bottom: var(--space-8); border-bottom: 1px solid var(--he-hairline); }
.priority { color: var(--he-rein-strong); }
.priority::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 5px;
  margin-right: var(--space-6);
  border-radius: 50%;
  background: currentColor;
  vertical-align: 3px;
}
.matrix { display: grid; grid-template-columns: 28px 1fr 1fr; column-gap: 5%; }
.column { display: grid; grid-template-rows: 46px repeat(6, 23px) auto; }
.labels { text-align: right; line-height: 23px; }
.labels::before { content: ''; }
.labels span { position: relative; white-space: nowrap; font-variant-numeric: tabular-nums; }
.labels .priority::before { position: absolute; top: 9px; left: 0; }
.head { font-size: var(--type-14); color: var(--he-ink); }
.total { font: 500 var(--type-24)/1.2 var(--he-serif); font-variant-numeric: lining-nums tabular-nums; color: var(--he-rein-strong); }
.total span { display: inline-block; }
.row { display: grid; grid-template-columns: 1fr 2em; align-items: center; text-align: right; }
.track, .track i { display: block; height: 6px; border-radius: var(--corner-small); }
.track { background: var(--he-hairline-soft); }
.track i { background: var(--he-rein); transform-origin: left; }
.sum { margin-top: var(--space-6); border-top: 1px solid var(--he-hairline); padding-top: var(--space-6); }
.settings { flex-wrap: wrap; justify-content: center; gap: 0 var(--space-28); margin-top: var(--space-10); }
.setting { flex-wrap: wrap; justify-content: center; gap: var(--space-12); font-size: var(--type-14); }
.setting .switcher { grid-template-columns: repeat(3, 1fr); }
.setting .switcher button { min-width: 58px; padding-inline: var(--space-8); }
.setting .switcher::after { width: calc((100% - 6px) / 3); transform: translateX(calc(var(--index) * 100%)); }
@media (prefers-reduced-motion: no-preference) {
  .track i { transition: transform .28s var(--ease-out); }
}
@container lab (width < 520px) {
  .chart { padding: var(--space-12); font-size: var(--type-12); }
  .head { font-size: var(--type-13); }
  .settings { margin-top: var(--space-6); }
  .setting { font-size: var(--type-13); }
}
@container lab (width < 340px) {
  .chart { padding-inline: var(--space-10); }
  .matrix { grid-template-columns: 25px repeat(2, minmax(0, 1fr)); column-gap: 4%; }
  .setting { gap: 0 var(--space-6); }
  .setting .switcher button { padding-inline: var(--space-4); }
  .total { font-size: var(--type-20); }
}
</style>
