<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { labLabels } from '../article-labs.mjs'

const { localeIndex } = useData()
const ui = computed(() => labLabels[localeIndex.value])
const props = defineProps({
  name: String,
  label: String,
  stages: Array,
  step: Number,
  guide: String,
  feedback: Object,
  footnote: String,
  replaying: Boolean,
})
const emit = defineEmits(['reset', 'collapse'])
const root = ref(null)
const content = ref(null)
const ready = ref(false)
const expanded = ref(false)
const visited = ref(false)
const trigger = ref(null)
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// 只在展开或切换步骤时定位，操作样本、拖动和回放都留在原处。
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

watch(() => props.step, async () => {
  const panel = content.value
  const before = panel?.offsetHeight
  const active = document.activeElement
  const keyboard = root.value?.contains(active) && active.matches(':focus-visible')
  await nextTick()
  if (!expanded.value || !panel) return
  // 修改选项也可能让步骤回退。开关仍在时保留焦点，让键盘用户可以直接改回去。
  const keptToggle = active === document.activeElement && active?.matches('[aria-pressed]')
  if (keyboard && !keptToggle) trigger.value.focus({ preventScroll: true })
  // 切换步骤时，控件的增减带动后文平缓移位。
  if (panel.offsetHeight !== before && !reduceMotion()) {
    panel.animate([{ height: before + 'px' }, { height: panel.offsetHeight + 'px' }],
      { duration: 240, easing: 'cubic-bezier(.2, 0, .38, .9)' })
  }
  if (!keptToggle) reveal()
})
function open(fromLink = false) {
  visited.value = expanded.value = true
  requestAnimationFrame(async () => {
    if (!fromLink) return reveal(true)
    // VitePress 先按通用偏移滚动。等正文字体完成排版，再对齐实验锚点。
    // 等待期间若读者已经开始操作，保留读者的位置。
    const controller = new AbortController()
    const cancel = () => controller.abort()
    for (const event of ['pointerdown', 'wheel', 'keydown']) {
      window.addEventListener(event, cancel, { signal: controller.signal, passive: true })
    }
    await document.fonts.ready
    if (controller.signal.aborted) return
    controller.abort()
    if (expanded.value && location.hash === '#' + props.name + '-lab') {
      root.value?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  })
}
function toggle() {
  if (!expanded.value) return open()
  expanded.value = false
  emit('collapse')
}
async function resume() {
  visited.value = expanded.value = false
  emit('reset')
  await nextTick()
  const heading = root.value.nextElementSibling
  if (heading?.matches('h2, h3')) {
    heading.focus({ preventScroll: true })
    heading.scrollIntoView({ block: 'start' })
  } else trigger.value.focus()
}
function followLink() {
  if (location.hash === '#' + props.name + '-lab') open(true)
}
onMounted(() => {
  ready.value = true
  followLink()
  window.addEventListener('hashchange', followLink)
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', followLink)
})
defineExpose({ reveal })
</script>

<template>
  <section :id="name + '-lab'" ref="root" class="article-lab" :class="name + '-lab'" :aria-label="ui.title + ' · ' + label">
    <button type="button" ref="trigger" class="lab-toggle" :disabled="!ready" :aria-expanded="expanded" :aria-controls="name + '-body'" @click="toggle">
      <span class="lab-heading">
        <span class="lab-kicker">{{ ui.title }}
          <span v-if="expanded" class="steps">
            <span class="step-number">0{{ step }}</span>
            <span class="step-total">/ 0{{ stages.length }}</span>
            <span class="progress" aria-hidden="true"><i v-for="n in stages.length" :key="n" :class="{ filled: n <= step }" /></span>
          </span>
          <span v-else class="duration">{{ ui.duration }}</span>
        </span>
        <span :key="step" class="lab-title appear" aria-live="polite">{{ expanded ? stages[step - 1] : stages[0] }}</span>
      </span>
      <span class="fold">{{ expanded ? ui.close : ui.open }}<span class="vpi-chevron-down" aria-hidden="true" /></span>
    </button>
    <div :id="name + '-body'" class="lab-body" :aria-hidden="!expanded" :inert="!expanded" :class="{ expanded }">
      <div class="lab-clip">
        <div v-if="visited" ref="content" class="lab-content">
          <div :key="step" class="brief appear">{{ guide }}</div>
          <slot />
          <div class="lab-response" :class="{ replaying }">
            <div class="hint" role="status" aria-atomic="true">
              <strong :class="feedback.tone">{{ feedback.status }}</strong>{{ feedback.message }}
            </div>
            <div class="actions"><slot name="actions" :resume="resume" /></div>
          </div>
          <div class="footnote">
            <span>{{ footnote }}</span>
            <slot name="source" />
            <button type="button" @click="emit('reset')">{{ ui.reset }}</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<style src="./article-lab.css"></style>
