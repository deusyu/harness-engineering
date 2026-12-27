<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { simulateWeek } from './cleanup.mjs'
import { useLabCopy } from './lab-i18n.mjs'
import copy from './labs/cleanup.mjs'

const { t, common, localLink } = useLabCopy('cleanup', copy)
const friday = [false, false, false, false]
const daily = [true, true, true, true]
const step = ref(1)
const plan = ref([...friday])
const imitate = ref(true)
const spread = computed(() => plan.value.every(Boolean))
const week = computed(() => simulateWeek(plan.value, imitate.value))
const batch = computed(() => simulateWeek(friday, imitate.value))
const steady = computed(() => simulateWeek(daily, imitate.value))
const guide = computed(() => step.value === 2 ? t.value.compare : imitate.value ? t.value.guide : t.value.simple)
const feedback = computed(() => {
  const text = t.value
  if (step.value === 2) return imitate.value
    ? { status: text.fewer(batch.value.copied), message: text.why }
    : { status: text.done, message: text.peak(batch.value.peak), tone: 'pass' }
  const { left, copied } = week.value
  return { status: text.left(left), message: text.counts(copied), tone: left ? 'warn' : 'pass' }
})

function reset() {
  step.value = 1
  plan.value = [...friday]
  imitate.value = true
}
</script>

<template>
  <ArticleLab name="cleanup" :label="t.label" :stages="[common.question, ...t.stages]" :step="step" :guide="guide"
              :feedback="feedback" :footnote="t.footnote" @reset="reset">
    <div v-if="step === 1" class="board appear">
      <div class="legend"><span>{{ t.legend }}</span><span>{{ t.scale }}</span></div>
      <div class="calendar" role="group" :aria-label="t.choose">
        <div v-for="({ clean, left }, index) in week.log" :key="index" class="day">
          <span class="bar" aria-hidden="true">
            <span :key="left" class="number appear" :class="{ clear: !left }">{{ left }}</span>
            <i v-for="n in left" :key="n" />
          </span>
          <button v-if="index < plan.length" type="button" class="date" :aria-label="t.days[index]" :aria-pressed="plan[index]"
                  :aria-description="t.change(clean, left)"
                  @click="plan[index] = !plan[index]">
            {{ t.days[index] }}<span>{{ t.clean(clean) }}</span>
          </button>
          <span v-else class="date" role="img" :aria-label="t.friday(clean, left)">
            {{ t.days[index] }}<span>{{ t.clean(clean) }}</span>
          </span>
        </div>
      </div>
    </div>
    <template v-else>
      <div class="board appear">
        <table class="ledger" :aria-label="t.ledger">
          <thead>
            <tr><th v-for="column in t.columns" :key="column" scope="col">{{ column }}</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">{{ t.rows[0] }}</th><td>5</td><td>5</td></tr>
            <tr><th scope="row">{{ t.rows[1] }}</th><td :class="{ warn: batch.copied }">{{ batch.copied }}</td><td>{{ steady.copied }}</td></tr>
            <tr><th scope="row">{{ t.rows[2] }}</th><td>5</td><td>5</td></tr>
            <tr><th scope="row">{{ t.rows[3] }}</th><td>{{ batch.peak }}</td><td>{{ steady.peak }}</td></tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">{{ t.rows[4] }}</th>
              <td :class="batch.left ? 'warn' : 'clear'"><span :key="batch.left" class="number appear">{{ batch.left }}</span></td>
              <td class="clear"><span class="number">{{ steady.left }}</span></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="modes appear">
        <div class="switcher" :class="{ second: !imitate }" role="group" :aria-label="t.copy">
          <button type="button" :aria-pressed="imitate" @click="imitate = true">{{ t.yes }}</button>
          <button type="button" :aria-pressed="!imitate" @click="imitate = false">{{ t.no }}</button>
        </div>
      </div>
    </template>
    <template #actions="{ resume }">
      <template v-if="step === 1">
        <button type="button" @click="plan = spread ? [...friday] : [...daily]">{{ spread ? t.batch : t.daily }}</button>
        <button type="button" class="primary" @click="step = 2">{{ t.show }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
      <template v-else>
        <button type="button" @click="step = 1">{{ t.back }}</button>
        <button type="button" class="primary" @click="resume">{{ common.resume }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a :href="localLink('/concepts/02-mechanical-enforcement#rein-lab')">{{ t.source }}</a>
    </template>
  </ArticleLab>
</template>

<style scoped>
.board {
  padding: var(--space-16) var(--space-20);
  border-radius: var(--corner-block);
  background: var(--tint);
  color: var(--he-ink-2);
  font-size: var(--caption);
  font-variant-numeric: tabular-nums;
}
.legend { display: flex; flex-wrap: wrap; column-gap: var(--space-8); justify-content: space-between; margin-bottom: var(--space-6); color: var(--quiet); }
.calendar {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-6);
  /* 每格 13px，等于一块 11px 加 2px 间隙；改块高或间隙时两处一起改。 */
  background: repeating-linear-gradient(to top, transparent 0 12px, var(--he-hairline-soft) 12px 13px)
              top / 100% 117px no-repeat;
}
.day { position: relative; display: grid; grid-template-rows: 117px 50px; gap: var(--space-10); text-align: center; }
.bar { display: flex; flex-direction: column; justify-content: end; align-items: center; gap: var(--space-2); }
.number {
  display: inline-block;
  font: 500 var(--type-20)/1.1 var(--he-serif);
  font-variant-numeric: lining-nums tabular-nums;
}
.bar .number { padding-inline: var(--space-6); background: var(--tint); }
.bar i { width: min(62%, 38px); height: 11px; background: var(--he-rein); border-radius: var(--corner-small); }
.clear { color: var(--lab-good); }
.warn { color: var(--lab-warning); }
.date {
  display: grid;
  place-content: center;
  border-radius: var(--corner-small);
  white-space: nowrap;
  line-height: 1.55;
}
.date span { font-size: var(--type-12); }
button.date {
  color: var(--he-rein-strong);
  border: 1px solid var(--he-hairline);
  background: var(--he-paper);
  touch-action: manipulation;
}
/* 整列都能点，保留独立的日期按钮。 */
button.date::after { content: ''; position: absolute; inset: 0; }
button.date[aria-pressed=true] { border-color: var(--he-rein); background: var(--he-rein-soft); }
.board .ledger { display: table; width: 100%; table-layout: fixed; margin: 0; font-size: var(--type-14); }
.ledger tr { border: none; background: transparent; }
.board .ledger :is(th, td) {
  min-width: 0;
  border: none;
  background: transparent;
  padding: var(--space-6) 0;
  font: inherit;
  text-align: center;
  vertical-align: middle;
}
.ledger th:first-child { text-align: left; }
.ledger thead { border-bottom: 1px solid var(--he-hairline); color: var(--quiet); }
.ledger tfoot { border-top: 1px solid var(--he-hairline); }
.board .ledger tfoot :is(th, td) { padding: var(--space-10) 0 0; font-weight: 550; }
.ledger .number { font-size: var(--type-24); }
.modes { display: flex; justify-content: center; padding-top: var(--space-10); }
@media (hover: hover) {
  button.date:hover { border-color: var(--he-rein); }
}
@media (prefers-reduced-motion: no-preference) {
  button.date { transition: background-color .16s, border-color .16s; }
  .bar i { animation: stack .2s var(--ease-out); }
  @keyframes stack { from { opacity: .25; transform: translateY(3px); } }
}
@container lab (width < 520px) {
  .board { padding: var(--space-12); }
  .calendar { gap: var(--space-4); }
  .modes { padding-top: var(--space-6); }
}
@container lab (width < 360px) {
  .board { padding-inline: var(--space-10); font-size: var(--type-12); }
  .board .ledger { font-size: var(--type-13); }
}
@media (max-height: 600px) {
  .board { padding-block: var(--space-8); }
  .board .ledger :is(th, td) { padding-block: var(--space-2); }
}
</style>
