// 仅在 Node 端使用。首页数据加载器、Markdown 导出及文章页头共用这里的估算。
import { readFileSync } from 'node:fs'
import { assertContentFile, collectPublishedFiles, computeStats, extractTitle } from '../sidebar.mjs'
import { recommendations } from './home-copy.mjs'

export const recommendationFile = href => href.slice(1).split('#')[0] + '.md'

export function readingTime(relativePath) {
  const raw = readFileSync(assertContentFile(relativePath), 'utf8')
    .replace(/^---[\s\S]*?\n---/, '')
    .replace(/```[\s\S]*?```/g, '')
  const cjk = (raw.match(/[\u4e00-\u9fff]/g) ?? []).length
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
