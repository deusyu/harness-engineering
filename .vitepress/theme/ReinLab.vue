<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import ArticleLab from './ArticleLab.vue'
import ReinDiagram from './ReinDiagram.vue'
import { DEFAULT_GAP, measure } from './rein-geometry.mjs'
import { useLabCopy } from './lab-i18n.mjs'
import copy from './labs/rein.mjs'

const { t, common } = useLabCopy('rein', copy)

// 前两项来自首页插图的真实修复（PR #33）。后两项是用来切换检查条件的模拟稿。
const originalY = 218
const repairedY = 240
const tightDraft = 233
const overflowDraft = 248
const lab = ref(null)
const full = ref(false)
const step = ref(1)
const manual = ref(originalY)
const compareOriginal = ref(false)
const draft = ref(tightDraft)
const minGap = ref(DEFAULT_GAP)
const bounds = ref(true)
const hints = ref(true)
const frame = ref(0)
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
  const text = t.value
  if (step.value === 1) return text.drag(DEFAULT_GAP)
  if (step.value === 2) return text.compare
  if (step.value === 3) return draft.value === tightDraft ? text.adjust : text.disable
  return text.simulate
})

function instruction(y, target, compact = false) {
  return t.value.move(target < y, Math.abs(target - y), compact)
}
function note(status, message, tone = '') {
  return { status, message, tone }
}

const feedback = computed(() => {
  const text = t.value
  const r = result.value
  if (step.value === 1) {
    if (r.ok) return note(text.fit, text.next, 'pass')
    const problem = r.outside ? text.outside : r.gap < 0 ? text.overlap : text.tight
    return note(problem, text.more(instruction(manual.value, r.target), r.outside), 'warn')
  }
  if (step.value === 2) return compareOriginal.value
    ? note(text.fit, text.meets, 'pass')
    : note(...text.skipped, 'warn')
  const issue = check.value.outside ? text.offCanvas : text.below(minGap.value)
  const allowed = check.value.outside ? text.missed : text.relaxed
  const fix = canFix.value ? instruction(draft.value, check.value.target) : ''
  if (step.value === 3) {
    if (r.ok) return note(text.wouldPass, allowed, check.value.outside ? 'warn' : 'pass')
    return note(text.wouldBlock, hints.value ? text.suggest(issue, fix) : text.errorOnly(issue))
  }
  if (frame.value === 0) return note(...text.checking)
  if (check.value.ok) return note(check.value.outside ? text.missedError : text.passed, allowed, check.value.outside ? 'warn' : 'pass')
  if (!canFix.value) return note(text.blocked, text.halted(issue), 'warn')
  if (frame.value === 1) return note(text.blocked, text.suggest(issue, fix), 'warn')
  if (frame.value === 2) return note(text.fixing, text.retry(fix))
  return note(...text.fixed, 'pass')
})

const history = computed(() => {
  const { submit, allow, block, waiting, pass } = t.value
  if (check.value.ok) return [submit, allow]
  if (!canFix.value) return [submit, block, waiting]
  return [submit, block, instruction(draft.value, check.value.target, true), pass]
})

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
function advance() {
  if (result.value.ok) step.value = 2
  else manual.value = repairedY
}

let timer
function replay() {
  clearInterval(timer)
  if (step.value === 4) lab.value.reveal()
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

function stopReplay() {
  if (playing.value) {
    clearInterval(timer)
    frame.value = 3
  }
}
watch(step, () => { full.value = false })
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <ArticleLab ref="lab" name="rein" :label="t.label" :stages="[common.question, ...t.stages]" :step="step" :guide="guide"
              :feedback="feedback" :replaying="step === 4" :footnote="t.footnote"
              @reset="reset" @collapse="stopReplay">
    <ReinDiagram :copy="t.diagram" v-model:full="full" :position="position" :editable="step === 1" :result="result"
                 :clearance="minGap" :previous="fixed ? draft : null" :tone="feedback.tone"
                 @move="manual = $event" />

    <div v-if="step === 2" class="comparison appear">
      <div class="switcher" role="group" :aria-label="t.compareLabel" :class="{ second: !compareOriginal }">
        <button type="button" :aria-pressed="compareOriginal" @click="compareOriginal = true">{{ t.yours }}</button>
        <button type="button" :aria-pressed="!compareOriginal" @click="compareOriginal = false">{{ t.theirs }}</button>
      </div>
    </div>
    <div v-if="step === 3" class="rules appear">
      <div class="cases">
        <span>{{ t.draft }}</span>
        <div class="switcher" role="group" :aria-label="t.draft" :class="{ second: draft === overflowDraft }">
          <button type="button" :aria-pressed="draft === tightDraft" @click="draft = tightDraft">{{ t.tightDraft }}</button>
          <button type="button" :aria-pressed="draft === overflowDraft" @click="draft = overflowDraft">{{ t.overflow }}</button>
        </div>
      </div>
      <label class="minimum">{{ t.minimum }}
        <input v-model.number="minGap" type="range" min="2" max="12" :style="{ '--fill': (minGap - 2) * 10 + '%' }" />
        <output>{{ t.units(minGap) }}</output>
      </label>
      <div class="choices">
        <label><input v-model="bounds" type="checkbox" />{{ t.bounds }}</label>
        <label><input v-model="hints" type="checkbox" />{{ t.hints }}</label>
      </div>
    </div>
    <div v-if="step === 4" class="history appear" :aria-label="t.history">
      <span v-for="(item, i) in history" :key="item" :class="{ reached: frame >= i }" :aria-hidden="frame < i">
        <span v-if="i" class="vpi-arrow-right" aria-hidden="true" />{{ item }}
      </span>
      <button :disabled="playing" type="button" @click="replay">{{ t.replay }}</button>
    </div>

    <template #actions="{ resume }">
      <button v-if="step === 1" type="button" :class="result.ok ? 'primary' : 'example'" @click="advance">
        {{ result.ok ? t.simulateDraft : t.example }}<span class="vpi-arrow-right" aria-hidden="true" />
      </button>
      <button v-else-if="step === 2" type="button" class="primary" @click="step = 3">{{ t.setup }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      <button v-else-if="step === 3" type="button" class="primary" @click="replay">{{ t.resubmit }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      <template v-else-if="!playing">
        <button type="button" @click="step = 3">{{ t.rules }}</button>
        <button v-if="corrected" type="button" class="primary" @click="resume">{{ common.resume }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
        <button v-else type="button" class="primary" @click="repairRule">{{ !check.ok ? t.addHints : check.outside ? t.addBounds : t.restore }}<span class="vpi-arrow-right" aria-hidden="true" /></button>
      </template>
    </template>
    <template #source>
      <a href="https://github.com/deusyu/harness-engineering/pull/33" target="_blank" rel="noreferrer">{{ t.source }}</a>
    </template>
  </ArticleLab>
</template>
<style scoped src="./rein-lab.css"></style>
