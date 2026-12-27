<script setup>
import { computed, reactive, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { countLines, fragments, sampleText } from './evaluation.mjs'
import { useLabCopy } from './lab-i18n.mjs'
import copy from './labs/handoff.mjs'

const { t, common, localLink } = useLabCopy('handoff', copy)
const counts = countLines(sampleText(true, false))
const options = [
  {
    key: 'chat',
    icon: 'M4 4H20V16H11L6 20V16H4ZM8 8H16M8 12H13',
    wire: 'M100 38V29Q100 19 111 19H288Q300 19 300 7V1',
  },
  {
    key: 'doc', detail: 'lines.md',
    icon: 'M6 3H14L19 8V21H6ZM14 3V8H19M9 12H16M9 16H14',
    wire: 'M300 38V1',
  },
  {
    key: 'link', detail: 'AGENTS.md',
    icon: 'M9 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M15 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
    wire: 'M500 38V29Q500 19 489 19H312Q300 19 300 7V1',
  },
]
const sources = reactive({ chat: true, doc: false, link: false })
const turn = ref(1)
const verified = ref(false)
// 这个模拟只沿 AGENTS.md 的链接读文档，不进行全仓搜索。
const reachable = computed(() => sources.doc && sources.link)
const informed = computed(() => sources.chat || reachable.value)
const count = computed(() => informed.value ? counts.lines : counts.breaks)
const step = computed(() => turn.value === 1 ? 1 : verified.value ? 3 : 2)
const guide = computed(() => t.value.guides[step.value - 1])
const sourcePath = computed(() => {
  if (reachable.value) return 'AGENTS.md → lines.md'
  return sources.chat ? t.value.fromChat : t.value.noRule
})
const feedback = computed(() => {
  const result = ([status, message], tone) => ({ status, message, tone })
  const text = t.value
  if (verified.value) return result(text.verified, 'pass')
  if (reachable.value) return result(text.ready)
  if (sources.link) return result(text.broken, 'warn')
  if (sources.doc) return result(text.saved)
  if (sources.chat) return result(text.temporary)
  return result(text.missing, 'warn')
})

function toggle(key) {
  sources[key] = !sources[key]
  verified.value = false
}
function handoff() {
  turn.value++
  sources.chat = false
  // 保存规范只改变当前预览。新会话实际读到它才算交接成功。
  verified.value = reachable.value
}
function reset() {
  turn.value = 1
  sources.chat = true
  sources.doc = sources.link = verified.value = false
}
</script>

<template>
  <ArticleLab name="handoff" :label="t.label" :stages="[common.question, ...t.stages]" :step="step" :guide="guide"
              :feedback="feedback" :footnote="t.footnote" @reset="reset">
    <div class="board">
      <div class="sample">
        <div>
          {{ t.sample }}
          <div class="file">{{ fragments[0] }} <span>↵</span><br>{{ fragments[1] }}</div>
        </div>
        <div class="result" aria-live="polite" aria-atomic="true">
          {{ t.session(turn) }}
          <div class="value" :class="{ missing: !informed }"><span :key="count" class="number">{{ count }}</span> {{ t.unit(count) }}</div>
        </div>
      </div>
      <div class="source-path"><span :key="sourcePath" class="appear">{{ sourcePath }}</span></div>
      <svg class="wires" viewBox="0 0 600 39" preserveAspectRatio="none" aria-hidden="true">
        <path v-for="o in options" :key="o.key" :d="o.wire" :class="{ active: sources[o.key] }" />
      </svg>
      <div class="options" role="group" :aria-label="t.options">
        <button v-for="o in options" :key="o.key" type="button" class="option"
                :aria-label="t[o.key]" :aria-description="o.detail ?? t.chatDetail" :aria-pressed="sources[o.key]" @click="toggle(o.key)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="o.icon" /></svg>
          <span>{{ t[o.key] }}</span>
          <span class="detail">{{ o.detail ?? t.chatDetail }}</span>
          <span class="mark" aria-hidden="true">{{ sources[o.key] ? '✓' : '＋' }}</span>
        </button>
      </div>
    </div>
    <template #actions="{ resume }">
      <button type="button" :class="{ primary: !verified }" @click="handoff">
        {{ turn === 1 ? t.switchAgent : t.again }}<span v-if="!verified" class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <button v-if="verified" type="button" class="primary" @click="resume">
        {{ common.resume }}<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
    </template>
    <template #source>
      <a :href="localLink('/thinking/evaluation-elephant-in-the-room#evaluation-lab')">{{ t.source }}</a>
    </template>
  </ArticleLab>
</template>

<style scoped>
.board {
  --gap: var(--space-4);
  padding: var(--space-16) var(--space-24);
  border-radius: var(--corner-block);
  background: var(--tint);
  text-align: center;
  font-size: var(--caption);
  color: var(--quiet);
}
.sample {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  align-items: center;
  padding-bottom: var(--space-16);
  border-bottom: 1px solid var(--he-hairline);
}
.file {
  margin: var(--space-8) auto 0;
  width: max-content;
  font: var(--type-16)/1.6 var(--mono);
  text-align: left;
  white-space: nowrap;
  color: var(--he-ink);
}
.result { border-left: 1px solid var(--he-hairline); font-variant-numeric: tabular-nums; }
.value, .file span, .source-path { color: var(--he-rein-strong); }
.value { margin-top: var(--space-8); font-size: var(--type-15); }
.value.missing { color: var(--lab-warning); }
.number {
  display: inline-block;
  font: 500 var(--type-figure)/1.2 var(--he-serif);
  font-variant-numeric: lining-nums tabular-nums;
  vertical-align: -3px;
}
.source-path { margin-top: var(--space-12); }
.wires, .options { margin-inline: calc(0px - var(--gap)); }
.wires { display: block; width: calc(100% + 2 * var(--gap)); height: 32px; fill: none; }
.wires path {
  vector-effect: non-scaling-stroke;
  stroke: var(--lab-track);
  stroke-width: 1.3;
  stroke-dasharray: 3 4;
}
.wires .active { stroke: var(--he-rein); stroke-dasharray: none; }
.options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.option {
  position: relative;
  display: grid;
  gap: var(--space-2);
  justify-items: center;
  overflow-wrap: anywhere;
  margin-inline: var(--gap);
  padding-block: var(--space-12);
  min-width: 0;
  border: 1px solid var(--he-hairline);
  border-radius: var(--corner-block);
  background: var(--he-paper);
  color: var(--he-ink-2);
  font-size: var(--type-14);
  line-height: 1.6;
  touch-action: manipulation;
}
.option svg {
  width: 21px;
  height: 21px;
  margin-bottom: var(--space-4);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.55;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.option[aria-pressed=true] {
  background: var(--he-rein-soft);
  border-color: var(--he-rein);
  color: var(--he-rein-strong);
}
.detail { font-size: var(--type-12); color: var(--quiet); }
.mark { position: absolute; top: 5px; right: 9px; font-size: var(--type-15); font-weight: 500; }
@media (hover: hover) {
  .option:hover { border-color: var(--he-rein); }
  .option:hover svg { transform: translateY(-1px); }
}
@media (prefers-reduced-motion: no-preference) {
  .option { transition: color .14s, border-color .18s, background-color .18s; }
  .option svg { transition: transform .2s var(--ease-out); }
  .wires path { transition: stroke .22s var(--ease-out); }
  .number { animation: readout .18s var(--ease-out); }
  @keyframes readout { from { opacity: .3; transform: translateY(3px); } }
}
@container lab (width < 520px) {
  .board { --gap: var(--space-2); padding: var(--space-12); font-size: var(--type-12); }
  .file { font-size: var(--type-14); }
  .option { font-size: var(--type-13); }
  .mark { right: 5px; font-size: var(--type-13); }
}
@container lab (width < 330px) {
  .board { padding-inline: var(--space-12); }
  .file { font-size: var(--type-13); }
  .detail { font-size: var(--type-12); }
}
@media (max-height: 600px) {
  .board { padding-block: var(--space-10); }
  .sample { padding-bottom: var(--space-8); }
  .source-path { margin-top: var(--space-6); }
  .wires { height: 24px; }
  .option { padding-block: var(--space-10) var(--space-8); }
}
</style>
