import { defineAsyncComponent, defineComponent, h, onMounted, onUnmounted, watch } from 'vue'
import { useData, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import HomeArchive from './HomeArchive.vue'
import EditionHome from './EditionHome.vue'
import LanguageMenu from './LanguageMenu.vue'
import Reader from './Reader.vue'
import AsideMark from './AsideMark.vue'
import './custom.css'
import './home.css'
import './reader.css'
import './navigation.css'
import './search.css'

// The software keyboard can resize the visual viewport without resizing 100dvh.
function useSearchViewport() {
  let viewport: VisualViewport | null
  function sync() {
    const style = document.documentElement.style
    if (viewport && viewport.scale === 1 && viewport.height < window.innerHeight) {
      style.setProperty('--search-height', viewport.height + 'px')
      style.setProperty('--search-offset', viewport.offsetTop + 'px')
    } else {
      style.removeProperty('--search-height')
      style.removeProperty('--search-offset')
    }
  }
  onMounted(() => {
    viewport = window.visualViewport
    sync()
    viewport?.addEventListener('resize', sync)
    viewport?.addEventListener('scroll', sync)
  })
  onUnmounted(() => {
    viewport?.removeEventListener('resize', sync)
    viewport?.removeEventListener('scroll', sync)
    viewport = null
    sync()
  })
}

// Match the strokes of public/favicon.svg without its tile in the navigation bar.
function navMark() {
  return h('svg', { class: 'nav-mark', viewBox: '8 10 48 48', 'aria-hidden': 'true' }, [
    h('circle', { cx: 16, cy: 44, r: 5, fill: 'currentColor' }),
    h('path', { d: 'M16 44 C26 20 40 18 50 28', fill: 'none', stroke: 'currentColor',
      'stroke-width': 5, 'stroke-linecap': 'round' }),
    h('path', { d: 'M50 28 l-9 -1.5 M50 28 l-3.5 8', fill: 'none', stroke: 'var(--he-rein)',
      'stroke-width': 4.5, 'stroke-linecap': 'round' }),
  ])
}

export default {
  extends: DefaultTheme,
  Layout: defineComponent({
    setup() {
      useSearchViewport()
      const { isDark } = useData()
      onMounted(() => {
        // The saved preference can differ from the system color scheme.
        const colors = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
        watch(isDark, () => {
          const paper = getComputedStyle(document.documentElement).getPropertyValue('--he-paper').trim()
          if (paper) colors.forEach(meta => { meta.content = paper })
        }, { immediate: true, flush: 'post' })
      })
      return () => h(DefaultTheme.Layout, null, {
        'nav-bar-title-before': navMark,
        'nav-bar-content-after': () => h(LanguageMenu),
        'doc-before': () => h(Reader),
        'aside-outline-after': () => h(AsideMark),
      })
    },
  }),
  enhanceApp({ app }) {
    app.component('HomeArchive', HomeArchive)
    app.component('EditionHome', EditionHome)
    app.component('C10Guard', defineAsyncComponent(() => import('./c10/C10Guard.vue')))
    app.component('CleanupLab', defineAsyncComponent(() => import('./CleanupLab.vue')))
    app.component('DelegationLab', defineAsyncComponent(() => import('./DelegationLab.vue')))
    app.component('EvaluationLab', defineAsyncComponent(() => import('./EvaluationLab.vue')))
    app.component('GlossaryLab', defineAsyncComponent(() => import('./GlossaryLab.vue')))
    app.component('HandoffLab', defineAsyncComponent(() => import('./HandoffLab.vue')))
    app.component('MergeLab', defineAsyncComponent(() => import('./MergeLab.vue')))
    app.component('ReinLab', defineAsyncComponent(() => import('./ReinLab.vue')))
    app.component('StartupLab', defineAsyncComponent(() => import('./StartupLab.vue')))
  },
} satisfies Theme
