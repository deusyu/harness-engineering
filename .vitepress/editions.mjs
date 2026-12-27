// Paths stay stable across editions. Only pages that actually exist are alternates.
export const editions = {
  root: { lang: 'zh-CN', name: '简体中文', og: 'zh_CN', home: '/', homeLabel: '首页', switchLabel: '切换语言' },
  en: { lang: 'en', name: 'English', og: 'en_US', home: '/en/', homeLabel: 'Home', switchLabel: 'Change language' },
  ja: { lang: 'ja', name: '日本語', og: 'ja_JP', home: '/ja/', homeLabel: 'ホーム', switchLabel: '言語を切り替える' },
  ko: { lang: 'ko', name: '한국어', og: 'ko_KR', home: '/ko/', homeLabel: '홈', switchLabel: '언어 변경' },
}
// Only author-written sections enter the queue. Third-party works have their own sources.
export const editionSections = ['concepts', 'thinking', 'practice', 'feedback', 'tools']

// Practice subdirectories also contain original prompts, which stay verbatim.
export function isEditionSource(file) {
  if (file.startsWith('practice/')) return /^practice\/[^/]+\/README\.md$/.test(file)
  return editionSections.includes(file.split('/')[0])
}

export const translations = Object.keys(editions).filter(key => key !== 'root')

export function editionOf(file) {
  const prefix = file.split('/')[0]
  return translations.includes(prefix) ? prefix : 'root'
}

export function routeOf(file) {
  return '/' + file.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
}

export function originalFile(file) {
  return file.slice(editions[editionOf(file)].home.length - 1)
}

export function alternatePaths(file, published) {
  const original = originalFile(file)
  const paths = {}
  for (const [key, { home }] of Object.entries(editions)) {
    const target = home.slice(1) + original
    if (published.has(target)) paths[key] = routeOf(target)
  }
  return paths
}
