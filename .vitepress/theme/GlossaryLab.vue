<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'

const stages = ['术语统一了，意思就对了吗？', '超时后能重试吗？']
const drafts = [
  { term: '框架', modal: 'must not', test: 'a canceled test', description: '已取消的测试' },
  { term: '工具链', modal: 'need not', test: 'a timed-out test', description: '超时的测试' },
]
const step = ref(1)
const rule = ref(false)
// 术语规则只替换译名。返回或撤销规则时保留读者对第二段的修订。
const wording = ref('不得')
const corrected = computed(() => wording.value === '不必')
const guide = computed(() => step.value === 1
  ? '两个智能体分译一份测试规范。试着用术语表统一 harness 的译法。'
  : '假设 Harness 重试了超时的测试。切换第二段的译法，对照原文看看这次重试是否合规。')
const feedback = computed(() => {
  if (step.value === 1) {
    if (!rule.value) return { status: '译名不同', message: '「框架」和「工具链」指的是同一个 harness。', tone: 'warn' }
    return {
      status: '术语一致',
      message: corrected.value ? '第二段保留了你修订的「不必」。' : '两处都写作 Harness。两段都禁止重试吗？',
      tone: 'pass',
    }
  }
  if (!corrected.value) return { status: '原意有偏差', message: '「不得」把第二段的可选操作译成了禁令。', tone: 'warn' }
  return { status: '原意一致', message: 'must not 是「不得」，need not 是「不必」。术语表只核对了译名。', tone: 'pass' }
})

function reset() {
  step.value = 1
  rule.value = false
  wording.value = '不得'
}
</script>

<template>
  <ArticleLab name="glossary" label="译文校验" :stages="stages" :step="step" :guide="guide"
              :feedback="feedback" footnote="自拟译例 · 本地比对" @reset="reset">
    <div class="sheet">
      <div v-for="(draft, index) in drafts" :key="draft.modal" class="passage">
        <span class="number">0{{ index + 1 }}</span>
        <div>
          <div class="original" lang="en">
            The <span :class="{ focus: step === 1 }">harness</span> <span :class="{ focus: step === 2 }">{{ draft.modal }}</span> retry {{ draft.test }}.
          </div>
          <div class="translation">
            <span :class="{ focus: step === 1 }">{{ rule ? 'Harness' : draft.term }}</span>{{ rule ? ' ' : '' }}<span :class="{ focus: step === 2 }">{{ index === 0 ? '不得' : wording }}</span>重试{{ draft.description }}。
          </div>
        </div>
      </div>
      <div v-if="step === 1" class="summary">
        <span>共享术语表</span>
        <span class="mapping">{{ rule ? 'harness → Harness' : '尚未收录 harness' }}</span>
      </div>
      <div v-else class="summary">
        <span>超时后重试</span>
        <span class="verdict">
          <span>原文允许</span>
          <span :class="{ warn: !corrected }">{{ corrected ? '译文允许' : '译文禁止' }}</span>
        </span>
      </div>
    </div>
    <div v-if="step === 2" class="choices appear">
      <span>第二段的译法</span>
      <div class="switcher" role="group" aria-label="第二段 need not 的译法" :class="{ second: corrected }">
        <button v-for="option in ['不得', '不必']" :key="option" type="button"
                :aria-pressed="wording === option" @click="wording = option">{{ option }}</button>
      </div>
    </div>
    <template #actions="{ resume }">
      <template v-if="step === 1">
        <button type="button" :class="{ primary: !rule }" @click="rule = !rule">
          {{ rule ? '撤销规则' : '统一为 Harness' }}<span v-if="!rule" class="vpi-arrow-right" aria-hidden="true" />
        </button>
        <button v-if="rule" type="button" class="primary" @click="step = 2">
          模拟重试<span class="vpi-arrow-right" aria-hidden="true" />
        </button>
      </template>
      <template v-else>
        <button type="button" @click="step = 1">返回术语表</button>
        <button v-if="corrected" type="button" class="primary" @click="resume">
          继续阅读<span class="vpi-arrow-right" aria-hidden="true" />
        </button>
      </template>
    </template>
    <template #source>
      <a href="/concepts/02-mechanical-enforcement#rein-lab">缰绳图实验</a>
    </template>
  </ArticleLab>
</template>

<style scoped>
.sheet {
  padding: var(--space-4) var(--space-20) var(--space-16);
  border-radius: var(--corner-block);
  background: var(--tint);
}
.passage {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  gap: var(--space-8);
  align-items: baseline;
  padding-block: var(--space-12);
  border-bottom: 1px solid var(--he-hairline-soft);
}
.number { font: italic var(--type-15)/1.65 Georgia, serif; color: var(--he-rein-strong); }
.original { font: var(--type-17)/1.65 var(--he-serif); text-wrap: balance; }
.original span { white-space: nowrap; }
.original .focus { border-bottom: 1px solid var(--he-rein); }
.translation { margin-top: var(--space-2); font-family: var(--prose); }
.translation .focus {
  color: var(--he-rein-strong);
  background: var(--he-rein-soft);
  box-shadow: 0 0 0 2px var(--he-rein-soft);
  border-radius: var(--corner-small);
}
.summary, .verdict, .choices { display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-4) var(--space-12); }
.summary { justify-content: space-between; padding-top: var(--space-12); color: var(--quiet); font-size: var(--caption); }
.mapping { color: var(--he-rein-strong); }
.verdict { color: var(--lab-good); }
.warn { color: var(--lab-warning); }
.choices { justify-content: center; padding-top: var(--space-10); font-size: var(--type-14); }
.choices .switcher button { min-width: 56px; }
@container lab (width < 520px) {
  .sheet { padding: var(--space-2) var(--space-12) var(--space-12); }
  .passage { padding-block: var(--space-10); grid-template-columns: 18px minmax(0, 1fr); }
  .original { font-size: var(--type-16); }
  .translation { font-size: var(--type-14); }
  .summary { padding-top: var(--space-10); }
  .choices { padding-top: var(--space-6); }
}
@container lab (width < 360px) {
  .summary, .verdict { font-size: var(--type-12); column-gap: var(--space-10); }
  .number { font-size: var(--type-13); }
}
</style>
