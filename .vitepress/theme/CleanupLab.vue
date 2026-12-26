<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { simulateWeek } from './cleanup.mjs'

const stages = ['周五再清理，来得及吗？', '如果智能体不再照抄呢？']
const friday = [false, false, false, false]
const daily = [true, true, true, true]
const step = ref(1)
const plan = ref([...friday])
const imitate = ref(true)
const spread = computed(() => plan.value.every(Boolean))
const week = computed(() => simulateWeek(plan.value, imitate.value))
const batch = computed(() => simulateWeek(friday, imitate.value))
const steady = computed(() => simulateWeek(daily, imitate.value))
const guide = computed(() => {
  if (step.value === 2) return '两种安排都清理了 5 处。切换智能体的写法，看看周五还差多少。'
  return imitate.value
    ? '每天新写 1 处重复代码。昨天有剩，今天再抄 1 处。点周一至周四，把清理提前。'
    : '现在每天只新增 1 处重复代码。点周一至周四，看看积压最多能有多少。'
})
const feedback = computed(() => {
  if (step.value === 2) return imitate.value
    ? { status: `少抄 ${batch.value.copied} 处`, message: '当天清完，第二天就没有旧例可抄。' }
    : { status: '周五都清完了', message: `集中清理时，周四仍积压了 ${batch.value.peak} 处。`, tone: 'pass' }
  const { left, copied } = week.value
  return {
    status: `周五剩 ${left} 处`,
    message: `新写 5 处，照抄 ${copied} 处，清掉 5 处。`,
    tone: left ? 'warn' : 'pass',
  }
})

function reset() {
  step.value = 1
  plan.value = [...friday]
  imitate.value = true
}
</script>

<template>
  <ArticleLab name="cleanup" label="清理积压" :stages="stages" :step="step" :guide="guide"
              :feedback="feedback" footnote="示意模型 · 每周清理 5 处" @reset="reset">
    <div v-if="step === 1" class="board appear">
      <div class="legend"><span>每天收工时剩余</span><span>每格 1 处</span></div>
      <div class="calendar" role="group" aria-label="选择提前清理的日期">
        <div v-for="({ day, clean, left }, index) in week.log" :key="day" class="day">
          <span class="bar" aria-hidden="true">
            <span :key="left" class="number appear" :class="{ clear: !left }">{{ left }}</span>
            <i v-for="n in left" :key="n" />
          </span>
          <button v-if="index < plan.length" type="button" class="date" :aria-label="day" :aria-pressed="plan[index]"
                  :aria-description="`清 ${clean} 处，剩 ${left} 处。${clean ? '把这次清理留到周五。' : '从周五提前一次清理。'}`"
                  @click="plan[index] = !plan[index]">
            {{ day }}<span>清 {{ clean }} 处</span>
          </button>
          <span v-else class="date" role="img" :aria-label="`周五清 ${clean} 处，剩 ${left} 处`">
            {{ day }}<span>清 {{ clean }} 处</span>
          </span>
        </div>
      </div>
    </div>
    <template v-else>
      <div class="board appear">
        <table class="ledger" aria-label="两种安排的清理量和收工时积压量，单位为处">
          <thead>
            <tr><th scope="col">单位（处）</th><th scope="col">周五集中</th><th scope="col">每天清理</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">新写</th><td>5</td><td>5</td></tr>
            <tr><th scope="row">照抄</th><td :class="{ warn: batch.copied }">{{ batch.copied }}</td><td>{{ steady.copied }}</td></tr>
            <tr><th scope="row">清掉</th><td>5</td><td>5</td></tr>
            <tr><th scope="row">最多积压</th><td>{{ batch.peak }}</td><td>{{ steady.peak }}</td></tr>
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">周五剩余</th>
              <td :class="batch.left ? 'warn' : 'clear'"><span :key="batch.left" class="number appear">{{ batch.left }}</span></td>
              <td class="clear"><span class="number">{{ steady.left }}</span></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="modes appear">
        <div class="switcher" :class="{ second: !imitate }" role="group" aria-label="智能体是否照抄旧写法">
          <button type="button" :aria-pressed="imitate" @click="imitate = true">照抄旧写法</button>
          <button type="button" :aria-pressed="!imitate" @click="imitate = false">不再照抄</button>
        </div>
      </div>
    </template>
    <template #actions="{ resume }">
      <template v-if="step === 1">
        <button type="button" @click="plan = spread ? [...friday] : [...daily]">{{ spread ? '集中到周五' : '每天清一处' }}</button>
        <button type="button" class="primary" @click="step = 2">对比两种安排<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
      <template v-else>
        <button type="button" @click="step = 1">返回日历</button>
        <button type="button" class="primary" @click="resume">继续阅读<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a href="/concepts/02-mechanical-enforcement#rein-lab">缰绳图实验</a>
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
.legend { display: flex; justify-content: space-between; margin-bottom: var(--space-6); color: var(--quiet); }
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
