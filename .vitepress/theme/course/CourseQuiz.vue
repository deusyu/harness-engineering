<script setup>
import { computed, ref } from 'vue'
import { decodeData } from './data.js'

const props = defineProps({ data: { type: String, required: true } })
const quiz = decodeData(props.data)

const picked = ref([])
const submitted = ref(false)

const correctSet = quiz.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0)
const isRight = computed(
  () => picked.value.length === correctSet.length && correctSet.every((i) => picked.value.includes(i))
)

function choose(i) {
  if (submitted.value) return
  if (quiz.multi) {
    picked.value = picked.value.includes(i) ? picked.value.filter((x) => x !== i) : [...picked.value, i]
  } else {
    picked.value = [i]
    submitted.value = true
  }
}

function reset() {
  picked.value = []
  submitted.value = false
}

function state(i) {
  if (!submitted.value) return picked.value.includes(i) ? 'picked' : ''
  if (quiz.options[i].correct) return 'right'
  return picked.value.includes(i) ? 'wrong' : 'muted'
}
</script>

<template>
  <div class="ha-quiz" role="group" :aria-label="'小测'">
    <p class="ha-quiz-kicker">小测<span v-if="quiz.multi"> · 多选</span></p>
    <p class="ha-quiz-q" v-html="quiz.question" />
    <ul class="ha-quiz-options">
      <li v-for="(o, i) in quiz.options" :key="i" :class="['ha-quiz-option', state(i)]">
        <button
          type="button"
          :aria-pressed="picked.includes(i)"
          :disabled="submitted"
          @click="choose(i)"
        >
          <span class="ha-quiz-mark" aria-hidden="true">{{
            submitted ? (o.correct ? '✓' : picked.includes(i) ? '✗' : '·') : picked.includes(i) ? '●' : '○'
          }}</span>
          <span v-html="o.html" />
        </button>
        <p v-if="submitted" class="ha-quiz-explain" v-html="o.explain" />
      </li>
    </ul>
    <div class="ha-quiz-foot">
      <button v-if="quiz.multi && !submitted" type="button" class="ha-quiz-btn" :disabled="!picked.length" @click="submitted = true">
        提交
      </button>
      <p v-if="submitted" class="ha-quiz-result" aria-live="polite">
        {{ isRight ? '答对了。' : '还差一点，看看每个选项下的解析。' }}
      </p>
      <button v-if="submitted" type="button" class="ha-quiz-btn ghost" @click="reset">重做</button>
    </div>
  </div>
</template>
