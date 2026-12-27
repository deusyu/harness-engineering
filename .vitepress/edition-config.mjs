import { editions, translations } from './editions.mjs'
import { copy } from './edition-copy.mjs'
import { buildSidebar, SITE_HOST } from './sidebar.mjs'
import { editionEntries } from './theme/home-data.mjs'

// The default language menu assumes identical coverage. Leave labels empty
// and render LanguageMenu, with the available translations for the current page.
export const locales = { root: { label: '', lang: editions.root.lang } }
export const searchLocales = {}
for (const key of translations) {
  const { lang, home } = editions[key]
  const t = copy[key]
  searchLocales[key] = { translations: t.search }
  locales[key] = {
    label: '', lang,
    themeConfig: {
      siteTitle: 'Harness Engineering',
      nav: [
        { text: t.concepts, link: home + 'concepts/00-overview' },
        { text: t.archive, link: '/#ledger' },
      ],
      sidebar: buildSidebar(key),
      outline: { label: t.outline, level: [2, 3] },
      sidebarMenuLabel: t.contents, returnToTopLabel: t.top, skipToContentLabel: t.skip,
      darkModeSwitchLabel: t.appearance, darkModeSwitchTitle: t.dark, lightModeSwitchTitle: t.light,
      lastUpdated: { text: t.updated }, docFooter: { prev: t.prev, next: t.next },
      editLink: { pattern: 'https://github.com/deusyu/harness-engineering/edit/main/:path', text: t.edit },
      footer: {
        message: t.heading + '<span class="rights">' + t.license + '</span>',
        copyright: 'Copyright © 2026 <a href="https://github.com/deusyu">deusyu</a>',
      },
    },
  }
}

export function editionMarkdown(key) {
  const t = copy[key]
  const entries = editionEntries(key)
  const labs = entries.flatMap(item => item.lab ?? [])
  return [
    '# Harness Engineering · ' + t.heading, '', t.intro, '',
    ...(labs.length ? ['## ' + t.labs, '', ...labs.map(lab =>
      '- [' + lab.question + '](' + SITE_HOST + lab.href + ')'), ''] : []),
    '## ' + t.contents, '',
    ...entries.map(item =>
      '- [' + item.title + '](' + SITE_HOST + item.link + ') — ' + item.excerpt),
    '', '[' + t.archive + '](' + SITE_HOST + '/#ledger)', '',
  ].join('\n')
}
