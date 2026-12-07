<script setup>
import { computed, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { decodeData, readProgress, writeProgress } from './data.js'

const props = defineProps({ data: { type: String, required: true } })
const list = decodeData(props.data)
const { page } = useData()

const done = ref([])
const key = computed(() => page.value.relativePath)

onMounted(() => {
  const saved = readProgress(key.value)
  if (saved && Array.isArray(saved.done)) done.value = saved.done.filter((i) => i < list.items.length)
})

function toggle(i) {
  done.value = done.value.includes(i) ? done.value.filter((x) => x !== i) : [...done.value, i].sort()
  writeProgress(key.value, {
    title: page.value.title,
    link: withBase('/' + key.value.replace(/\.md$/, '')),
    total: list.items.length,
    done: done.value,
    updated: new Date().toISOString().slice(0, 10),
  })
}

const allDone = computed(() => done.value.length === list.items.length)
</script>

<template>
  <div class="ha-checklist">
    <p v-if="list.caption" class="ha-checklist-caption" v-html="list.caption" />
    <ul>
      <li v-for="(item, i) in list.items" :key="i" :class="{ done: done.includes(i) }">
        <label>
          <input type="checkbox" :checked="done.includes(i)" @change="toggle(i)" />
          <span v-html="item" />
        </label>
      </li>
    </ul>
    <p class="ha-checklist-count" aria-live="polite">
      已完成 {{ done.length }} / {{ list.items.length }}<span v-if="allDone">，这一讲过关了。</span>
      <span class="ha-checklist-note">进度只保存在这个浏览器里。</span>
    </p>
  </div>
</template>
