<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import { copy } from '../edition-copy.mjs'
import sail from './sail.webp'

const { localeIndex, frontmatter } = useData()
const t = computed(() => copy[localeIndex.value])
const labs = computed(() => frontmatter.value.entries.flatMap(item => item.lab ?? []))
</script>

<template>
  <div class="ha edition">
    <section class="ha-hero">
      <h1 class="ha-title">
        <span class="ha-kicker ha-reveal ha-d0">Harness Engineering</span>
        <span class="ha-title-main ha-reveal ha-d1"><span
          v-for="part in t.heading.split(/(?<=、)/)" :key="part"
        >{{ part }}</span></span>
      </h1>
      <p class="ha-lede ha-reveal ha-d2">{{ t.intro }}</p>
      <div class="ha-entry ha-reveal ha-d3">
        <a class="seascape" :href="frontmatter.entries[0].link" :aria-label="frontmatter.entries[0].title">
          <img :src="sail" width="2172" height="724" fetchpriority="high" :alt="t.alt">
        </a>
      </div>
    </section>
    <section class="reading ha-last" aria-labelledby="reading-title">
      <header>
        <h2 id="reading-title">{{ t.contents }}</h2>
        <a href="/#ledger">{{ t.archive }} <span aria-hidden="true">↗</span></a>
      </header>
      <details v-if="labs.length" class="edition-labs">
        <summary>{{ t.labs }} <span>{{ labs.length }}</span><span class="vpi-chevron-down" aria-hidden="true" /></summary>
        <nav :aria-label="t.labs">
          <a v-for="lab in labs" :key="lab.href" :href="lab.href">
            <span>{{ lab.question }}</span><span class="vpi-arrow-right" aria-hidden="true" />
          </a>
        </nav>
      </details>
      <a v-for="item in frontmatter.entries" :key="item.link" :href="item.link" class="reading-row">
        <span class="reading-kind">{{ item.category }}</span>
        <strong>{{ item.title }}</strong>
        <span class="reading-time">{{ t.time.replace('{n}', item.minutes) }}</span>
        <span class="reading-excerpt">{{ item.excerpt }}</span>
      </a>
    </section>
  </div>
</template>

<style>
.edition .ha-title { letter-spacing: .01em; }
.edition .ha-title-main:lang(ja) span { display: inline-block; }
.edition .ha-hero { container-type: inline-size; }
.edition .ha-lede { max-width: 38em; margin-inline: auto; text-wrap: balance; }
.edition .reading-excerpt { text-wrap: pretty; }
.edition .reading-kind { font-variant-numeric: tabular-nums; }
.edition .reading:has(.edition-labs) header { margin-bottom: var(--space-4); }
.edition-labs {
  margin-bottom: var(--space-16);
  color: var(--he-rein-strong);
  font-size: var(--type-14);
  & summary, & a {
    display: flex;
    align-items: center;
    gap: var(--space-8);
    min-height: var(--touch);
    cursor: pointer;
  }
  & summary { width: fit-content; font-weight: 550; list-style: none; }
  & summary::-webkit-details-marker { display: none; }
  & summary span:first-child { font-weight: 400; color: var(--quiet); }
  &[open] .vpi-chevron-down { transform: rotate(-90deg); }
  & nav { display: grid; column-gap: var(--space-32); margin-top: var(--space-4); }
  & a {
    justify-content: space-between;
    padding-block: var(--space-8);
    border-top: 1px solid var(--he-hairline-soft);
    text-wrap: pretty;
  }
  & a:hover span:first-child { text-decoration: underline; text-underline-offset: 4px; }
  & .vpi-arrow-right { flex: none; }
}
@media (min-width: 768px) {
  .edition-labs nav { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .edition .ha-title { font-size: min(var(--type-cover), 5cqw); }
  .edition .reading-row { grid-template-columns: var(--space-80) fit-content(68%) 1fr auto; }
}
@media (max-width: 767px) {
  .edition .reading header { flex-wrap: wrap; gap: var(--space-8); }
}
</style>
