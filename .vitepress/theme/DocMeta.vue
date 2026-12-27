<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import { copy } from '../edition-copy.mjs'

const { page, frontmatter, localeIndex } = useData()
const edition = computed(() => copy[localeIndex.value])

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
  const [top, section] = page.value.relativePath.split('/')
  return edition.value?.[section] ?? SECTION_LABELS[top] ?? null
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
    <template v-if="!edition">
      <span class="ha-crumb-root">档案</span>
      <span class="ha-crumb-sep">·</span>
    </template>
    <span>{{ crumb }}</span>
    <template v-if="num">
      <span class="ha-crumb-sep">·</span>
      <span class="ha-crumb-num">{{ num }}</span>
    </template>
    <span class="ha-docmeta-right">
      <span v-if="frontmatter.haReadingTime">{{ (edition?.time ?? '约 {n} 分钟').replace('{n}', frontmatter.haReadingTime) }}</span>
      <span v-if="updated">{{ edition?.updated ?? '最近更新' }} {{ updated }}</span>
    </span>
  </div>
</template>
