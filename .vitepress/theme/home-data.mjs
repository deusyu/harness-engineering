// 仅在 Node 端使用。首页数据加载器、Markdown 导出及文章页头共用这里的估算。
import { readFileSync } from 'node:fs'
import { assertContentFile, collectPages, collectPublishedFiles, computeStats, extractTitle } from '../sidebar.mjs'
import { labFor } from '../article-labs.mjs'
import { copy } from '../edition-copy.mjs'
import { recommendations } from './home-copy.mjs'

export const recommendationFile = href => href.slice(1).split('#')[0] + '.md'

export function readingTime(relativePath) {
  const raw = readFileSync(assertContentFile(relativePath), 'utf8')
    .replace(/^---[\s\S]*?\n---/, '')
    .replace(/```[\s\S]*?```/g, '')
  const cjk = (raw.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7a3]/g) ?? []).length
  const words = (raw.match(/[A-Za-z0-9]+/g) ?? []).length
  return Math.max(1, Math.round((cjk + words * 1.5) / 400))
}

export function computeHomeData() {
  const published = new Set(collectPublishedFiles())
  const readings = recommendations.map((item) => {
    const file = recommendationFile(item.href)
    if (!published.has(file)) throw new Error(`首页推荐目标未发布：${item.href}`)
    return {
      ...item,
      title: item.title ?? extractTitle(file),
      detail: item.action ?? `${readingTime(file)} 分钟`,
    }
  })
  return { ...computeStats(), readings }
}

// Keep the localized contents and text copies in lockstep with the sidebar.
export function editionEntries(locale) {
  return collectPages(locale).map(({ file, link, text }) => {
    const raw = readFileSync(assertContentFile(file), 'utf8')
    const description = raw.match(/^description: (".*")$/m)?.[1]
    if (!description) throw new Error('Expected a quoted description in ' + file)
    const lab = labFor(file)
    return {
      lab: lab && { question: lab.question, href: link + '#' + lab.id },
      title: text, link, category: file.match(/[/](\d{2})-/)?.[1] ?? copy[locale][file.split('/')[1]],
      excerpt: JSON.parse(description), minutes: readingTime(file),
    }
  })
}
