<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import DocMeta from './DocMeta.vue'

const route = useRoute()

// URL overrides from shared links apply only to that article. Only a reader's
// explicit button press updates their saved preference.
function useReadingPreference(name: string, attribute: string, on: string, off: string) {
  const key = `he:${name}`
  const active = ref(false)

  function apply(enabled: boolean) {
    active.value = enabled
    document.documentElement.toggleAttribute(attribute, enabled)
  }

  function restore() {
    const override = new URLSearchParams(location.search).get(name)
    if (override === on || override === off) {
      apply(override === on)
      return
    }
    try {
      apply(localStorage.getItem(key) === on)
    } catch {
      // Storage may be disabled. Keep the current setting across article links.
      apply(active.value)
    }
  }

  function select(enabled: boolean) {
    apply(enabled)
    try {
      localStorage.setItem(key, enabled ? on : off)
    } catch {
      // A private browsing policy must not prevent a change to this page.
    }
  }

  onMounted(restore)
  watch(() => route.path, restore)
  onBeforeUnmount(() => document.documentElement.removeAttribute(attribute))
  return { active, select }
}

const { active: serif, select: setSerif } = useReadingPreference('font', 'data-book-body', 'serif', 'sans')
const { active: focused, select: setFocus } = useReadingPreference('focus', 'data-focus-reading', '1', '0')
</script>

<template>
  <div class="book-progress" aria-hidden="true"></div>
  <div class="book-head">
    <DocMeta />
    <div class="book-tools" role="group" aria-label="阅读设置">
      <button type="button" :aria-pressed="serif" @click="setSerif(true)">宋体</button>
      <button type="button" :aria-pressed="!serif" @click="setSerif(false)">黑体</button>
      <button
        type="button"
        class="book-focus"
        aria-controls="VPSidebarNav"
        :aria-expanded="!focused"
        @click="setFocus(!focused)"
      >
        {{ focused ? '显示目录' : '专注阅读' }}
      </button>
    </div>
  </div>
</template>
