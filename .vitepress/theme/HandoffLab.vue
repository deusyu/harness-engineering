<script setup>
import { computed, reactive, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { countLines, fragments, sampleText } from './evaluation.mjs'

const stages = ['换个智能体，规则还在吗？', '怎么把约定交给下一位？', '新会话找到了计数规则']
const counts = countLines(sampleText(true, false))
const options = [
  {
    key: 'chat', label: '对话告知', detail: '仅本会话',
    icon: 'M4 4H20V16H11L6 20V16H4ZM8 8H16M8 12H13',
    wire: 'M100 38V29Q100 19 111 19H288Q300 19 300 7V1',
  },
  {
    key: 'doc', label: '写进文档', detail: 'lines.md',
    icon: 'M6 3H14L19 8V21H6ZM14 3V8H19M9 12H16M9 16H14',
    wire: 'M300 38V1',
  },
  {
    key: 'link', label: '链接文档', detail: 'AGENTS.md',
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
const guide = computed(() => {
  if (step.value === 1) return '约定末行有字就算一行。换个智能体，看看它怎么数同一份样本。'
  if (step.value === 3) return '试着断开入口链接，再交接一次。文档还在，新会话能读到吗？'
  return '新会话只沿 AGENTS.md 的链接读文档。试着让接手者也算上末行。'
})
const sourcePath = computed(() => {
  if (reachable.value) return 'AGENTS.md → lines.md'
  return sources.chat ? '依据当前聊天记录' : '未读到约定 · 只数换行符'
})
const feedback = computed(() => {
  if (verified.value) return { status: '交接成功', message: '这次没再交代，接手者也算上了末行。', tone: 'pass' }
  if (reachable.value) return { status: '可以交接', message: '入口已指向计数规范。换个智能体验证一下。' }
  if (sources.link) return { status: '空链接', message: '入口指向的文档不存在。点「写进文档」补上规则。', tone: 'warn' }
  if (sources.doc) return { status: '文档已保存', message: '入口里还没有链接，接手者找不到它。' }
  if (sources.chat) return { status: '本次可见', message: '下一次会话不会带上这段聊天记录。' }
  return { status: '只数了换行符', message: '试试「写进文档」，把约定留下来。', tone: 'warn' }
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
  <ArticleLab name="handoff" label="规则交接" :stages="stages" :step="step" :guide="guide"
              :feedback="feedback" footnote="模拟交接 · 只沿入口链接读取" @reset="reset">
    <div class="board">
      <div class="sample">
        <div>
          样本 · 末尾无换行
          <div class="file">{{ fragments[0] }} <span>↵</span><br>{{ fragments[1] }}</div>
        </div>
        <div class="result" aria-live="polite" aria-atomic="true">
          第 {{ turn }} 次会话
          <div class="value" :class="{ missing: !informed }"><span :key="count" class="number">{{ count }}</span> 行</div>
        </div>
      </div>
      <div class="source-path"><span :key="sourcePath" class="appear">{{ sourcePath }}</span></div>
      <svg class="wires" viewBox="0 0 600 39" preserveAspectRatio="none" aria-hidden="true">
        <path v-for="o in options" :key="o.key" :d="o.wire" :class="{ active: sources[o.key] }" />
      </svg>
      <div class="options" role="group" aria-label="传递计数规则的方式">
        <button v-for="o in options" :key="o.key" type="button" class="option"
                :aria-label="o.label" :aria-description="o.detail" :aria-pressed="sources[o.key]" @click="toggle(o.key)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="o.icon" /></svg>
          <span>{{ o.label }}</span>
          <span class="detail">{{ o.detail }}</span>
          <span class="mark" aria-hidden="true">{{ sources[o.key] ? '✓' : '＋' }}</span>
        </button>
      </div>
    </div>
    <template #actions="{ resume }">
      <button type="button" :class="{ primary: !verified }" @click="handoff">
        {{ turn === 1 ? '换个智能体' : '再次交接' }}<span v-if="!verified" class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <button v-if="verified" type="button" class="primary" @click="resume">
        继续阅读<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
    </template>
    <template #source>
      <a href="/thinking/evaluation-elephant-in-the-room#evaluation-lab">行数验收</a>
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
