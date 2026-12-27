<script setup>
import { computed, ref } from 'vue'
import ArticleLab from './ArticleLab.vue'
import { useLabCopy } from './lab-i18n.mjs'
import copy from './labs/glossary.mjs'

const { t, common, localLink } = useLabCopy('glossary', copy)
const drafts = [
  { modal: 'must not', test: 'a canceled test' },
  { modal: 'need not', test: 'a timed-out test' },
]
const step = ref(1)
const rule = ref(false)
// 术语规则只替换译名。返回或撤销规则时保留读者对第二段的修订。
const corrected = ref(false)
const parts = computed(() => drafts.map((_, i) => t.value.parts(i, rule.value)))
const feedback = computed(() => {
  const { same, kept, different, right, wrong } = t.value
  if (step.value === 1 && rule.value) {
    return { status: same[0], message: corrected.value ? kept : same[1], tone: 'pass' }
  }
  const ok = step.value === 2 && corrected.value
  const [status, message] = step.value === 1 ? different : ok ? right : wrong
  return { status, message, tone: ok ? 'pass' : 'warn' }
})

function reset() {
  step.value = 1
  rule.value = corrected.value = false
}
</script>

<template>
  <ArticleLab name="glossary" :label="t.label" :stages="[common.question, ...t.stages]" :step="step" :guide="t.guides[step - 1]"
              :feedback="feedback" :footnote="t.footnote" @reset="reset">
    <div class="sheet">
      <div v-for="(draft, index) in drafts" :key="draft.modal" class="passage">
        <span class="number">0{{ index + 1 }}</span>
        <div>
          <div class="original" lang="en">
            The <span :class="{ focus: step === 1 }">harness</span> <span :class="{ focus: step === 2 }">{{ draft.modal }}</span> retry {{ draft.test }}.
          </div>
          <div class="translation">
            {{ parts[index][0] }}<span :class="{ focus: step === 1 }">{{ rule ? t.term : t.terms[index] }}</span>{{ parts[index][1] }}<span :class="{ focus: step === 2 }">{{ t.options[index && corrected ? 1 : 0] }}</span>{{ parts[index][2] }}
          </div>
        </div>
      </div>
      <div v-if="step === 1" class="summary">
        <span>{{ t.glossary }}</span>
        <span class="mapping">{{ rule ? 'harness → ' + t.term : t.missing }}</span>
      </div>
      <div v-else class="summary">
        <span>{{ t.retry }}</span>
        <span class="verdict">
          <span>{{ t.sourceAllows }}</span>
          <span :class="{ warn: !corrected }">{{ corrected ? t.allows : t.forbids }}</span>
        </span>
      </div>
    </div>
    <div v-if="step === 2" class="choices appear">
      <span>{{ t.choice }}</span>
      <div class="switcher" role="group" :aria-label="t.choiceLabel" :class="{ second: corrected }">
        <button v-for="(option, i) in t.options" :key="option" type="button"
                :aria-pressed="corrected === (i === 1)" @click="corrected = i === 1">{{ option }}</button>
      </div>
    </div>
    <template #actions="{ resume }">
      <template v-if="step === 1">
        <button type="button" :class="{ primary: !rule }" @click="rule = !rule">
          {{ rule ? t.undo : t.apply }}<span v-if="!rule" class="vpi-arrow-right" aria-hidden="true" />
        </button>
        <button v-if="rule" type="button" class="primary" @click="step = 2">
          {{ t.try }}<span class="vpi-arrow-right" aria-hidden="true" />
        </button>
      </template>
      <template v-else>
        <button type="button" @click="step = 1">{{ t.back }}</button>
        <button v-if="corrected" type="button" class="primary" @click="resume">
          {{ common.resume }}<span class="vpi-arrow-right" aria-hidden="true" />
        </button>
      </template>
    </template>
    <template #source>
      <a :href="localLink('/concepts/02-mechanical-enforcement#rein-lab')">{{ t.source }}</a>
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
@container lab (width < 400px) {
  .choices .switcher button { padding-inline: var(--space-6); }
}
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
