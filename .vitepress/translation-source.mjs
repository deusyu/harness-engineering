// 仅处理 works/*-translation.md。署名来自原稿 frontmatter，括号内的机构、职务和账号
// 不属于人名。保留团队署名，不把团队成员说明或机构列表拆成额外作者。
function authors(byline) {
  const names = byline
    .replace(/\s*[(（][^()（）]*[)）]/g, '')
    .replace(/\s+et al\.$/i, '')
    .split(/\s*[,、;；]\s*(?:and\s+)?|\s+and\s+/)
    .map(name => name.trim())
    .filter(Boolean)
  if (!names.length) throw new Error('Missing translation author')
  return names.map(name => ({
    '@type': /(?:团队|\bTeam)$|^Earendil (?:Engineering|Product)$/i.test(name) ? 'Organization' : 'Person',
    name,
  }))
}

/** 原作信息供译文 Article 的 author、translationOfWork 和正文共用。 */
export function translationSource(fm) {
  const { sourceTitle, sourceUrl, sourceAuthor, sourcePublishedAt, sourceLanguage } = fm
  if (!sourceTitle || !sourceAuthor || !/^https?:\/\//i.test(sourceUrl)) {
    throw new Error(`Incomplete translation source for ${fm.title}`)
  }
  const credits = authors(sourceAuthor)
  const date = sourcePublishedAt instanceof Date ? sourcePublishedAt.toISOString() : sourcePublishedAt
  return {
    '@type': 'CreativeWork',
    name: sourceTitle,
    url: new URL(sourceUrl).href,
    author: credits.length === 1 ? credits[0] : credits,
    ...(date && { datePublished: String(date) }),
    ...(sourceLanguage && { inLanguage: sourceLanguage }),
  }
}

// 原题和署名按纯文本处理，避免方括号、HTML、Vue 插值等进入 Markdown 语法。
export function markdownText(text) {
  return text.replace(/\s+/g, ' ').replace(/[&<>[\]\\`*_{}|]/g, ch => `&#${ch.charCodeAt(0)};`)
}

/** 兼容 markdown-it 的正文及含 frontmatter 的独立副本。只检查开头的出处和署名，
 * 不把正文脚注、图片路径或文末参考文献误判为已标注原文。 */
export function withTranslationSource(raw, fm) {
  const source = translationSource(fm)
  const url = source.url.replaceAll('(', '%28').replaceAll(')', '%29')
  const link = `[${markdownText(source.name)}](${url})`
  const prefix = raw.match(/^(?:---\r?\n[\s\S]*?\r?\n---\r?\n)?(?:\r?\n)*(?:# [^\n]*\n)?(?:\r?\n)*/)[0]
  const body = raw.slice(prefix.length)
  const [intro, next = ''] = body.split(/\r?\n\r?\n/, 2)
  const nl = raw.includes('\r\n') ? '\r\n' : '\n'
  const original = `> 原文：${source.name}`
  // 保留已有的作者链接、机构、论文版本和许可。纯文字原题只补链接。
  const quote = intro.startsWith(original) ? intro.replace(source.name, () => link) : intro
  const cited = /^> 原文[：: ]/.test(quote) && quote.includes(`](${url})`)
  // 有的论文将作者和单位单列在出处后的首段。
  const byline = cited ? quote + nl + next : intro
  const names = [source.author].flat().map(a => a.name)
  const parts = []
  if (!names.every(name => byline.includes(name) || byline.includes(markdownText(name)))) {
    parts.push(markdownText(fm.sourceAuthor))
  }
  if (source.datePublished) {
    const day = source.datePublished.slice(0, 10)
    const [year, month, date] = day.split('-').map(Number)
    const localized = `${year} 年 ${month} 月 ${date} 日`
    if (!cited || (!quote.includes(day) && !quote.includes(localized))) parts.push(day)
  }
  if (!cited) return prefix + [`> 原文 ${link}`, ...parts].join(' · ') + nl + nl + body
  const supplement = parts.length ? nl + '> ' + parts.join(' · ') : ''
  return prefix + quote + supplement + body.slice(intro.length)
}
