// npm run docs:build 后用已安装的 Chrome 验证真实文章，不依赖开发服务器。
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const routes = {
  evaluation: '/thinking/evaluation-elephant-in-the-room#evaluation-lab',
  rein: '/concepts/02-mechanical-enforcement#rein-lab',
}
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
  server?.httpServer.close()
})

async function openLab(t, name, width, reducedMotion) {
  const page = await browser.newPage({
    baseURL: server.resolvedUrls.local[0],
    viewport: { width, height: 844 }, hasTouch: true, isMobile: true, reducedMotion,
  })
  t.after(() => page.close())
  page.setDefaultTimeout(8000)
  await page.goto(routes[name])
  const lab = page.locator('#' + name + '-lab')
  await lab.locator('.lab-content').waitFor()
  await page.evaluate(() => document.fonts.ready)
  // 等锚点滚动完成，避免第一次触控打断页面定位。
  await page.waitForFunction(top => {
    const el = document.querySelector('.article-lab')
    return Math.abs(el.getBoundingClientRect().top - top) <= 2
  }, mobileTop)
  const tap = label => lab.getByRole('button', { name: label, exact: true }).tap()
  return { lab, tap }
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

const steps = {
  evaluation: ['看一个反例', '写第八项测试'],
  rein: ['看修复示例', '模拟下一次改稿', '设置提交检查', '重新提交'],
}
for (const name of Object.keys(steps)) {
  for (const [width, motion] of [[390, 'no-preference'], [820, 'reduce']]) {
    test(`${name} · ${width}px · 继续阅读后聚焦下一节，标题与实验对齐`, async t => {
      const { lab, tap } = await openLab(t, name, width, motion)
      for (const label of steps[name]) await tap(label)
      await tap('继续阅读')
      // 等折叠动效结束再测实际落点，不能只断言 CSS 声明。
      const top = await lab.evaluate(async el => {
        await Promise.allSettled(el.getAnimations({ subtree: true }).map(a => a.finished))
        const heading = el.nextElementSibling
        if (!heading.matches('h2:focus')) throw new Error('焦点未移到下一节')
        return heading.getBoundingClientRect().top
      })
      assert.ok(Math.abs(top - mobileTop) <= 2, `标题顶部实际为 ${top}px`)
    })
  }
}
