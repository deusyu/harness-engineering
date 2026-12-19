<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ReinDiagram from './ReinDiagram.vue'
import { DEFAULT_GAP, measure } from './rein-geometry.mjs'

// 前两项来自首页插图的真实修复（PR #33）。后两项是用来切换检查条件的模拟稿。
const originalY = 218
const repairedY = 240
const tightDraft = 233
const overflowDraft = 248
const root = ref(null)
const content = ref(null)
const expanded = ref(false)
const visited = ref(false)
const full = ref(false)
const step = ref(1)
const manual = ref(originalY)
const compareOriginal = ref(false)
const draft = ref(tightDraft)
const minGap = ref(DEFAULT_GAP)
const bounds = ref(true)
const hints = ref(true)
const frame = ref(0)
const stages = ['怎样让文字不再压线？', '换一稿，还能保持间距吗？', '给每次提交加一道检查', '智能体能自己改对吗？']
const check = computed(() => measure(draft.value, minGap.value, bounds.value))
const canFix = computed(() => !check.value.ok && hints.value && check.value.target !== null)
const playing = computed(() => step.value === 4 && frame.value < 3)
const fixed = computed(() => step.value === 4 && frame.value >= 2 && canFix.value)
const position = computed(() => {
  if (step.value === 1 || (step.value === 2 && compareOriginal.value)) return manual.value
  return fixed.value ? check.value.target : draft.value
})
const result = computed(() => measure(position.value, minGap.value, bounds.value))
const corrected = computed(() => fixed.value && frame.value === 3 && result.value.ok)
const guide = computed(() => {
  if (step.value === 1) return '把「人类」拖到曲线下方，留出至少 ' + DEFAULT_GAP + ' 个单位的间距。'
  if (step.value === 2) return '智能体又改了一次图。切换两稿，比较文字与曲线的距离。'
  if (step.value === 3) return draft.value === tightDraft
    ? '蓝色带标出最小间距。试着把它调到 4，看看结果有什么变化。'
    : '副标题越过了虚线。关掉「检查越界」，看看这一稿能否通过。'
  return '按你的规则模拟一次提交，看看检查结果怎样影响下一步。'
})

function instruction(y, target, compact = false) {
  return (target < y ? '上移 ' : '下移 ') + Math.abs(target - y) + (compact ? '' : ' 个单位')
}
function note(status, message, tone = '') {
  return { status, message, tone }
}

const feedback = computed(() => {
  const r = result.value
  if (step.value === 1) {
    if (r.ok) return note('位置合适', '这次修好了。下一次谁来检查？', 'pass')
    const problem = r.outside ? '副标题越界' : r.gap < 0 ? '文字压线' : '间距不足'
    return note(problem, '再' + instruction(manual.value, r.target) + (r.outside ? '，回到画布内。' : '，就能留足间距。'), 'warn')
  }
  if (step.value === 2) return compareOriginal.value
    ? note('位置合适', '你修好的这一稿达到了要求。', 'pass')
    : note('直接放行', '新稿间距不足，但提交时没人检查。', 'warn')
  const issue = check.value.outside ? '副标题超出画布' : '间距低于 ' + minGap.value
  const allowed = check.value.outside ? '只查间距，漏掉了越界的副标题。' : '要求放宽后，原来的间距也够了。'
  const fix = canFix.value ? instruction(draft.value, check.value.target) : ''
  if (step.value === 3) {
    if (r.ok) return note('会放行', allowed, check.value.outside ? 'warn' : 'pass')
    return note('会拦截', issue + (hints.value ? '，请' + fix + '。' : '，只报错，不给出修复方法。'))
  }
  if (frame.value === 0) return note('正在检查', '正在核对这份改稿是否符合要求。')
  if (check.value.ok) return note(check.value.outside ? '漏过了错误' : '检查通过', allowed, check.value.outside ? 'warn' : 'pass')
  if (!canFix.value) return note('已拦截', issue + '。智能体只收到报错，停在了这一步。', 'warn')
  if (frame.value === 1) return note('已拦截', issue + '，请' + fix + '。', 'warn')
  if (frame.value === 2) return note('正在修正', '按照提示' + fix + '，重新提交。')
  return note('复查通过', '智能体按检查提示修正了位置。', 'pass')
})

const history = computed(() => {
  if (check.value.ok) return ['提交', '放行']
  if (!canFix.value) return ['提交', '拦截', '等待修复建议']
  return ['提交', '拦截', instruction(draft.value, check.value.target, true), '通过']
})

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
function advance() {
  if (result.value.ok) step.value = 2
  else manual.value = repairedY
}

let timer
function replay() {
  clearInterval(timer)
  if (step.value === 4) reveal()
  full.value = false
  step.value = 4
  frame.value = reduceMotion() ? 3 : 0
  if (frame.value === 3) return
  timer = window.setInterval(() => {
    frame.value = canFix.value ? frame.value + 1 : 3
    if (frame.value === 3) clearInterval(timer)
  }, 950)
}
function reset() {
  clearInterval(timer)
  frame.value = 0
  full.value = compareOriginal.value = false
  manual.value = originalY
  draft.value = tightDraft
  minGap.value = DEFAULT_GAP
  bounds.value = hints.value = true
  step.value = 1
}
function repairRule() {
  if (!check.value.ok) hints.value = true
  else if (check.value.outside) bounds.value = true
  else minGap.value = DEFAULT_GAP
  replay()
}

// 只在展开或图已滚出视野时定位，拖动、切换样稿和回放始终在原处进行。
async function reveal(opening = false) {
  await nextTick()
  const el = root.value
  if (!el || !expanded.value) return
  const top = el.getBoundingClientRect().top
  const offset = parseFloat(getComputedStyle(el).scrollMarginTop)
  if (top < offset - 16 || (opening && top > offset + 16)) {
    el.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'instant' : 'smooth' })
  }
}

watch(step, async () => {
  const panel = content.value
  const before = panel?.offsetHeight
  full.value = false
  if (root.value?.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) {
    root.value.querySelector('.rein-toggle').focus({ preventScroll: true })
  }
  await nextTick()
  if (!expanded.value || !panel) return
  // 图的位置不变，只有图下方控件的增减带动后文平缓移位。
  if (panel.offsetHeight !== before && !reduceMotion()) {
    panel.animate([{ height: before + 'px' }, { height: panel.offsetHeight + 'px' }],
      { duration: 240, easing: 'cubic-bezier(.2, 0, .38, .9)' })
  }
  reveal()
})
function open() {
  visited.value = expanded.value = true
  // 等 VitePress 处理页内锚点，再按实际导航高度定位，避免两次滚动互相覆盖。
  requestAnimationFrame(() => reveal(true))
}
function toggle() {
  if (!expanded.value) return open()
  expanded.value = false
  if (playing.value) {
    clearInterval(timer)
    frame.value = 3
  }
}
async function resume() {
  visited.value = expanded.value = false
  reset()
  await nextTick()
  const heading = root.value.nextElementSibling
  if (heading?.matches('h2')) {
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ block: 'start' })
  } else root.value.querySelector('button').focus()
}
function followLink() {
  if (location.hash === '#rein-lab') open()
}
onMounted(() => {
  followLink()
  window.addEventListener('hashchange', followLink)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  window.removeEventListener('hashchange', followLink)
})
</script>

<template>
  <section id="rein-lab" ref="root" class="rein-lab" aria-label="随文实验 · 缰绳图">
    <button type="button" class="rein-toggle" :aria-expanded="expanded" aria-controls="rein-body" @click="toggle">
      <span class="lab-heading">
        <span class="lab-kicker">随文实验
          <span v-if="expanded" class="steps">
            <span class="step-number">0{{ step }}</span>
            <span class="step-total">/ 0{{ stages.length }}</span>
            <span class="progress" aria-hidden="true"><i v-for="n in stages.length" :key="n" :class="{ filled: n <= step }" /></span>
          </span>
          <span v-else class="duration">约 30 秒</span>
        </span>
        <span :key="step" class="lab-title appear" aria-live="polite">{{ expanded ? stages[step - 1] : stages[0] }}</span>
      </span>
      <span class="fold">{{ expanded ? '收起' : '展开' }}<span class="vpi-chevron-down" aria-hidden="true" /></span>
    </button>
    <div id="rein-body" :inert="!expanded" :class="{ expanded }">
      <div class="lab-clip">
        <div v-if="visited" ref="content" class="lab-content">
          <div :key="step" class="brief appear">{{ guide }}</div>
          <ReinDiagram v-model:full="full" :position="position" :editable="step === 1" :result="result"
                       :clearance="minGap" :previous="fixed ? draft : null" :tone="feedback.tone"
                       @move="manual = $event" />

          <div v-if="step === 2" class="comparison appear">
            <div class="switcher" role="group" aria-label="对比两稿" :class="{ second: !compareOriginal }">
              <button type="button" :aria-pressed="compareOriginal" @click="compareOriginal = true">你修好的图</button>
              <button type="button" :aria-pressed="!compareOriginal" @click="compareOriginal = false">智能体改稿</button>
            </div>
          </div>
          <div v-if="step === 3" class="rules appear">
            <div class="cases">
              <span>模拟改稿</span>
              <div class="switcher" role="group" aria-label="模拟改稿" :class="{ second: draft === overflowDraft }">
                <button type="button" :aria-pressed="draft === tightDraft" @click="draft = tightDraft">间距过小</button>
                <button type="button" :aria-pressed="draft === overflowDraft" @click="draft = overflowDraft">文字越界</button>
              </div>
            </div>
            <label class="minimum">最小间距
              <input v-model.number="minGap" type="range" min="2" max="12" :style="{ '--fill': (minGap - 2) * 10 + '%' }" />
              <output>{{ minGap }} 单位</output>
            </label>
            <div class="choices">
              <label><input v-model="bounds" type="checkbox" />检查越界</label>
              <label><input v-model="hints" type="checkbox" />给出修复建议</label>
            </div>
          </div>
          <div v-if="step === 4" class="history appear" aria-label="模拟回放记录">
            <span v-for="(item, i) in history" :key="item" :class="{ reached: frame >= i }" :aria-hidden="frame < i">
              <span v-if="i" class="vpi-arrow-right" aria-hidden="true" />{{ item }}
            </span>
            <button :disabled="playing" type="button" @click="replay">重播</button>
          </div>
          <div class="lab-response" :class="{ replaying: step === 4 }">
            <div class="hint" role="status" aria-atomic="true">
              <strong :class="feedback.tone">{{ feedback.status }}</strong>{{ feedback.message }}
            </div>
            <div class="actions">
              <button v-if="step === 1" type="button" :class="result.ok ? 'primary' : 'example'" @click="advance">
                {{ result.ok ? '模拟下一次改稿' : '看修复示例' }}<span class="vpi-arrow-right" aria-hidden="true" />
              </button>
              <button v-else-if="step === 2" type="button" class="primary" @click="step = 3">设置提交检查<span class="vpi-arrow-right" aria-hidden="true" /></button>
              <button v-else-if="step === 3" type="button" class="primary" @click="replay">重新提交<span class="vpi-arrow-right" aria-hidden="true" /></button>
              <template v-else-if="!playing">
                <button type="button" @click="step = 3">调整规则</button>
                <button v-if="corrected" type="button" class="primary" @click="resume">继续阅读<span class="vpi-arrow-right" aria-hidden="true" /></button>
                <button v-else type="button" class="primary" @click="repairRule">{{ !check.ok ? '补上修复建议' : check.outside ? '加上边界检查' : '恢复原间距要求' }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
              </template>
            </div>
          </div>
          <div class="footnote">
            <span>模拟改稿，间距实时计算</span>
            <a href="https://github.com/deusyu/harness-engineering/pull/33" target="_blank" rel="noreferrer">修复记录</a>
            <button type="button" @click="reset">重置</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<style scoped src="./rein-lab.css"></style>
