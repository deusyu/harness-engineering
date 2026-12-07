<script setup>
import { computed, ref } from 'vue'
import { decodeData } from './data.js'

const props = defineProps({ data: { type: String, required: true } })
const game = decodeData(props.data)

// 2×2：行 = 前馈 / 反馈，列 = 计算性 / 推理性。顺序与 course-blocks.mjs 的 QUADRANTS 一致。
const ROWS = [
  { key: '前馈', hint: '行动前引导' },
  { key: '反馈', hint: '行动后检查' },
]
const COLS = [
  { key: '计算性', hint: '确定的脚本' },
  { key: '推理性', hint: '靠模型判断' },
]

const placed = ref({}) // card id -> quadrant
const selected = ref(null)
const misses = ref(0)
const feedback = ref(null) // { ok, html }

const pool = computed(() => game.cards.filter((c) => !(c.id in placed.value)))
const finished = computed(() => pool.value.length === 0)
const inCell = (q) => game.cards.filter((c) => placed.value[c.id] === q)

function pick(id) {
  selected.value = selected.value === id ? null : id
}

function drop(q, id = selected.value) {
  if (id === null || id === undefined) return
  const card = game.cards.find((c) => c.id === id)
  if (!card || card.id in placed.value) return
  if (card.answer === q) {
    placed.value = { ...placed.value, [card.id]: q }
    feedback.value = { ok: true, html: `放对了：${card.explain}` }
  } else {
    misses.value += 1
    feedback.value = { ok: false, html: `不在「${q}」。提示：${card.explain}` }
  }
  selected.value = null
}

function onDragStart(e, id) {
  e.dataTransfer.setData('text/plain', String(id))
  selected.value = id
}

function onDrop(e, q) {
  const id = Number(e.dataTransfer.getData('text/plain'))
  drop(q, Number.isNaN(id) ? selected.value : id)
}

function reset() {
  placed.value = {}
  selected.value = null
  misses.value = 0
  feedback.value = null
}
</script>

<template>
  <div class="ha-sort">
    <p class="ha-quiz-kicker">小游戏</p>
    <p class="ha-sort-title" v-html="game.title" />
    <p class="ha-sort-howto">先点一张卡片，再点它该去的格子；电脑上也可以直接拖过去。</p>

    <div class="ha-sort-pool" role="group" aria-label="待分拣的卡片">
      <button
        v-for="c in pool"
        :key="c.id"
        type="button"
        draggable="true"
        :class="['ha-sort-card', { selected: selected === c.id }]"
        :aria-pressed="selected === c.id"
        @click="pick(c.id)"
        @dragstart="onDragStart($event, c.id)"
        v-html="c.html"
      />
      <p v-if="finished" class="ha-sort-done">全部放对了，一共试错 {{ misses }} 次。</p>
    </div>

    <div class="ha-sort-grid">
      <span />
      <span v-for="col in COLS" :key="col.key" class="ha-sort-axis">{{ col.key }}<small>{{ col.hint }}</small></span>
      <template v-for="row in ROWS" :key="row.key">
        <span class="ha-sort-axis row">{{ row.key }}<small>{{ row.hint }}</small></span>
        <button
          v-for="col in COLS"
          :key="row.key + col.key"
          type="button"
          :class="['ha-sort-cell', { armed: selected !== null }]"
          :aria-label="`放进「${row.key}·${col.key}」`"
          @click="drop(`${row.key}·${col.key}`)"
          @dragover.prevent
          @drop.prevent="onDrop($event, `${row.key}·${col.key}`)"
        >
          <span v-for="c in inCell(`${row.key}·${col.key}`)" :key="c.id" class="ha-sort-card placed" v-html="c.html" />
        </button>
      </template>
    </div>

    <p v-if="feedback" :class="['ha-sort-feedback', feedback.ok ? 'ok' : 'bad']" aria-live="polite" v-html="feedback.html" />
    <button v-if="Object.keys(placed).length" type="button" class="ha-quiz-btn ghost" @click="reset">重来</button>
  </div>
</template>
