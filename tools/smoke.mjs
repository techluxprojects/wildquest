import { chromium } from 'playwright'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { existsSync } from 'node:fs'

const url = process.argv[2] ?? 'http://127.0.0.1:5173/'
const executablePath = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({
  headless: true,
  executablePath: existsSync(executablePath) ? executablePath : undefined,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling'],
})
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
const errors = []
page.on('console', (msg) => {
  if (['error', 'warning'].includes(msg.type())) {
    console.log(msg.text().slice(0, 350))
    if (msg.type() === 'error') errors.push(msg.text())
  }
})
page.on('pageerror', (e) => {
  console.log('PAGE ERROR', e.stack)
  errors.push(e.message)
})
page.on('response', (r) => {
  if (r.status() >= 400) console.log('HTTP ERROR', r.status(), r.url())
})
const snap = async (name) => {
  await page.screenshot({ path: join(tmpdir(), 'jq-' + name + '.jpg'), quality: 91 })
  console.log(name, await page.locator('body').innerText())
}
try {
  await page.goto(url)
  const button = (name) => page.getByRole('button', { name, exact: true })
  await button('New game').waitFor()
  await page.waitForTimeout(900)
  await snap('menu')
  await button('New game').click()
  await page.locator('.cinema').waitFor({ timeout: 60000 })
  await page.waitForTimeout(850)
  await snap('intro')
  await page.keyboard.press('Space')
  await page.locator('.live').waitFor()
  await page.waitForTimeout(950)
  await snap('play')
  await page.keyboard.press('m')
  await snap('map')
  await page.keyboard.press('m')
  await page.keyboard.down('w')
  await page.locator('.prompt').waitFor({ timeout: 30000 })
  await page.keyboard.up('w')
  await page.keyboard.press('e')
  await page.getByText('Retrieve the sailor’s knife', { exact: false }).first().waitFor()
  await page.waitForTimeout(450)
  await snap('knife')
  await page.keyboard.press('Escape')
  await snap('pause')
  await page.reload()
  await button('Continue').click()
  await page.locator('.live').waitFor()
  await snap('resume')
  if (!(await page.locator('.task').innerText()).includes('Retrieve the sailor'))
    throw Error('Save was not restored')
  console.log(
    'DB',
    await page.evaluate(async () => {
      const f = await (
        await (await navigator.storage.getDirectory()).getFileHandle('kestrel-reach.sqlite')
      ).getFile()
      return [f.size, await f.slice(0, 15).text()]
    }),
  )
  if (errors.length) throw new Error('Browser errors found')
  console.log('SMOKE PASS')
} finally {
  await browser.close()
}
