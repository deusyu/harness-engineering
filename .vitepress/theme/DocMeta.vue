<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'

const { page, frontmatter } = useData()

const SECTION_LABELS = {
  concepts: '概念 · CONCEPTS',
  thinking: '思考 · THINKING',
  practice: '实践 · PRACTICE',
  feedback: '反馈 · FEEDBACK',
  works: '作品 · WORKS',
  tools: '工具 · TOOLS',
  prompts: '提示词 · PROMPTS',
  references: '资料库 · REFERENCES',
}

const crumb = computed(() => {
  const top = page.value.relativePath.split('/')[0]
  return SECTION_LABELS[top] ?? null
})

const num = computed(() => {
  const m = page.value.relativePath.match(/(?:^|\/)(\d+)-[^/]*\.md$/)
  return m ? m[1] : null
})

// Keep the archive month identical on the build host and in the browser.
const month = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
})
const updated = computed(() => page.value.lastUpdated ? month.format(page.value.lastUpdated) : null)
</script>

<template>
  <div v-if="crumb" class="ha-docmeta">
    <span class="ha-crumb-root">档案</span>
    <span class="ha-crumb-sep">·</span>
    <span>{{ crumb }}</span>
    <template v-if="num">
      <span class="ha-crumb-sep">·</span>
      <span class="ha-crumb-num">{{ num }}</span>
    </template>
    <span class="ha-docmeta-right">
      <span v-if="frontmatter.haReadingTime">约 {{ frontmatter.haReadingTime }} 分钟</span>
      <span v-if="updated">最近更新 {{ updated }}</span>
    </span>
  </div>
</template>
