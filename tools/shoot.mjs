import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const OUT = 'C:/ai-coding/mistake book/.shots'
const URL = 'http://localhost:5173/?seed=1'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

fs.mkdirSync(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: 'new',
  args: ['--no-first-run', '--disable-gpu', '--font-render-hinting=none'],
  defaultViewport: { width: 390, height: 844, deviceScaleFactor: 2 },
})

const page = await browser.newPage()
const errors = []
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))

await page.goto(URL, { waitUntil: 'networkidle0' })
await page.waitForSelector('.hero, .empty', { timeout: 15000 })
await sleep(600)

const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` })
  console.log('shot', name)
}

const clickText = async (text) => {
  const ok = await page.evaluate((t) => {
    const els = [...document.querySelectorAll('button')]
    const el = els.find((e) => e.textContent && e.textContent.includes(t))
    if (el) {
      el.click()
      return true
    }
    return false
  }, text)
  if (!ok) throw new Error('button not found: ' + text)
  await sleep(450)
}

const nav = async (n) => {
  await page.evaluate((i) => {
    const el = document.querySelectorAll('.nav__item')[i]
    if (el) el.click()
  }, n)
  await sleep(450)
}

const info = await page.evaluate(() => ({
  w: window.innerWidth,
  sw: document.documentElement.scrollWidth,
  hero: document.querySelector('.hero__num')?.textContent ?? null,
  tasks: document.querySelectorAll('.task').length,
}))
console.log('viewport', info)

await shot('01-today')

await nav(1)
await shot('02-capture')

await nav(2)
await shot('03-library')

await nav(3)
await shot('04-analysis')

await nav(0)
await sleep(300)
await clickText('开始复习')
await shot('05-review')

await clickText('重做完了')
await shot('06-review-answer')

await clickText('打败了')
await shot('07-review-result')

await clickText('下一只')
await shot('08-review-next')

// 退出复习，回错题库看详情
await page.evaluate(() => {
  const btn = document.querySelector('.overlay .iconbtn')
  if (btn) btn.click()
})
await sleep(400)
await nav(2)
await page.evaluate(() => {
  const c = document.querySelector('.qcard')
  if (c) c.click()
})
await sleep(500)
await shot('09-detail')

await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.overlay button')].find((b) => b.textContent?.includes('知道了'))
  if (btn) btn.click()
})
await sleep(400)

// 打印流程
await clickText('打印')
await page.evaluate(() => {
  const cards = [...document.querySelectorAll('.qcard')].slice(0, 2)
  cards.forEach((c) => c.click())
})
await sleep(400)
await shot('10-picking')

await clickText('生成错题卷')
await sleep(700)
await shot('11-sheet')

// 桌面宽度检查
const wide = await browser.newPage()
await wide.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 })
await wide.goto(URL, { waitUntil: 'networkidle0' })
await wide.waitForSelector('.hero', { timeout: 15000 })
await sleep(600)
await wide.screenshot({ path: `${OUT}/12-desktop.png` })
console.log('shot 12-desktop')

console.log('errors:', errors.length ? errors : 'none')
await browser.close()
