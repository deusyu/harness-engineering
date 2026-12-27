<script setup>
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import { editions } from '../editions.mjs'

const { localeIndex, frontmatter, hash } = useData()
const route = useRoute()
const menu = ref(null)
const current = computed(() => editions[localeIndex.value])
const paths = computed(() => frontmatter.value.editionPaths ?? {})
const query = ref('')
const openLab = ref('')
function syncLab() {
  // The phone menu is at the top of the article. A reader may have scrolled
  // away from the expanded lab to reach it, without a fragment in the URL.
  const toggle = document.querySelector('.article-lab .lab-toggle[aria-expanded="true"]')
  openLab.value = toggle ? '#' + toggle.closest('.article-lab').id : ''
}
function destination(key) {
  // Heading slugs are language-specific. Only explicit, shared IDs survive a switch.
  const fragment = openLab.value || hash.value
  const shared = paths.value[key] && frontmatter.value.sharedAnchors?.includes(fragment)
  const anchor = key === localeIndex.value || shared ? fragment : ''
  return (paths.value[key] ?? editions[key].home) + query.value + anchor
}
function close() { menu.value.open = false }
function dismiss(event) {
  if (!menu.value.contains(event.target)) close()
}
function choose(lang) {
  try { localStorage.setItem('he:language', lang) } catch {}
  close()
}
function refresh() {
  openLab.value = ''
  query.value = location.search
  close()
}
onMounted(() => {
  refresh()
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', dismiss)
  document.removeEventListener('focusin', dismiss)
})
watch(() => route.path, refresh)
</script>

<template>
  <details ref="menu" class="he-language" @keydown.esc="close(); menu.querySelector('summary').focus()">
    <summary @click="syncLab" :aria-label="current.switchLabel + ' · ' + current.name">
      <span class="vpi-languages" aria-hidden="true"></span>
      <span class="current-language">{{ current.name }}</span>
    </summary>
    <nav :aria-label="current.switchLabel">
      <a v-for="(edition, key) in editions" :key="key"
         :lang="edition.lang" :hreflang="edition.lang" :aria-current="localeIndex === key ? 'page' : undefined"
         :href="destination(key)" target="_self" @click="choose(edition.lang)">
        {{ edition.name }}
        <span v-if="key === localeIndex" aria-hidden="true">✓</span>
        <small v-else-if="!paths[key]" :lang="current.lang">{{ current.homeLabel }} ↗</small>
      </a>
    </nav>
  </details>
</template>

<style>
.he-language { position: relative; }
.he-language summary, .he-language a {
  display: flex;
  align-items: center;
  min-height: var(--touch);
  font-size: var(--type-14);
  color: var(--he-ink-2);
}
.he-language summary {
  cursor: pointer;
  list-style: none;
  gap: var(--space-6);
  justify-content: center;
  min-width: var(--touch);
}
.he-language summary::-webkit-details-marker { display: none; }
.he-language .vpi-languages { font-size: var(--type-18); }
.he-language nav {
  position: absolute;
  right: 0;
  padding: var(--space-6);
  background: var(--he-paper);
  border: 1px solid var(--he-hairline);
  border-radius: var(--corner-block);
  box-shadow: 0 8px 24px var(--he-hairline-soft);
}
.he-language a { justify-content: space-between; gap: var(--space-24); padding-inline: var(--space-12); }
.he-language a small { font-size: var(--type-12); color: var(--quiet); }
.he-language a[aria-current], .he-language summary:hover { color: var(--he-rein); }
.he-language a:hover { background: var(--tint); }
@media (max-width: 1279px) {
  .he-language .current-language { display: none; }
}
@media (min-width: 1280px) {
  .he-language { margin-inline: var(--space-12); }
}
</style>
