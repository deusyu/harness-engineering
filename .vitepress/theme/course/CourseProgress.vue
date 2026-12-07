<script setup>
import { onMounted, ref } from 'vue'
import { decodeData, STORAGE_PREFIX } from './data.js'

const props = defineProps({ data: { type: String, required: true } })
const block = decodeData(props.data)
const rows = ref(null)

function load() {
  const out = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (!k || !k.startsWith(STORAGE_PREFIX)) continue
      const v = JSON.parse(localStorage.getItem(k) || 'null')
      if (v && v.total) out.push({ key: k, ...v })
    }
  } catch {
    // 存储不可用时当作没有记录
  }
  rows.value = out.sort((a, b) => a.key.localeCompare(b.key))
}

function clearAll() {
  for (const r of rows.value || []) localStorage.removeItem(r.key)
  load()
}

onMounted(load)
</script>

<template>
  <div class="ha-progress">
    <p v-if="block.caption" class="ha-progress-caption" v-html="block.caption" />
    <p v-if="rows === null" class="ha-progress-empty">正在读取进度……</p>
    <p v-else-if="!rows.length" class="ha-progress-empty">还没有记录。勾选每讲末尾的自检清单后，进度会出现在这里。</p>
    <ul v-else>
      <li v-for="r in rows" :key="r.key">
        <a :href="r.link">{{ r.title }}</a>
        <span class="ha-progress-bar" aria-hidden="true"><span :style="{ width: (100 * r.done.length) / r.total + '%' }" /></span>
        <span class="ha-progress-num">{{ r.done.length }} / {{ r.total }}</span>
      </li>
    </ul>
    <button v-if="rows && rows.length" type="button" class="ha-quiz-btn ghost" @click="clearAll">清除进度</button>
  </div>
</template>
