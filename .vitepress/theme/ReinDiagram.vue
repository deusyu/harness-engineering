<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { MAX_Y, MIN_Y, measure, REIN_PATH, labelBox } from './rein-geometry.mjs'

const props = defineProps({
  copy: { type: Object, required: true },
  position: { type: Number, required: true },
  editable: Boolean,
  clearance: Number,
  result: { type: Object, required: true },
  previous: Number,
  tone: String,
})
const emit = defineEmits(['move'])
const full = defineModel('full', { type: Boolean, default: false })
const canvas = ref(null)
const shown = ref(props.position)
// 起点锚点和基线不随语种变化。按标题的 viewBox 宽度右移拖柄，给英文留足位置。
const titleWidth = computed(() => labelBox(props.copy.title, 0, 0, 15).x1)
const distance = computed(() => shown.value === props.position
  ? props.result.gap : measure(Math.round(shown.value)).gap)
const format = value => value.toFixed(2).replace('-', '−')
let drag, animation

// 拖动时直接跟手；换稿与复查时，图和读数按同一个位置更新。
watch(() => props.position, to => {
  cancelAnimationFrame(animation)
  const from = shown.value
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    shown.value = to
    return
  }
  const start = performance.now()
  const duration = Math.min(340, 190 + Math.abs(to - from) * 6)
  const draw = now => {
    const t = Math.min(1, Math.max(0, (now - start) / duration))
    shown.value = t === 1 ? to : from + (to - from) * (1 - (1 - t) ** 3)
    if (t < 1) animation = requestAnimationFrame(draw)
  }
  animation = requestAnimationFrame(draw)
})
onBeforeUnmount(() => cancelAnimationFrame(animation))

function move(y) {
  cancelAnimationFrame(animation)
  shown.value = Math.max(MIN_Y, Math.min(MAX_Y, Math.round(y)))
  emit('move', shown.value)
}

function start(event) {
  if (!props.editable || !event.isPrimary || event.button !== 0) return
  const scale = canvas.value.getScreenCTM()?.d
  if (!scale) return
  event.currentTarget.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, startY: event.clientY, from: shown.value, scale }
}

function update(event) {
  if (drag?.id === event.pointerId) move(drag.from + (event.clientY - drag.startY) / drag.scale)
}
</script>

<template>
  <div class="diagram" :class="{ editable, full }">
    <div class="diagram-bar">
      <div class="gap-readout">
        <span>{{ copy.gap }}</span>
        <span v-if="previous != null" class="was">{{ format(measure(previous).gap) }}<span class="vpi-arrow-right" aria-hidden="true" /></span>
        <span class="reading" :class="tone">{{ format(distance) }}</span>
        <span class="goal">{{ copy.goal }} ≥ {{ clearance }}</span>
      </div>
      <button type="button" class="zoom" :aria-pressed="full" @click="full = !full">{{ full ? copy.zoom : copy.full }}</button>
    </div>
    <div :key="full" class="paper" :tabindex="full ? 0 : undefined"
         :aria-label="full ? copy.region : undefined" :role="full ? 'region' : undefined">
      <span v-if="full" class="pan-note" aria-hidden="true">{{ copy.pan }}</span>
      <svg ref="canvas" :viewBox="full ? '10 0 916 286' : '12 166 460 120'"
           role="img" :aria-label="copy.image(position, result.gap.toFixed(2))" fill="none">
        <path class="clearance" :d="REIN_PATH" stroke="var(--he-rein)" opacity=".115"
              :stroke-width="3 + 2 * clearance" stroke-linecap="round" />
        <path :d="REIN_PATH" stroke="var(--he-rein)" stroke-width="3" stroke-linecap="round" />
        <path d="M874 64 l-26 -2 M874 64 l-10 22" stroke="var(--he-rein)" stroke-width="3.5" stroke-linecap="round" />
        <g v-if="!full" class="ruler" stroke="currentColor" stroke-width=".8">
          <path v-for="n in 10" :key="n" :d="'M38 ' + (205 + n * 5) + 'h' + (n % 2 ? 7 : 4)" />
          <path :d="'M36 ' + shown + 'h12'" stroke="var(--he-rein)" stroke-width="2" />
        </g>
        <circle cx="60" cy="212" r="7" fill="var(--he-ink)" />
        <g class="milestone">
          <circle cx="330" cy="192" r="4.5" fill="var(--he-rein)" />
          <text x="339" y="214">AGENTS.md</text>
        </g>
        <circle cx="540" cy="156" r="4.5" fill="var(--he-rein)" />
        <text x="549" y="178">{{ copy.linter }}</text>
        <circle cx="700" cy="114" r="4.5" fill="var(--he-rein)" />
        <text x="709" y="136">{{ copy.ci }}</text>
        <text x="860" y="28" text-anchor="middle" class="actor">{{ copy.agent }}</text>
        <text x="860" y="46" text-anchor="middle">{{ copy.delivery }}</text>

        <path v-if="previous != null" :d="'M74 ' + (previous - 15) + 'h' + (titleWidth + 10)" stroke="var(--lab-warning)" stroke-dasharray="2 2" />
        <g v-if="position >= 240 || previous >= 240">
          <path d="M0 266 H960" :stroke="result.outside ? 'var(--lab-warning)' : 'var(--he-hairline)'" stroke-dasharray="4 4" />
          <rect v-if="result.outside" y="266" width="960" height="20" fill="var(--lab-warning)" opacity=".08" />
        </g>
        <g class="origin" :class="{ warn: result.outside || distance < 0 }"
           :style="{transform: 'translateY(' + shown + 'px)'}"
           @pointerdown="start" @pointermove="update" @lostpointercapture="drag = undefined">
          <rect x="68" y="-21" width="184" height="46" fill="transparent" />
          <text x="78" y="0" class="actor">{{ copy.title }}</text>
          <text x="78" y="18">{{ copy.sub }}</text>
          <g v-if="editable" :transform="'translate(' + (titleWidth - 30) + ' 0)'" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle class="handle" cx="128" cy="-6" r="11" fill="var(--he-paper)" stroke="currentColor" stroke-width="1" />
            <path d="M125 -9l3 -3 3 3M125 -3l3 3 3 -3" />
          </g>
        </g>
      </svg>
    </div>
    <div v-if="editable" class="position-controls">
      <button type="button" :disabled="position === MIN_Y" :aria-label="copy.upLabel" @click="move(position - 1)">
        <span class="vpi-arrow-up" aria-hidden="true" />{{ copy.up }}
      </button>
      <input type="range" :aria-label="copy.range"
             :aria-valuetext="copy.value(position, result.gap.toFixed(2))" :min="MIN_Y" :max="MAX_Y" :value="position"
             :style="{ '--fill': (shown - MIN_Y) / (MAX_Y - MIN_Y) * 100 + '%' }"
             @input="move($event.target.valueAsNumber)" @keydown.up.prevent="move(position - 1)" @keydown.down.prevent="move(position + 1)" />
      <button type="button" :disabled="position === MAX_Y" :aria-label="copy.downLabel" @click="move(position + 1)">
        <span class="vpi-arrow-down" aria-hidden="true" />{{ copy.down }}
      </button>
      <output :aria-label="copy.baseline">Y {{ Math.round(shown) }}</output>
    </div>
  </div>
</template>

<style scoped>
.diagram {
  container: diagram / inline-size;
  overflow: hidden;
  border-radius: var(--corner-block);
  background: var(--tint);
  color: var(--he-ink-2);
  font-size: var(--caption);
  font-variant-numeric: tabular-nums;
}
.diagram-bar, .gap-readout, .was, .position-controls, .position-controls button {
  display: flex;
  align-items: center;
}
.diagram-bar { flex-wrap: wrap; justify-content: space-between; padding: var(--space-6) var(--space-16) 0 var(--space-20); }
.gap-readout { gap: var(--space-8); }
.was { gap: var(--space-8); color: var(--quiet); }
.reading { color: var(--he-ink); font: 500 var(--type-20)/1.25 var(--he-serif); font-variant-numeric: lining-nums tabular-nums; }
.warn { color: var(--lab-warning); }
.pass { color: var(--lab-good); }
.goal { padding-left: var(--space-12); margin-left: var(--space-4); color: var(--quiet); border-left: 1px solid var(--he-hairline); line-height: 1.15; }
.zoom, .position-controls button { min-width: var(--touch); color: var(--he-rein-strong); min-height: var(--touch); padding-inline: var(--space-4); }
.paper { position: relative; user-select: none; -webkit-user-select: none; overflow: hidden; }
.paper svg { display: block; width: 100%; min-width: 464px; }
.paper text { font: 400 11.5px var(--vp-font-family-base); letter-spacing: .06em; fill: var(--quiet); } /* token-ok: SVG viewBox 单位 */
.paper .actor { font-size: 15px; font-weight: 650; letter-spacing: 0; fill: var(--he-ink); } /* token-ok: SVG viewBox 单位 */
.ruler { color: color-mix(in srgb, var(--he-rein) 40%, transparent); }
.origin.warn text { fill: currentColor; }
.origin:not(.warn) { color: var(--he-rein-strong); }
.editable .origin { cursor: ns-resize; }
.editable .origin, .editable .origin * { touch-action: none; }
.editable .origin:active { cursor: grabbing; }
.handle { transform-box: fill-box; transform-origin: center; }
.origin:hover .handle, .origin:active .handle { transform: scale(1.13); }
.position-controls {
  margin-inline: var(--space-20);
  padding-block: var(--space-4);
  gap: var(--space-12);
  border-top: 1px solid var(--he-hairline-soft);
  white-space: nowrap;
}
.position-controls button { gap: var(--space-4); margin-inline: calc(-1 * var(--space-4)); }
.position-controls button:disabled { opacity: .45; }
.position-controls button span { font-size: var(--type-15); }
.position-controls input { flex: 1; min-width: 0; }
.position-controls output { font: var(--type-12)/1.4 var(--mono); color: var(--quiet); }
.pan-note { display: none; }
.full svg { min-width: 0; }
@media (prefers-reduced-motion: no-preference) {
  .handle { transition: transform .16s var(--ease-out); }
  .reading, .diagram button { transition: color .14s; }
  .paper { animation: fade .18s ease-out; }
  @keyframes fade { from { opacity: .4; } }
}
@media (hover: hover) {
  .diagram button:hover { color: var(--he-ink); }
  .zoom:hover { text-decoration: underline; text-underline-offset: 4px; }
}
@container diagram (width >= 570px) {
  .full text:not(.actor, .origin text) { font-size: 16px; letter-spacing: 0; } /* token-ok: SVG viewBox 单位 */
  .full text.actor:not(.origin text) { font-size: 18px; } /* token-ok: SVG viewBox 单位 */
}
@container diagram (width < 570px) {
  .full .paper { overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: thin; }
  .full svg { min-width: 884px; }
  .pan-note { display: block; position: absolute; top: 14px; left: 16px; color: var(--quiet); font-size: var(--type-12); }
}
@container diagram (width < 448px) {
  .diagram:not(.full) .milestone { display: none; }
  .diagram-bar { padding: var(--space-4) var(--space-8) 0 var(--space-12); }
  .reading { font-size: var(--type-18); }
  .gap-readout { gap: var(--space-6); }
  .goal { padding-left: var(--space-8); margin-left: var(--space-4); }
  .position-controls { margin-inline: var(--space-12); gap: var(--space-10); padding-block: 1px; }
  .position-controls button { gap: var(--space-2); }
}
@container diagram (width < 340px) {
  .position-controls output { display: none; }
  .diagram-bar { font-size: var(--type-12); padding-inline: var(--space-10) var(--space-4); }
  .reading { font-size: var(--type-17); }
  .was { gap: var(--space-4); }
  .gap-readout { gap: var(--space-4); }
  .goal { padding-left: var(--space-6); }
}
</style>
