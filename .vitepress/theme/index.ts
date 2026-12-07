import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import HomeArchive from './HomeArchive.vue'
import DocMeta from './DocMeta.vue'
import AsideMark from './AsideMark.vue'
import CourseQuiz from './course/CourseQuiz.vue'
import CourseChecklist from './course/CourseChecklist.vue'
import CourseProgress from './course/CourseProgress.vue'
import CourseSort from './course/CourseSort.vue'
import './custom.css'
import './course/course.css'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-before': () => h(DocMeta),
      'aside-outline-after': () => h(AsideMark),
    }),
  enhanceApp({ app }) {
    app.component('HomeArchive', HomeArchive)
    // 课程交互块：由 .vitepress/course-blocks.mjs 在构建期从讲义 Markdown 生成
    app.component('CourseQuiz', CourseQuiz)
    app.component('CourseChecklist', CourseChecklist)
    app.component('CourseProgress', CourseProgress)
    app.component('CourseSort', CourseSort)
  },
} satisfies Theme
