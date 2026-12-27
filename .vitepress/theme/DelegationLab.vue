<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { useLabCopy } from './lab-i18n.mjs'
import copy from './labs/delegation.mjs'

const { t, common, localLink } = useLabCopy('delegation', copy)
// 复现本站移动端修复过程中的一次测量，和读者当前设备的布局无关。
const target = 68
const measured = 82
const delta = measured - target
const entries = computed(() => {
  const text = t.value
  return [
    [text.conclusion, text.result],
    [text.steps, text.reproduce(common.value.resume)],
    [text.evidence, text.values(measured, target, delta)],
    ...text.logs.map(message => [text.log, message]),
  ]
})
const step = ref(1)
const browser = ref(true)
const goal = ref(false)
const mode = ref(0)
const report = computed(() => ({
  ...t.value.modes[mode.value],
  count: [1, 3, entries.value.length][mode.value],
  tone: mode.value === 1 ? 'pass' : undefined,
}))
const guide = computed(() => step.value === 1
  ? t.value.intro(common.value.resume, target)
  : t.value.guide)
const feedback = computed(() => {
  const text = t.value
  if (step.value === 2) return report.value
  if (!browser.value) return {
    status: text.unavailable,
    message: goal.value ? text.noPage : text.neither,
  }
  if (!goal.value) return { status: text.missing, message: text.noGoal }
  return { status: text.offset(delta), message: text.found, tone: 'warn' }
})

function advance() {
  if (!browser.value) browser.value = true
  else if (!goal.value) goal.value = true
  else step.value = 2
}
function reset() {
  step.value = 1
  browser.value = true
  goal.value = false
  mode.value = 0
}
</script>

<template>
  <ArticleLab name="delegation" :label="t.label" :stages="[common.question, ...t.stages]" :step="step" :guide="guide"
              :feedback="feedback" :footnote="t.footnote" @reset="reset">
    <template v-if="step === 1">
      <div class="sheet appear">
        <div class="legend">
          <span>{{ t.outbound }}</span><span>{{ t.screen }}</span>
        </div>
        <div class="viewport" :style="{ '--target': target + 'px', '--measured': measured + 'px' }">
          <template v-if="browser">
            <div class="nav" aria-hidden="true"><span>{{ t.nav[0] }}</span><span>{{ t.nav[1] }}</span></div>
            <div v-if="goal" class="target appear"><span>{{ t.target }} {{ target }}px</span></div>
            <div class="position appear" :class="{ offset: goal }">
              <span>{{ t.section }}</span><span>{{ t.measured }} {{ measured }}px</span>
            </div>
          </template>
          <div v-else class="empty appear">{{ goal ? t.pending(target) : t.blocked }}</div>
        </div>
      </div>
      <div class="options" role="group" :aria-label="t.settings">
        <label><input v-model="browser" type="checkbox" />{{ t.browser }}</label>
        <label><input v-model="goal" type="checkbox" />{{ t.goal }}</label>
      </div>
    </template>
    <template v-else>
      <!-- 将切换按钮固定在回传记录上方，避免记录增减时移出小屏。 -->
      <div class="modes appear">
        <div class="switcher" role="group" :aria-label="t.choose" :style="{ '--mode': mode }">
          <button v-for="(option, index) in t.modes" :key="option.label" type="button"
                  :aria-pressed="mode === index" @click="mode = index">{{ option.label }}</button>
        </div>
      </div>
      <div class="sheet appear">
        <div class="legend">
          <span>{{ t.inbound }}</span><span>{{ t.received(report.count) }}</span>
        </div>
        <div class="receipt">
          <div v-for="([label, text], index) in entries.slice(0, report.count)" :key="index" class="entry appear">
            <span>{{ label }}</span><span>{{ text }}</span>
          </div>
        </div>
      </div>
    </template>
    <template #actions="{ resume }">
      <button v-if="step === 1" type="button" class="primary" @click="advance">
        {{ !browser ? t.browser : !goal ? t.goal : t.view }}<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <template v-else>
        <button type="button" @click="step = 1">{{ t.edit }}</button>
        <button type="button" class="primary" @click="resume">{{ common.resume }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a :href="localLink('/concepts/02-mechanical-enforcement#rein-lab')">{{ t.source }}</a>
    </template>
  </ArticleLab>
</template>

<style scoped>
.sheet {
  padding: var(--space-16) var(--space-20);
  border-radius: var(--corner-block);
  background: var(--tint);
  color: var(--quiet);
  font-size: var(--caption);
  font-variant-numeric: tabular-nums;
}
.legend, .nav, .position, .options, .options label, .modes { display: flex; align-items: center; }
.legend, .nav, .position { justify-content: space-between; }
.legend { gap: var(--space-4); flex-wrap: wrap; margin-bottom: var(--space-12); }
.legend span:first-child { color: var(--he-rein-strong); font-weight: 500; }
.viewport, .receipt { border-radius: var(--corner-block); background: var(--he-paper); }
.viewport { position: relative; height: calc(var(--measured) + 41px); }
.nav { height: 45px; padding-inline: var(--space-12); border-bottom: 1px solid var(--he-hairline-soft); }
.target, .position { position: absolute; inset-inline: 12px; color: var(--he-rein-strong); }
.target { top: var(--target); border-top: 1px dashed currentColor; }
.target span { position: absolute; right: 0; bottom: 2px; line-height: 18px; }
.target::after {
  content: '';
  position: absolute;
  width: 6px;
  height: calc(var(--measured) - var(--target) - 1px);
  border-left: 1px solid;
  border-bottom: 1px solid;
}
.position { top: var(--measured); border-top: 1px solid var(--he-hairline); padding-top: var(--space-4); }
.position.offset { color: var(--lab-warning); }
.position span:first-child { font: 500 var(--type-16)/1.5 var(--he-serif); color: var(--he-ink); }
.empty { text-align: center; display: grid; place-items: center; height: 100%; }
.options, .modes { justify-content: center; font-size: var(--type-14); }
.options { gap: 0 var(--space-24); flex-wrap: wrap; padding-top: var(--space-10); }
.options label { min-height: var(--touch); gap: var(--space-8); cursor: pointer; }
.options input { width: 17px; height: 17px; margin: 0; accent-color: var(--he-rein); cursor: pointer; }
.options input:focus-visible { outline-offset: 3px; }
.modes { padding-bottom: var(--space-10); }
.modes .switcher { grid-template-columns: repeat(3, 1fr); }
.modes .switcher::after { width: calc((100% - 6px) / 3); transform: translateX(calc(var(--mode) * 100%)); }
.receipt {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  padding: var(--space-4) var(--space-12);
}
.entry {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  gap: var(--space-12);
  align-items: baseline;
  padding-block: var(--space-8);
  font-size: var(--type-14);
  color: var(--he-ink-2);
}
.entry + .entry { border-top: 1px solid var(--he-hairline-soft); }
.entry span:first-child { font-size: var(--caption); color: var(--quiet); }
.entry:first-child span:last-child { font: 500 var(--type-17)/1.5 var(--he-serif); color: var(--he-ink); }
@media (prefers-reduced-motion: no-preference) {
  .position { transition: color .14s; }
}
@container lab (width < 520px) {
  .sheet { padding: var(--space-12); }
  .modes .switcher button { padding-inline: var(--space-8); }
  .modes { padding-bottom: var(--space-6); }
  .options { padding-top: var(--space-6); }
}
@container lab (width < 360px) {
  .sheet { padding-inline: var(--space-12); font-size: var(--type-12); }
  .options, .entry { gap: var(--space-10); font-size: var(--type-13); }
  .modes .switcher button { padding-inline: var(--space-4); }
  .receipt { padding-inline: var(--space-10); }
}
</style>
