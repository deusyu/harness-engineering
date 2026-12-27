// npm run docs:build 后用已安装的 Chrome 验证真实文章，不依赖开发服务器。
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { editions, translations } from '../.vitepress/editions.mjs'
import { inlineLabs, labLabels } from '../.vitepress/article-labs.mjs'

const routes = Object.fromEntries(inlineLabs.map(({ id, route }) => [id.replace(/-lab$/, ''), `/${route}#${id}`]))
const mobileTop = 68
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

async function openLab(t, name, width, reducedMotion, { viaHome = false, locale = 'root' } = {}) {
  const mobile = width < 960
  const page = await browser.newPage({ locale: editions[locale].lang,
    baseURL: server.resolvedUrls.local[0],
    viewport: { width, height: 844 }, hasTouch: mobile, isMobile: mobile, reducedMotion,
  })
  t.after(() => page.close())
  await page.route('https://**', route => route.abort())
  page.setDefaultTimeout(8000)
  if (viaHome) {
    await page.goto('/')
    const entry = page.locator(`a.reading-row[href="${routes[name]}"]`)
    if (mobile) await entry.tap()
    else await entry.click()
    await page.waitForURL(routes[name])
  } else {
    await page.goto(editions[locale].home + routes[name].slice(1))
  }
  const lab = page.locator('#' + name + '-lab')
  await lab.locator('.lab-content').waitFor()
  await page.evaluate(() => document.fonts.ready)
  // 等锚点滚动完成，避免第一次触控打断页面定位。
  const offset = mobile ? mobileTop : await lab.evaluate(el => parseFloat(getComputedStyle(el).scrollMarginTop))
  await page.waitForFunction(offset => {
    const el = document.querySelector('.article-lab')
    return Math.abs(el.getBoundingClientRect().top - offset) <= 2
  }, offset).catch(async error => {
    const top = await lab.evaluate(el => el.getBoundingClientRect().top)
    throw new Error(`${name} · ${width}px 实验顶部实际为 ${top}px，预期 ${offset}px`, { cause: error })
  })
  const tap = async label => {
    // 避免 Playwright 重试点击仍在滑入的控件时，自行滚动整页。
    await settle(lab)
    await lab.getByRole('button', { name: label, exact: true }).tap()
  }
  return { page, lab, tap, offset }
}

async function settle(lab) {
  await lab.evaluate(async el => {
    const animations = el.getAnimations({ subtree: true }).filter(a => a.effect.getComputedTiming().endTime !== Infinity)
    await Promise.allSettled(animations.map(a => a.finished))
  })
}

async function assertFits(lab) {
  const overflow = await lab.evaluate(el => {
    const items = [document.documentElement, ...el.querySelectorAll('.lab-content, .board, .sheet, .detail, .chart, .matrix, .labels span, button, label')]
    return items.filter(item => item.scrollWidth > item.clientWidth + 1).map(item => item.className || item.tagName)
  })
  assert.deepEqual(overflow, [])
  const wrapped = await lab.locator('.option .detail, .switcher button, .labels span').evaluateAll(nodes => {
    return nodes.filter(node => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return range.getBoundingClientRect().height > parseFloat(getComputedStyle(node).lineHeight) + 1
    }).map(node => node.textContent)
  })
  assert.deepEqual(wrapped, [])
}

test('交接时丢弃聊天，文档和入口链接同时存在才能传递约定', async t => {
  const { lab, tap } = await openLab(t, 'handoff', 320, 'reduce')
  await assertFits(lab)
  const count = () => lab.locator('.number').innerText()
  assert.equal(await count(), '2')
  await tap('换个智能体')
  assert.equal(await count(), '1')
  await tap('对话告知')
  assert.equal(await count(), '2')
  await tap('再次交接')
  assert.equal(await count(), '1')
  await tap('链接文档')
  assert.equal(await count(), '1')
  await tap('写进文档')
  await tap('再次交接')
  assert.equal(await count(), '2')
  assert.match(await lab.locator('.hint').innerText(), /交接成功/)
  await assertFits(lab)
  await tap('链接文档')
  assert.equal(await count(), '1')
  await tap('重置')
  assert.equal(await count(), '2')
  assert.equal(await lab.getByRole('button', { name: '写进文档' }).getAttribute('aria-pressed'), 'false')
})

test('委派时区分浏览器权限与验收目标，回传时按选择提供证据', async t => {
  const { lab, tap } = await openLab(t, 'delegation', 320, 'reduce')
  await assertFits(lab)
  const tools = lab.getByRole('checkbox', { name: '允许浏览器' })
  const goal = lab.getByRole('checkbox', { name: '附上目标' })
  assert.ok(await tools.isChecked())
  assert.ok(!(await goal.isChecked()))
  await tools.tap()
  await goal.tap()
  assert.doesNotMatch(await lab.innerText(), /82\s*px/)
  await tools.tap()
  assert.match(await lab.innerText(), /14\s*px/)
  await tap('查看回传')
  const entries = lab.locator('.receipt .entry')
  assert.equal(await entries.count(), 1)
  assert.doesNotMatch(await lab.innerText(), /82\s*px/)
  await tap('附上证据')
  assert.equal(await entries.count(), 3)
  assert.match(await lab.innerText(), /82\s*px/)
  assert.match(await lab.innerText(), /68\s*px/)
  const evidence = await entries.allInnerTexts()
  await tap('全部记录')
  assert.equal(await entries.count(), 6)
  assert.match(await lab.innerText(), /日志/)
  await assertFits(lab)
  await tap('附上证据')
  assert.deepEqual(await entries.allInnerTexts(), evidence)
  await tap('调整委派')
  assert.ok(await goal.isChecked())
  await tap('重置')
  assert.ok(!(await goal.isChecked()))
})

for (const width of [390, 1280]) {
  test(`首页推荐 · ${width}px · 点击后展开行数实验并对齐顶部`, async t => {
    const { lab } = await openLab(t, 'evaluation', width, 'no-preference', { viaHome: true })
    assert.equal(await lab.locator('.lab-toggle').getAttribute('aria-expanded'), 'true')
    await settle(lab)
    await assertFits(lab)
  })
}

test('第八项测试保留样本，只有末行缺少换行时切换标准才改变预期', async t => {
  const { lab, tap } = await openLab(t, 'evaluation', 390, 'reduce')
  const code = lab.getByRole('group', { name: '第八项测试的 Python 代码' })
  const guide = lab.locator('.brief')
  const hint = lab.getByRole('status')
  await tap('末尾换行符')
  await tap('写第八项测试')
  await tap('末尾换行符')
  assert.match(await guide.innerText(), /末尾有换行符/)
  await tap('查看测试')
  assert.match(await guide.innerText(), /不变|相同/)
  assert.match(await hint.innerText(), /返回样本/)

  const withLF = await code.innerText()
  assert.match(withLF, /"hello world\\nsecond line\\n"\s+assert count\(s\)\[0\] == 2/)
  await tap('只数换行符')
  assert.equal(await code.innerText(), withLF)
  assert.deepEqual(await lab.locator('.verdict').allInnerTexts(), ['通过', '通过'])
  await tap('返回样本')
  await tap('末尾换行符')
  assert.match(await guide.innerText(), /没有换行符/)
  await tap('查看测试')
  assert.match(await code.innerText(), /"hello world\\nsecond line"\s+assert count\(s\)\[0\] == 1/)
  assert.deepEqual(await lab.locator('.verdict').allInnerTexts(), ['通过', '未通过'])
  await tap('末行也算')
  assert.match(await code.innerText(), /"hello world\\nsecond line"\s+assert count\(s\)\[0\] == 2/)
  assert.deepEqual(await lab.locator('.verdict').allInnerTexts(), ['未通过', '通过'])
})

test('清理积压 · 提前清理减少照抄，关闭照抄后两种安排都能清零', async t => {
  const { lab, tap } = await openLab(t, 'cleanup', 320, 'reduce')
  const counts = () => lab.locator('.number').allInnerTexts()
  await assertFits(lab)
  assert.deepEqual(await counts(), ['1', '3', '5', '7', '4'])
  await tap('周一')
  assert.deepEqual(await counts(), ['0', '1', '3', '5', '3'])
  await tap('每天清一处')
  assert.deepEqual(await counts(), ['0', '0', '0', '0', '0'])
  await tap('对比两种安排')
  assert.deepEqual(await counts(), ['4', '0'])
  await tap('不再照抄')
  assert.deepEqual(await counts(), ['0', '0'])
  await assertFits(lab)
  await tap('返回日历')
  await tap('重置')
  assert.deepEqual(await counts(), ['1', '3', '5', '7', '4'])
})

test('译文校验 · 统一译名保留语义偏差，修订后返回术语表保留选择', async t => {
  const { lab, tap } = await openLab(t, 'glossary', 320, 'reduce')
  const text = () => lab.locator('.translation').last().innerText()
  await assertFits(lab)
  await tap('统一为 Harness')
  assert.match(await text(), /Harness 不得/)
  await tap('模拟重试')
  assert.match(await lab.locator('.verdict').innerText(), /译文禁止/)
  await tap('不必')
  assert.match(await lab.locator('.verdict').innerText(), /译文允许/)
  await assertFits(lab)
  await tap('返回术语表')
  await tap('撤销规则')
  assert.match(await text(), /工具链不必/)
  await tap('重置')
  assert.match(await text(), /工具链不得/)
})

test('启动诊断 · 同一项优化在两个样本中效果不同，撤销后还原整条时间线', async t => {
  const { lab, tap } = await openLab(t, 'startup', 320, 'reduce')
  const total = () => lab.locator('.total .time').innerText()
  assert.equal(await total(), '940')
  assert.deepEqual(await lab.locator('.task .time').allInnerTexts(), ['?', '?', '?'])
  assert.ok(await lab.getByRole('button', { name: '展开时间线' }).isDisabled())
  await tap('载入索引')
  assert.equal(await total(), '940')
  await tap('展开时间线')
  assert.match(await total(), /660$/)
  assert.match(await lab.locator('.hint').innerText(), /余量 140 ms/)
  await tap('样本乙')
  assert.match(await total(), /870$/)
  assert.match(await lab.locator('.hint').innerText(), /超出 70 ms/)
  await tap('读取配置')
  assert.match(await total(), /725$/)
  await assertFits(lab)
  await tap('撤销优化')
  assert.equal(await total(), '940')
  assert.deepEqual(await lab.locator('.task .time').allInnerTexts(), ['430', '140', '370'])
  await tap('重置')
  assert.equal(await lab.locator('.task .bar').count(), 0)
})

test('合并排队 · 返工抵消等待，能从节省变成持平或更慢', async t => {
  const { lab, tap } = await openLab(t, 'merge', 320, 'reduce')
  const totals = () => lab.locator('.total').allInnerTexts()
  await assertFits(lab)
  assert.deepEqual(await totals(), ['96', '12'])
  await tap('4 分')
  assert.deepEqual(await totals(), ['66', '12'])
  await tap('8 分')
  await tap('算一次返工')
  assert.deepEqual(await totals(), ['36', '36'])
  assert.match(await lab.locator('.hint').innerText(), /两者持平/)
  await tap('96 分')
  assert.deepEqual(await totals(), ['36', '108'])
  assert.match(await lab.locator('.hint').innerText(), /逐个审少 72 分钟/)
  await assertFits(lab)
  await tap('重置')
  assert.deepEqual(await totals(), ['96', '12'])
})

const steps = {
  cleanup: ['每天清一处', '对比两种安排', '不再照抄'],
  glossary: ['统一为 Harness', '模拟重试', '不必'],
  startup: ['载入索引', '展开时间线', '样本乙', '读取配置'],
  merge: ['8 分', '算一次返工', '96 分'],
  handoff: ['换个智能体', '写进文档', '链接文档', '再次交接'],
  delegation: ['附上目标', '查看回传', '附上证据'],
  evaluation: ['看一个反例', '写第八项测试'],
  rein: ['看修复示例', '模拟下一次改稿', '设置提交检查', '重新提交'],
}
async function assertResumed(lab, offset) {
  // 等折叠动效结束再测实际落点，不能只断言 CSS 声明。
  await settle(lab)
  const { top, remaining } = await lab.evaluate(el => {
    const heading = el.nextElementSibling
    if (!heading.matches('h2:focus, h3:focus')) throw new Error('焦点未移到下一节')
    const doc = document.scrollingElement
    return {
      top: heading.getBoundingClientRect().top,
      remaining: doc.scrollHeight - doc.clientHeight - doc.scrollTop,
    }
  })
  // 最后一节可能短于一屏。只有已滚到页尾时，标题才允许停在目标下方。
  const expected = Math.max(offset, top - remaining)
  assert.ok(Math.abs(top - expected) <= 2, `标题顶部实际为 ${top}px，预期 ${expected}px，剩余滚动距离 ${remaining}px`)
}

async function keyboardLab(t, name) {
  const { page, lab, offset } = await openLab(t, name, 1280, 'reduce')
  const trigger = lab.locator('.lab-toggle')
  const press = key => page.keyboard.press(key)
  const focused = async locator => assert.ok(await locator.evaluate(el => el.matches(':focus-visible')), String(locator))
  const tabTo = async (label, role = 'button') => {
    const control = lab.getByRole(role, { name: label, exact: true })
    await press('Tab')
    await focused(control)
    return control
  }
  const finish = async () => {
    await assertFits(lab)
    await tabTo('继续阅读')
    await press('Enter')
    await assertResumed(lab, offset)
  }
  await trigger.focus()
  return { lab, trigger, press, focused, tabTo, finish }
}

test('交接 · 键盘断开再恢复链接，焦点留在开关，继续阅读时进入下一节', async t => {
  const { lab, trigger, press, focused, tabTo, finish } = await keyboardLab(t, 'handoff')
  const tabToLink = async () => {
    await tabTo('对话告知')
    await tabTo('写进文档')
    return tabTo('链接文档')
  }
  await tabToLink()
  await tabTo('换个智能体')
  await press('Enter')
  await focused(trigger)
  await tabTo('对话告知')
  for (const label of ['写进文档', '链接文档']) {
    const option = await tabTo(label)
    await press('Space')
    assert.equal(await option.getAttribute('aria-pressed'), 'true')
  }
  await tabTo('再次交接')
  await press('Enter')
  await focused(trigger)
  assert.match(await lab.locator('.hint').innerText(), /交接成功/)
  const link = await tabToLink()
  await press('Space')
  await focused(link)
  assert.equal(await lab.locator('.number').innerText(), '1')
  await press('Space')
  await tabTo('再次交接')
  await press('Enter')
  await focused(trigger)
  await tabToLink()
  await tabTo('再次交接')
  await finish()
})

test('委派 · 键盘设置目标、切换回传，继续阅读时进入下一节', async t => {
  const { lab, trigger, press, focused, tabTo, finish } = await keyboardLab(t, 'delegation')
  await tabTo('允许浏览器', 'checkbox')
  const goal = await tabTo('附上目标', 'checkbox')
  await press('Space')
  assert.ok(await goal.isChecked())
  await tabTo('查看回传')
  await press('Enter')
  await focused(trigger)
  await tabTo('只给结论')
  await tabTo('附上证据')
  await press('Space')
  assert.equal(await lab.locator('.entry').count(), 3)
  await tabTo('全部记录')
  await tabTo('调整委派')
  await finish()
})

// 从实验标题开始。切换步骤后焦点回到标题，后续 Tab 应进入新内容。
const keyboardSteps = {
  cleanup: [['周一', '周二', '周三', '周四', '每天清一处', '对比两种安排'], ['照抄旧写法', '不再照抄'], ['返回日历']],
  glossary: [['统一为 Harness'], ['模拟重试'], ['不得', '不必'], ['返回术语表']],
  startup: [['读取配置', '载入索引'], ['建立连接', '展开时间线'], ['样本甲', '样本乙'], ['读取配置', '载入索引', '建立连接', '撤销优化']],
  merge: [['2 分', '4 分', '8 分'], ['算一次返工'], ['2 分', '4 分', '8 分', '12 分', '24 分', '96 分'], ['只看等待']],
}
for (const [name, groups] of Object.entries(keyboardSteps)) {
  test(`${name} · 键盘完成两步实验并回到正文`, async t => {
    const { press, tabTo, finish } = await keyboardLab(t, name)
    for (const [i, labels] of groups.entries()) {
      for (const label of labels) await tabTo(label)
      if (i < groups.length - 1) await press('Space')
    }
    await finish()
  })
}

for (const name of Object.keys(steps)) {
  for (const [width, motion] of [[390, 'no-preference'], [820, 'reduce']]) {
    test(`${name} · ${width}px · 继续阅读后聚焦下一节，标题与实验对齐`, async t => {
      const { lab, tap } = await openLab(t, name, width, motion)
      for (const label of steps[name]) await tap(label)
      if (name === 'handoff' || name === 'delegation') {
        await settle(lab)
        const top = await lab.evaluate(el => el.getBoundingClientRect().top)
        assert.ok(Math.abs(top - mobileTop) <= 2, `切换后实验顶部实际为 ${top}px`)
      }
      await tap('继续阅读')
      await assertResumed(lab, mobileTop)
    })
  }
}

// 按读者看到的本地化名称操作。结果数字、切换状态和下一节焦点独立于译文。
const localized = {
  handoff: d => [[d.switchAgent, d.doc, d.link, d.again], '.number', ['2']],
  cleanup: d => [[d.daily, d.show, d.no], '.number', ['0', '0']],
  startup: d => [[d.names[1], d.reveal, d.samples[1], d.names[0]], '.total .time', /725$/],
  merge: d => [[d.time(8), d.add, d.time(96)], '.total', ['36', '108']],
  glossary: d => [[d.apply, d.try, d.options[1]], '.verdict', d.allows],
  evaluation: d => [[d.example, d.write, d.view, d.breaksOnly], '.test b', ['1']],
  delegation: d => [[d.view, d.modes[1].label], '.receipt .entry', 3],
  rein: d => [[d.example, d.simulateDraft, d.setup, d.resubmit], '.diagram .reading', ['6.97']],
}
for (const locale of translations) {
  for (const item of inlineLabs) {
    const name = item.id.slice(0, -4)
    test(locale + ' · ' + name + ' · 手机端操作、结果和继续阅读', async t => {
      const { lab, tap, offset } = await openLab(t, name, 390, 'reduce', { locale })
      const d = (await import('../.vitepress/theme/labs/' + name + '.mjs')).default[locale]
      const [buttons, selector, expected] = localized[name](d)
      assert.equal(await lab.locator('.lab-title').innerText(), item[locale].question)
      if (name === 'delegation') await lab.getByRole('checkbox', { name: d.goal }).tap()
      for (const label of buttons) await tap(label)
      const result = lab.locator(selector)
      if (Array.isArray(expected)) assert.deepEqual(await result.allInnerTexts(), expected)
      else if (expected instanceof RegExp) assert.match(await result.innerText(), expected)
      else if (typeof expected === 'number') assert.equal(await result.count(), expected)
      else assert.ok((await result.innerText()).includes(expected))
      await tap(labLabels[locale].resume)
      await assertResumed(lab, offset)
      await lab.locator('.lab-toggle').tap()
      assert.equal(await lab.locator('.step-number').innerText(), '01')
    })
  }
}
