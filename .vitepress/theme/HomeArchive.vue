<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { data } from './home-stats.data.mjs'
import { homeCopy } from './home-copy.mjs'
import sail from './sail.webp'

// 与 config.ts buildEnd 生成的 /index.md 和 llms-full.txt 首页条目共用文案。
const c = homeCopy(data)
const ledger = c.ledgerSection.rows
const concepts = c.conceptsSection.cards
const pillars = c.band.pillars
const phases = c.routeSection.phases
const archive = ref(null)
const cover = ref(null)
const coverFailed = ref(false)

let entrance
onMounted(() => {
  // 静态首屏的图片可能在 Vue 接管前已经返回错误。
  if (cover.value?.complete && !cover.value.naturalWidth) coverFailed.value = true

  // 章节初始始终可见。仅首次进入视口时播放轻微位移动效。
  if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  entrance = new IntersectionObserver((entries, observer) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      target.classList.add('chapter-enter')
      target.addEventListener('animationend', () => target.classList.remove('chapter-enter'), { once: true })
    }
  }, { rootMargin: '0px 0px -24px' })
  archive.value.querySelectorAll('.ha-sec-head, .ha-shift, .ha-grid, .ha-ledger, .ha-band-grid, .ha-route')
    .forEach((el) => entrance.observe(el))
})
onUnmounted(() => entrance?.disconnect())
</script>

<template>
  <div ref="archive" class="ha" lang="zh">
    <section class="ha-hero">
      <h1 class="ha-title">
        <span class="ha-kicker ha-reveal ha-d0"><span class="ha-sr">{{ c.hero.brandPrefix }}</span>{{ c.hero.kicker }}</span><span class="ha-sr">：</span>
        <span class="ha-title-main ha-reveal ha-d1">{{ c.hero.titleLead }}<em>{{ c.hero.titleEm }}</em></span>
      </h1>
      <p class="ha-lede ha-reveal ha-d2">{{ c.hero.ledeLead }} <span>{{ c.hero.ledeTail }}</span></p>
      <div class="ha-entry ha-reveal ha-d3">
        <a class="seascape" :href="c.hero.entry.link" :aria-label="c.hero.entry.text">
          <img v-if="!coverFailed" ref="cover" :src="sail" width="2172" height="724"
               fetchpriority="high" :alt="c.hero.entry.alt" @error="coverFailed = true">

          <!-- 缰绳图的坐标和标签间距由 scripts/verify-rein-labels.mjs 校验。 -->
          <svg class="ha-rein" v-else role="img" viewBox="0 0 960 266" fill="none" :aria-label="c.hero.rein.aria">
            <path d="M60 212 C 250 208, 460 180, 620 136 C 720 108, 800 86, 862 68"
              stroke="var(--he-rein)" stroke-width="3" stroke-linecap="round" />
            <path d="M874 64 l-26 -2 M874 64 l-10 22" stroke="var(--he-rein)" stroke-width="3.5" stroke-linecap="round" />

            <circle cx="60" cy="212" r="7" fill="var(--he-ink)" />
            <text x="78" y="240" class="ha-rein-t">{{ c.hero.rein.start.title }}</text>
            <text x="78" y="258" class="ha-rein-s">{{ c.hero.rein.start.sub }}</text>

            <circle cx="330" cy="192" r="4.5" fill="var(--he-rein)" />
            <text x="339" y="214" class="ha-rein-s">{{ c.hero.rein.milestones[0] }}</text>

            <circle cx="540" cy="156" r="4.5" fill="var(--he-rein)" />
            <text x="549" y="178" class="ha-rein-s">{{ c.hero.rein.milestones[1] }}</text>

            <circle cx="700" cy="114" r="4.5" fill="var(--he-rein)" />
            <text x="709" y="136" class="ha-rein-s">{{ c.hero.rein.milestones[2] }}</text>

            <text x="826" y="28" class="ha-rein-t ha-rein-end">{{ c.hero.rein.end.title }}</text>
            <text x="826" y="46" class="ha-rein-s">{{ c.hero.rein.end.sub }}</text>
          </svg>
        </a>
      </div>
    </section>

    <section class="reading" aria-labelledby="reading-title">
      <header>
        <h2 id="reading-title">{{ c.reading.title }}</h2>
        <a :href="c.reading.archive.link">{{ c.reading.archive.text }} <span aria-hidden="true">↗</span></a>
      </header>
      <a v-for="item in c.reading.items" :key="item.href" :href="item.href" class="reading-row">
        <span class="reading-kind">{{ item.category }}</span>
        <strong>{{ item.title }}</strong>
        <span class="reading-time">
          {{ item.detail }}<span v-if="item.action" class="reading-arrow" aria-hidden="true">→</span>
        </span>
        <span class="reading-excerpt">{{ item.excerpt }}</span>
      </a>
    </section>
    <div id="chapters" aria-hidden="true"></div>

    <!-- § 01 一句话理解 -->
    <section class="ha-sec">
      <header class="ha-sec-head">
        <h2 class="ha-sec-title"><span class="ha-sec-num">§ 01</span>{{ c.shift.title }}</h2>
        <span class="ha-sec-en">{{ c.shift.en }}</span>
      </header>
      <p class="ha-shift-note">
        <span>{{ c.shift.noteLead }}<em>{{ c.shift.noteEm }}</em>，</span><span>{{ c.shift.noteTail }}</span>
      </p>
      <div class="ha-shift">
        <div v-for="column in c.shift.columns" :key="column.label" class="ha-shift-column">
          <h3>{{ column.label }}</h3>
          <ol role="list">
            <li v-for="(step, i) in column.steps" :key="step">
              <span v-if="i" class="ha-shift-arrow" aria-hidden="true">→</span>
              <span>{{ step }}</span>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- § 02 六大核心概念 -->
    <section class="ha-sec">
      <header class="ha-sec-head">
        <h2 class="ha-sec-title"><span class="ha-sec-num">§ 02</span>{{ c.conceptsSection.title }}</h2>
        <span class="ha-sec-en">{{ c.conceptsSection.en }}</span>
      </header>
      <p class="ha-sec-intro">{{ c.conceptsSection.intro }}</p>
      <div class="ha-grid">
        <a v-for="c in concepts" :key="c.num" class="ha-card" :href="c.link">
          <span class="ha-card-num">{{ c.num }}</span>
          <span class="ha-card-title">{{ c.title }}</span>
          <span class="ha-card-desc">{{ c.desc }}</span>
          <span class="ha-card-arrow" aria-hidden="true">→</span>
        </a>
      </div>
    </section>

    <!-- § 03 档案总目 -->
    <section class="ha-sec" id="ledger">
      <header class="ha-sec-head">
        <h2 class="ha-sec-title"><span class="ha-sec-num">§ 03</span>{{ c.ledgerSection.title }}</h2>
        <span class="ha-sec-en">{{ c.ledgerSection.en }}</span>
      </header>
      <p class="ha-sec-intro">{{ c.ledgerSection.intro }}</p>
      <div class="ha-ledger">
        <a v-for="row in ledger" :key="row.title" class="ha-ledger-row" :href="row.link">
          <span class="ha-ledger-main">
            <span class="ha-ledger-title">{{ row.title }}</span>
            <span class="ha-ledger-sub">{{ row.sub }}</span>
          </span>
          <span class="ha-ledger-value" :class="{ 'ha-ledger-hot': row.accent }">{{ row.value }}</span>
          <span class="ha-ledger-unit">{{ row.unit }}</span>
        </a>
      </div>
    </section>

    <!-- § 04 仓库即 harness · 自我指涉 -->
    <section class="ha-band">
      <div class="ha-band-in">
        <header class="ha-sec-head">
          <h2 class="ha-sec-title ha-band-heading"><span class="ha-sec-num">§ 04</span>{{ c.band.title }}</h2>
          <span class="ha-sec-en">{{ c.band.en }}</span>
        </header>
        <p class="ha-band-title">{{ c.band.leadLead }}<em>{{ c.band.leadEm }}</em>{{ c.band.leadTail }}</p>
        <div class="ha-band-grid">
          <div v-for="p in pillars" :key="p.tag" class="ha-band-card">
            <span class="ha-band-tag">{{ p.tag }}</span>
            <span class="ha-band-card-title">{{ p.title }}</span>
            <span class="ha-band-card-desc">{{ p.desc }}</span>
          </div>
        </div>
        <p class="ha-band-note">
          {{ c.band.noteLead }}<a :href="c.band.noteLink">{{ c.band.noteLinkText }}</a>{{ c.band.noteTail }}
        </p>
      </div>
    </section>

    <!-- § 05 从哪里开始 -->
    <section class="ha-sec ha-last">
      <header class="ha-sec-head">
        <h2 class="ha-sec-title"><span class="ha-sec-num">§ 05</span>{{ c.routeSection.title }}</h2>
        <span class="ha-sec-en">{{ c.routeSection.en }}</span>
      </header>
      <div class="ha-route">
        <a v-for="p in phases" :key="p.n" class="ha-phase" :href="p.link">
          <span class="ha-phase-n" :class="{ 'ha-phase-n-filled': p.last }">{{ p.n }}</span>
          <span class="ha-phase-body">
            <span class="ha-phase-meta">PHASE {{ p.n }} · {{ p.meta }}</span>
            <span class="ha-phase-title">{{ p.title }}</span>
            <span class="ha-phase-desc">{{ p.desc }}</span>
          </span>
        </a>
      </div>
    </section>
  </div>
</template>

<style>
/* 视觉隐藏、保留给读屏与纯文本提取：两行 h1 读作一句「品牌：标语」。 */
.ha-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.ha-rein {
  display: block;
  width: 100%;
  height: auto;
}

/* 底色描边兜底：即便字体回退导致字宽变化，曲线也只会从字后穿过、不压字。
   标签与曲线的间距由 scripts/verify-rein-labels.mjs 机械校验。 */
.ha-rein text {
  paint-order: stroke;
  stroke: var(--he-paper);
  stroke-width: 4px;
  stroke-linejoin: round;
}

.ha-rein-t {
  font-family: var(--vp-font-family-base);
  font-size: 15px; /* token-ok: SVG viewBox 单位；verify-rein-labels.mjs 按字面量解析 */
  font-weight: 700;
  fill: var(--he-ink);
}

.ha-rein-end {
  fill: var(--he-rein);
}

.ha-rein-s {
  font-family: var(--vp-font-family-base);
  font-size: 11.5px; /* token-ok: SVG viewBox 单位；verify-rein-labels.mjs 按字面量解析 */
  letter-spacing: 0.06em;
  fill: var(--he-ink-3);
}

</style>
