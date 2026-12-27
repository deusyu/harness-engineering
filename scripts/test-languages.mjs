// Browser checks on the built site, with no geolocation or external network.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const overview = '/concepts/00-overview'
let browser, server
before(async () => {
  server = await preview({
    configFile: false,
    build: { outDir: '.vitepress/dist' },
    preview: { host: '127.0.0.1', port: 0 },
  })
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => {
  await browser?.close()
  await server?.close()
})

async function open(t, options) {
  const page = await browser.newPage({
    baseURL: server.resolvedUrls.local[0], reducedMotion: 'reduce', ...options,
  })
  await page.route('https://**', route => route.abort())
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  return page
}

for (const [locale, timezoneId, home] of [
  ['ja-JP', 'Asia/Seoul', '/ja/'], ['ko-KR', 'Asia/Tokyo', '/ko/'],
  ['en-GB', 'Asia/Shanghai', '/en/'], ['zh-TW', 'America/Chicago', '/'],
  ['es-ES', 'Asia/Seoul', '/ko/'], ['fr-FR', 'Asia/Tokyo', '/ja/'],
  ['fr-FR', 'Asia/Hong_Kong', '/'], ['de-DE', 'Europe/Berlin', '/en/'],
]) {
  test(`首次进入 · ${locale} · ${timezoneId} → ${home}`, async t => {
    const p = await open(t, { locale, timezoneId })
    await p.goto('/?ref=test')
    await p.waitForURL(home + '?ref=test')
    await p.locator('.seascape img').waitFor()
    assert.equal(await p.evaluate(() => localStorage.getItem('he:language')), null)
  })
}

async function choose(p, lang) {
  await p.locator('.he-language summary').click()
  await p.locator('.he-language a[lang="' + lang + '"]').click()
}

test('切换同篇，保留查询参数及共享锚点，只记住手选语言', async t => {
  const p = await open(t, { locale: 'ja-JP', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const article = overview + '?font=serif#map-not-manual'
  await p.goto(article)
  await p.waitForSelector('html[data-book-body]')
  await choose(p, 'ko')
  await p.waitForURL('/ko' + article)
  assert.equal(await p.locator('html').getAttribute('lang'), 'ko')
  assert.equal(await p.evaluate(() => localStorage.getItem('he:language')), 'ko')
  await p.goto('/')
  await p.waitForURL('/ko/')
  await choose(p, 'zh-CN')
  await p.waitForURL('/')
  await p.goto('/?src=direct')
  await p.waitForSelector('html[lang=zh-CN] .seascape')
  assert.equal(new URL(p.url()).pathname, '/')
})

test('四语总览切换保留 #c10，播放控制和漏图拦截、补图复检均可用', async t => {
  const p = await open(t, { locale: 'zh-CN' })
  const article = overview + '#c10'
  await p.goto(article)
  await p.locator('#c10 [data-toggle]').waitFor()
  for (const [lang, prefix, play, pause] of [
    ['en', '/en', /play/i, /pause/i], ['ja', '/ja', /再生/, /一時停止/],
    ['ko', '/ko', /재생/, /일시\s*정지/], ['zh-CN', '', /播放/, /暂停/],
  ]) {
    await choose(p, lang)
    await p.waitForURL(prefix + article)
    const demo = p.locator('html[lang="' + lang + '"] #c10')
    const toggle = demo.locator('[data-toggle]')
    await toggle.waitFor()
    assert.match(await toggle.getAttribute('aria-label'), play)
    await toggle.click()
    assert.match(await toggle.getAttribute('aria-label'), pause)
    await toggle.click()
    assert.match(await toggle.getAttribute('aria-label'), play)

    // Reduced motion starts on the final frame. Select the missing image first.
    await demo.locator('[data-step]').first().click()
    await demo.locator('.c10-initial[aria-hidden=false] .c10-submit').click()
    const blocked = demo.locator('.c10-blocked[aria-hidden=false]')
    assert.equal(await blocked.locator('.c10-path').textContent(), 'works/imgs/loop.png')
    await blocked.locator('.c10-repair').click()
    await demo.locator('.c10-success[aria-hidden=false] .c10-proof').waitFor()
  }
})

test('独立思考和实践反馈均可直接切换到同篇译文', async t => {
  const p = await open(t, { locale: 'ko-KR' })
  for (const [article, language] of [
    ['/thinking/why-this-project-exists', 'ja'],
    ['/feedback/2026-04-14-translation-as-harness', 'en'],
  ]) {
    await p.goto(article)
    await p.waitForSelector('html[lang=zh-CN] .vp-doc h1')
    await choose(p, language)
    await p.waitForURL('/' + language + article)
    await p.waitForSelector('html[lang=' + language + '] .vp-doc h1')
  }
})

test('锚点、站内回首页、刷新、历史记录与未译文章均保留中文入口', async t => {
  const p = await open(t, { locale: 'ko-KR' })
  await p.goto('/#ledger')
  await p.waitForSelector('#ledger')
  const chineseOnly = '/works/pi-what-is-a-harness-translation'
  await p.goto(chineseOnly)
  const entry = p.locator('.he-language a[lang="ja"]')
  assert.equal(await entry.getAttribute('href'), '/ja/')
  assert.match(await entry.textContent(), /首页/)
  await p.locator('.VPNavBarTitle a').click()
  await p.waitForURL('/')
  await p.reload()
  await p.waitForSelector('html[lang=zh-CN] #ledger')
  await p.goBack()
  await p.waitForURL(chineseOnly)
  await p.goForward()
  await p.waitForURL('/')
})

test('无 JavaScript 时仍能通过静态语言菜单和目录阅读', async t => {
  const p = await open(t, { locale: 'ja-JP', javaScriptEnabled: false })
  await p.goto('/')
  await choose(p, 'ja')
  await p.waitForURL('/ja/')
  await p.locator('.reading-row').first().click()
  await p.waitForURL('/ja' + overview)
  await p.locator('.vp-doc h1').waitFor()
})

for (const [key, word] of [['ja', 'リポジトリ'], ['ko', '저장소'], ['en', 'repository']]) {
  test(key + ' · 窄屏菜单、同语目录、站内搜索、返回中文档案', async t => {
    const p = await open(t, { locale: 'zh-CN', viewport: { width: 320, height: 780 }, isMobile: true })
    await p.goto('/' + key + '/')
    await p.locator('.he-language summary').click()
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.keyboard.press('Escape')
    await p.locator('.reading-row').first().click()
    await p.waitForURL('/' + key + overview)
    await p.locator('.DocSearch-Button').click()
    await p.locator('.search-input').fill(word)
    const result = p.locator('.VPLocalSearchBox .result').first()
    await result.waitFor()
    assert.ok((await result.getAttribute('href')).startsWith('/' + key + '/'))
    await p.keyboard.press('Escape')
    await p.locator('.VPNavBarTitle a').click()
    await p.locator('.reading header a').click()
    await p.waitForURL('/#ledger')
    await p.waitForSelector('html[lang=zh-CN] #ledger')
  })
}

test('按浏览器语言顺序选择，禁用偏好存储也能切换', async t => {
  const p = await open(t, { locale: 'fr-FR', timezoneId: 'Asia/Tokyo' })
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'languages', { value: ['fr-FR', 'ko-KR', 'ja-JP'] })
    for (const method of ['getItem', 'setItem']) {
      const original = Storage.prototype[method]
      Storage.prototype[method] = function (...args) {
        if (args[0] === 'he:language') throw new DOMException('Storage disabled', 'SecurityError')
        return original.apply(this, args)
      }
    }
  })
  await p.goto('/')
  await p.waitForURL('/ko/')
  await choose(p, 'ja')
  await p.waitForURL('/ja/')
  await p.waitForSelector('html[lang=ja] .reading-row')
})

test('从外语首页进入同语实验，切换语言和从正文手动展开都能定位到同一实验', async t => {
  const p = await open(t, { locale: 'en-GB', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const path = '/concepts/01-repo-as-source-of-truth'
  const anchor = '#handoff-lab'
  const lab = p.locator(anchor + ' .lab-content')
  await p.goto('/en/')
  await p.locator('.edition-labs summary').tap()
  await p.locator('.edition-labs a[href="/en' + path + anchor + '"]').tap()
  await p.waitForURL('/en' + path + anchor)
  await lab.waitFor()
  await choose(p, 'ja')
  await p.waitForURL('/ja' + path + anchor)
  await lab.waitFor()
  await p.goto('/ja' + path + '?ref=read')
  await p.locator(anchor + ' .lab-toggle[aria-expanded=false]').tap()
  await lab.waitFor()
  await choose(p, 'ko')
  await p.waitForURL('/ko' + path + '?ref=read' + anchor)
  await lab.waitFor()
  await choose(p, 'zh-CN')
  await p.waitForURL(path + '?ref=read' + anchor)
  await lab.waitFor()
})

for (const lang of ['en', 'ja', 'ko']) {
  test(lang + ' · 从实验到同语实践记录，再从记录返回同一实验', async t => {
    const p = await open(t, { locale: 'zh-CN', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
    const home = '/' + lang + '/'
    await p.goto(home)
    const ralph = home + 'practice/01-ralph-demo/README'
    const repair = home + 'practice/02-rein-labels/README'
    const tool = home + 'tools/harnesses/ralph-orchestrator'
    const map = home + 'tools/00-overview'
    for (const href of [ralph, repair, tool, map]) {
      assert.equal(await p.locator('.reading-row[href="' + href + '"]').count(), 1)
    }
    await p.locator('.reading-row[href="' + map + '"]').tap()
    await p.waitForURL(map)
    await p.locator('.vp-doc a[href$="harnesses/ralph-orchestrator"]').first().tap()
    await p.waitForURL(tool)
    await p.locator('.vp-doc a[href$="01-ralph-demo/README"]').first().tap()
    await p.waitForURL(ralph)
    for (const [path, id, record] of [
      ['thinking/evaluation-elephant-in-the-room', 'evaluation-lab', ralph],
      ['concepts/02-mechanical-enforcement', 'rein-lab', repair],
    ]) {
      const url = home + path + '#' + id
      await p.goto(url)
      const link = p.locator('#' + id + ' .footnote a')
      await link.waitFor()
      assert.equal(await link.getAttribute('href'), record)
      await link.tap()
      await p.waitForURL(record)
      await p.locator('.vp-doc a[href$="#' + id + '"]').tap()
      await p.waitForURL(url)
      await p.locator('#' + id + ' .lab-content').waitFor()
      assert.equal(await p.locator('html').getAttribute('lang'), lang)
    }
  })
}
