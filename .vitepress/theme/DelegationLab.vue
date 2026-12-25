<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'

// 复现本站移动端修复过程中的一次测量，和读者当前设备的布局无关。
const target = 68
const measured = 82
const delta = measured - target
const stages = ['只说「偏了」，你能复查吗？', '主智能体收到了哪些证据？']
const entries = [
  ['结论', '下一节标题停得太低。'],
  ['复现', '屏宽 390px，点「继续阅读」，等收起动效结束。'],
  ['证据', `标题距顶 ${measured}px，目标 ${target}px，相差 ${delta}px。`],
  ['日志', '文章已载入。'],
  ['日志', '字体已就绪。'],
  ['日志', '实验面板已展开。'],
]
const modes = [
  { label: '只给结论', count: 1, status: '缺少依据', message: '主智能体还不知道怎样复查。' },
  { label: '附上证据', count: 3, status: '可以复查', message: '回传里有复现步骤、目标和实测值。', tone: 'pass' },
  { label: '全部记录', count: entries.length, status: '多了三条日志', message: '这次复查需要的证据没有增加。' },
]
const step = ref(1)
const browser = ref(true)
const goal = ref(false)
const mode = ref(0)
const report = computed(() => modes[mode.value])
const guide = computed(() => step.value === 1
  ? `请子智能体复查修复中的旧版页面。点「继续阅读」后，下一节标题应停在距顶 ${target}px 的位置。`
  : '子智能体的工作记录留在自己的会话里。切换回传内容，看看主智能体能读到什么。')
const feedback = computed(() => {
  if (step.value === 2) return report.value
  if (!browser.value) return {
    status: '无法测量',
    message: goal.value ? '有了目标，还得打开页面才能量出实际位置。' : '子智能体既看不到页面，也不知道目标。',
  }
  if (!goal.value) return { status: '缺少目标', message: '能量出位置，却不知道主对话里约定的目标。' }
  return { status: `偏低 ${delta}px`, message: '子智能体查出了偏差。主智能体能看到什么？', tone: 'warn' }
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
  <ArticleLab name="delegation" label="委派与回传" :stages="stages" :step="step" :guide="guide"
              :feedback="feedback" footnote="模拟本站移动端修复过程" @reset="reset">
    <template v-if="step === 1">
      <div class="sheet appear">
        <div class="legend">
          <span>主智能体 → 子智能体</span><span>模拟 · 屏宽 390px</span>
        </div>
        <div class="viewport" :style="{ '--target': target + 'px', '--measured': measured + 'px' }">
          <template v-if="browser">
            <div class="nav" aria-hidden="true"><span>全站目录</span><span>本页目录</span></div>
            <div v-if="goal" class="target appear"><span>目标 {{ target }}px</span></div>
            <div class="position appear" :class="{ offset: goal }">
              <span>下一节</span><span>实测 {{ measured }}px</span>
            </div>
          </template>
          <div v-else class="empty appear">{{ goal ? `目标 ${target}px，等待测量` : '未获得页面访问权限' }}</div>
        </div>
      </div>
      <div class="options" role="group" aria-label="委派设置">
        <label><input v-model="browser" type="checkbox" />允许浏览器</label>
        <label><input v-model="goal" type="checkbox" />附上目标</label>
      </div>
    </template>
    <template v-else>
      <!-- 将切换按钮固定在回传记录上方，避免记录增减时移出小屏。 -->
      <div class="modes appear">
        <div class="switcher" role="group" aria-label="选择回传内容" :style="{ '--mode': mode }">
          <button v-for="(option, index) in modes" :key="option.label" type="button"
                  :aria-pressed="mode === index" @click="mode = index">{{ option.label }}</button>
        </div>
      </div>
      <div class="sheet appear">
        <div class="legend">
          <span>子智能体 → 主智能体</span><span>模拟 · 收到 {{ report.count }} 条</span>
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
        {{ !browser ? '允许浏览器' : !goal ? '附上目标' : '查看回传' }}<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <template v-else>
        <button type="button" @click="step = 1">调整委派</button>
        <button type="button" class="primary" @click="resume">继续阅读<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a href="/concepts/02-mechanical-enforcement#rein-lab">缰绳图实验</a>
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
.empty { display: grid; place-items: center; height: 100%; }
.options, .modes { justify-content: center; font-size: var(--type-14); }
.options { gap: 0 var(--space-24); flex-wrap: wrap; padding-top: var(--space-10); }
.options label { min-height: var(--touch); gap: var(--space-8); cursor: pointer; }
.options input { width: 17px; height: 17px; margin: 0; accent-color: var(--he-rein); cursor: pointer; }
.options input:focus-visible { outline-offset: 3px; }
.modes { padding-bottom: var(--space-10); }
.modes .switcher { grid-template-columns: repeat(3, 1fr); }
.modes .switcher::after { width: calc((100% - 6px) / 3); transform: translateX(calc(var(--mode) * 100%)); }
.receipt { padding: var(--space-4) var(--space-12); }
.entry {
  display: grid;
  grid-template-columns: 2.2em 1fr;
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
  .modes { padding-bottom: var(--space-6); }
  .options { padding-top: var(--space-6); }
}
@container lab (width < 360px) {
  .sheet { padding-inline: var(--space-12); font-size: var(--type-12); }
  .options, .entry { gap: var(--space-10); font-size: var(--type-13); }
  .modes .switcher button { padding-inline: var(--space-8); }
  .receipt { padding-inline: var(--space-10); }
}
</style>
