<script setup>
import { useData } from 'vitepress'
import { c10Copy } from './copy.mjs'
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { createProductDemo } from './player.mjs'
import { mountGuard } from './motion.mjs'
import './guard.css'

const { localeIndex } = useData()
const t = computed(() => c10Copy[localeIndex.value])
const root = ref(null)
let dispose
onMounted(() => { dispose = mountGuard(root.value, createProductDemo) })
onBeforeUnmount(() => dispose?.())
</script>

<template>
  <section ref="root" id="c10" class="c10-demo" :aria-label="t.label">
    <p class="c10-access">{{ t.summary }}</p>
    <div class="c10-heading">
      <h3><em>C10</em>{{ t.title }}</h3>
      <nav data-controls hidden :aria-label="t.controls">
        <button type="button" data-toggle :data-play="t.play" :data-pause="t.pause" :aria-label="t.play">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 2.5 13 8 4 13.5Z"/><path d="M5 3v10m6-10v10"/>
          </svg>
        </button>
        <button v-for="step of t.steps" :key="step" data-step type="button">{{ step }}</button>
      </nav>
    </div>
    <div class="c10-story" data-surface>
      <article class="c10-paper" :aria-label="t.article">
        <div class="c10-article-header">
          <h4>{{ t.heading }}</h4><span>{{ t.excerpt }}</span>
        </div>
        <p>{{ t.body }}</p>
        <div class="c10-figure" aria-hidden="true">
          <div class="c10-empty">
            <svg viewBox="0 0 48 36" width="48" height="36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M25 3H7Q4 3 4 6V30Q4 33 7 33H41Q44 33 44 30V19"/>
              <path d="M30 3h2m5 0h2m4 1 1 2m0 5v2" opacity=".6"/>
              <path d="M4 26Q14 21 23 24T44 25"/>
              <g stroke="none" fill="currentColor">
                <circle cx="14" cy="13" r="3"/>
                <path d="M28.5 11Q26 17 21 20H28.5Z" opacity=".62"/>
                <path d="M30 7Q35 13 37 21L30 20Z"/>
              </g>
            </svg>
            <code>loop.png</code>
          </div>
          <div class="c10-alert-frame"></div>
          <svg class="c10-loop" viewBox="0 0 350 118" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <defs>
              <linearGradient id="c10-water" x2="0" y2="1">
                <stop stop-color="var(--he-rein)"/>
                <stop offset="1" stop-color="var(--he-rein)" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <g fill="url(#c10-water)">
              <path opacity=".10" d="M0 79Q29 74 63 77T151 80Q199 83 237 79T301 77Q325 77 350 73V118H0Z"/>
              <path opacity=".14" d="M0 86Q48 79 103 83T225 86Q305 77 350 81V118H0Z"/>
            </g>
            <g stroke="var(--he-rein)" stroke-width="1.7">
              <path d="M40 60Q175 14 310 60"/>
              <path d="M101 44l-9-3m9 3-7 6M249 44l-7-6m7 6-9 3"/>
              <path d="M310 70C291 113 59 113 40 70l-2 10m2-10 9 5" opacity=".82"/>
            </g>
            <g fill="var(--he-ink)">
              <circle cx="40" cy="60" r="4"/><circle cx="175" cy="37" r="4"/><circle cx="310" cy="60" r="4"/>
            </g>
            <g transform="translate(175 79)">
              <path fill="var(--he-rein)" opacity=".65" d="M-2-26Q-5-14-17-5L-2-6Z"/>
              <path fill="var(--he-rein-strong)" d="M0-34Q11-20 14-5L0-6Z"/>
              <path fill="var(--he-ink)" d="M-22-3Q-2-1 19-3L15 2Q-3 4-16 2Z"/>
              <path stroke="var(--he-rein)" opacity=".5" stroke-width="1.2" d="M-33 3h10m5 3H9m7-2h12m-39 5H4"/>
            </g>
            <g fill="var(--he-ink)" text-anchor="middle" font-family="var(--he-serif)" font-size="18" font-weight="600">
              <text x="40" y="44">{{ t.loop[0] }}</text><text x="175" y="21">{{ t.loop[1] }}</text><text x="310" y="44">{{ t.loop[2] }}</text>
            </g>
          </svg>
        </div>
        <div class="c10-caption">{{ t.caption }}</div>
      </article>

      <aside class="c10-margin" :aria-label="t.results">
        <div class="c10-entry c10-initial">
          <span class="c10-index"><i>01</i>{{ t.before }}</span>
          <h4>{{ t.ready }}</h4>
          <p>{{ t.missing }}</p>
          <button type="button" class="c10-action c10-submit" data-forward="1" :aria-label="t.submitLabel">
            {{ t.submit }}
            <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 9h14m-6-6 6 6-6 6"/></svg>
          </button>
        </div>
        <div class="c10-entry c10-blocked" aria-hidden="true">
          <span class="c10-index"><i>02</i>{{ t.check }}</span>
          <h4>{{ t.blocked }}</h4>
          <p>{{ t.notFound }}</p>
          <code class="c10-path">works/imgs/<strong>loop.png</strong></code>
          <button type="button" class="c10-action c10-repair" data-forward="2" :aria-label="t.repairLabel">
            {{ t.repair }}
            <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 9h14m-6-6 6 6-6 6"/></svg>
          </button>
        </div>
        <div class="c10-entry c10-fixing" aria-hidden="true">
          <span class="c10-index"><i>03</i>{{ t.maintainer }}</span>
          <h4>{{ t.fixing }}</h4>
          <p>{{ t.folder }} <code>works/imgs/</code></p>
          <div class="c10-file-source"></div>
        </div>
        <div class="c10-entry c10-success" aria-hidden="true">
          <span class="c10-index"><i>03</i>{{ t.restored }}</span>
          <h4>{{ t.passed }}</h4>
          <p>{{ t.success }}</p>
          <div class="c10-proof">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 12.5 9 18 20 6"/>
            </svg><code>loop.png</code>
          </div>
        </div>
      </aside>
      <span class="c10-leader" aria-hidden="true"></span>
      <div class="c10-file" aria-hidden="true">
        <svg viewBox="0 0 48 36" width="24" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M7 3H41Q44 3 44 6V30Q44 33 41 33H7Q4 33 4 30V6Q4 3 7 3Z"/>
          <path d="M4 26Q14 21 23 24T44 25"/>
          <g stroke="none" fill="currentColor">
            <circle cx="14" cy="13" r="3"/>
            <path d="M28.5 11Q26 17 21 20H28.5Z" opacity=".62"/>
            <path d="M30 7Q35 13 37 21L30 20Z"/>
          </g>
        </svg>
        loop.png
      </div>
      <svg class="c10-pointer" width="22" height="26" viewBox="0 0 27 32" aria-hidden="true">
        <path d="M2 2 24 18 14 19 19 28 14 30 9 21 2 28Z" stroke="var(--he-paper)" stroke-width="1.8" stroke-linejoin="round" fill="var(--he-ink)"/>
      </svg>
    </div>
    <p class="c10-baseline"><code>pre-commit</code>{{ t.hook }}</p>
  </section>
</template>
