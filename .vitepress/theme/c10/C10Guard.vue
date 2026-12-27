<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createProductDemo } from './player.mjs'
import { mountGuard } from './motion.mjs'
import './guard.css'

const root = ref(null)
let dispose
onMounted(() => { dispose = mountGuard(root.value, createProductDemo) })
onBeforeUnmount(() => dispose?.())
</script>

<template>
  <section ref="root" id="c10" class="c10-demo" aria-label="C10 漏图检查演示">
    <p class="c10-access">此示例已启用提交前检查。译文引用了缺失的 works/imgs/loop.png。C10 拦下提交，维护者补回文件后，复检通过。</p>
    <div class="c10-heading">
      <h3><em>C10</em>漏了一张图，能提交吗？</h3>
      <nav data-controls hidden aria-label="演示控制">
        <button type="button" data-toggle data-play="播放" data-pause="暂停" aria-label="播放">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 2.5 13 8 4 13.5Z"/><path d="M5 3v10m6-10v10"/>
          </svg>
        </button>
        <button v-for="step of ['漏图','拦截','补图']" :key="step" data-step type="button">{{ step }}</button>
      </nav>
    </div>
    <div class="c10-story" data-surface>
      <article class="c10-paper" aria-label="演示译文">
        <div class="c10-article-header">
          <h4>反馈回路</h4><span>译文节选</span>
        </div>
        <p>智能体根据检查结果，修正下一步行动。</p>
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
              <text x="40" y="44">执行</text><text x="175" y="21">检查</text><text x="310" y="44">修正</text>
            </g>
          </svg>
        </div>
        <div class="c10-caption">图 1　执行、检查与修正</div>
      </article>

      <aside class="c10-margin" aria-label="检查结果">
        <div class="c10-entry c10-initial">
          <span class="c10-index"><i>01</i>提交前</span>
          <h4>译文写好了</h4>
          <p>文中引用了图 1，<br>图片却没放进仓库。</p>
          <button type="button" class="c10-action c10-submit" data-forward="1" aria-label="模拟提交译文">
            提交译文
            <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 9h14m-6-6 6 6-6 6"/></svg>
          </button>
        </div>
        <div class="c10-entry c10-blocked" aria-hidden="true">
          <span class="c10-index"><i>02</i>配图检查</span>
          <h4>提交被拦下</h4>
          <p>找不到图片文件</p>
          <code class="c10-path">works/imgs/<strong>loop.png</strong></code>
          <button type="button" class="c10-action c10-repair" data-forward="2" aria-label="模拟维护者补图并复检">
            补回原图
            <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 9h14m-6-6 6 6-6 6"/></svg>
          </button>
        </div>
        <div class="c10-entry c10-fixing" aria-hidden="true">
          <span class="c10-index"><i>03</i>维护者操作</span>
          <h4>补回原图</h4>
          <p>把文件放回 <code>works/imgs/</code></p>
          <div class="c10-file-source"></div>
        </div>
        <div class="c10-entry c10-success" aria-hidden="true">
          <span class="c10-index"><i>03</i>维护者已补图</span>
          <h4>复检通过</h4>
          <p>图 1 已恢复，可以提交了。</p>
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
    <p class="c10-baseline"><code>pre-commit</code>本例已启用提交前检查</p>
  </section>
</template>
