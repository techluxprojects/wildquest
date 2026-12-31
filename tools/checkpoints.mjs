/** Run with node tools/checkpoints.mjs [fresh dev URL].
 * The disposable browser context owns a separate, real SQLite save file. */
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'

// An existing HMR server may resolve static and dynamic imports of story.ts
// to separate revisions, giving the test an unrelated copy of game state.
let server
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({
  executablePath: existsSync(chrome) ? chrome : undefined,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const button = (name) => page.getByRole('button', { name, exact: true })
const loaded = async () => {
  await page.waitForFunction(() => document.querySelector('nav button')?.disabled === false)
  await page.evaluate(async () => { window.checkpointGame = (await import('/src/story.ts')).game })
}
const flushed = () => page.waitForFunction(() => !window.checkpointGame.busy)
const readSlot = () =>
  page.evaluate(async () => {
    const { sqlite } = await import('/src/storage.ts')
    const { records, backend } = await sqlite()
    const { game } = await import('/src/story.ts')
    if (game.error) throw Error(game.error)
    if (records.length !== 1 || records[0].slot !== 1) throw Error('Unexpected slots in SQLite')
    if (backend === 'OPFS') {
      const root = await navigator.storage.getDirectory()
      const file = await (await root.getFileHandle('kestrel-reach.sqlite')).getFile()
      if ((await file.slice(0, 15).text()) !== 'SQLite format 3') throw Error('Invalid SQLite file header')
    }
    return { backend, ...records[0] }
  })
try {
  if (!process.argv[2]) {
    server = await createServer({ server: { host: '127.0.0.1', port: 5189, hmr: false, watch: null } })
    await server.listen()
  }
  await page.goto(process.argv[2] ?? server.resolvedUrls.local[0])
  await loaded()
  await button('New game').click()
  await page.locator('.cinema').waitFor({ timeout: 60000 })
  await page.keyboard.press('Space')
  await page.locator('.live').waitFor()
  // Move with game inputs. Advance extra frames to avoid real-time combat waits.
  const checkpoint = await page.evaluate(async () => {
    const { game: g, waypoint, dist, near } = await import('/src/story.ts')
    const { tick } = await import('/src/simulation.ts')
    const { shrine } = await import('/src/campaign.ts')
    const send = (code, down) => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
    const frames = (n) => {
      for (let i = 0; i < n; i++) tick(1 / 30)
    }
    const walk = (target) => {
      send('ShiftLeft', true)
      for (let i = 0; dist(target) > 0.5; i++) {
        if (i > 240 || g.mode !== 'play')
          throw Error(
            'Unreachable destination ' +
              JSON.stringify({ target, pos: g.save.pos, keys: [...g.keys], mode: g.mode }),
          )
        const dx = target[0] - g.save.pos[0],
          dz = target[1] - g.save.pos[1]
        const key = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'KeyD' : 'KeyA') : dz > 0 ? 'KeyS' : 'KeyW'
        send(key, true)
        frames(1)
        send(key, false)
      }
      send('ShiftLeft', false)
    }
    const use = (kind) => {
      frames(10)
      if (near() !== kind) throw Error('Expected ' + kind + ', got ' + near())
      send('KeyE', true)
      send('KeyE', false)
    }
    for (let i = 0; i < 3; i++) {
      walk(waypoint())
      use('goal')
    }
    walk(shrine)
    use('shrine')
    window.checkpointFixture = { walk, use, frames }
    return structuredClone(g.checkpoint)
  })
  assert.equal(checkpoint.step, 3)
  assert.equal(checkpoint.rests, 1)
  assert.equal(checkpoint.hp, 100)
  assert.equal(checkpoint.tool, 1)
  await flushed()
  const first = await readSlot()
  assert.deepEqual(first.checkpoint, checkpoint)
  assert.deepEqual(first.save, checkpoint)
  console.log('Shrine saved in SQLite via', first.backend)
  const death = await page.evaluate(async () => {
    const { game: g, waypoint } = await import('/src/story.ts')
    const { walk, use, frames } = window.checkpointFixture
    walk(waypoint())
    use('goal')
    walk(g.enemies[0].home)
    let damaged = false
    for (let i = 0; i < 3000 && g.mode === 'play'; i++) {
      frames(1)
      if (g.save.hp > 0 && g.save.hp < 100) damaged = true
    }
    return { damaged, step: g.save.step, hp: g.save.hp, mode: g.mode }
  })
  assert.deepEqual(death, { damaged: true, step: 4, hp: 0, mode: 'dead' })
  await button('Return to checkpoint').click()
  await page.locator('.live').waitFor()
  await flushed()
  const restored = await readSlot()
  assert.deepEqual(restored.checkpoint, checkpoint)
  assert.deepEqual(restored.save, { ...checkpoint, elapsed: restored.save.elapsed, deaths: 1 })
  assert.ok(restored.save.elapsed > checkpoint.elapsed)
  console.log('Snake damage, death, objective rollback and shrine respawn passed')

  await page.reload()
  await loaded()
  assert.deepEqual(await readSlot(), restored)
  await button('Load game').click()
  await button('Import slot 2').click()
  const invalid = { ...restored, save: { ...restored.save, step: 9999 } }
  await page.locator('input[type=file]').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(invalid)),
  })
  await page.getByText('Import failed. Choose a Jungle Quest slot export.').waitFor()
  assert.deepEqual(await readSlot(), restored)
  await page.reload()
  await loaded()
  await button('Continue').click()
  await page.locator('.live').waitFor({ timeout: 60000 })
  const resumed = await page.evaluate(async () => {
    const { game: g, objective } = await import('/src/story.ts')
    return {
      pos: g.save.pos,
      stage: g.save.stage,
      step: g.save.step,
      objective: objective().label,
      deaths: g.save.deaths,
    }
  })
  assert.deepEqual(resumed, {
    pos: checkpoint.pos,
    stage: 0,
    step: 3,
    objective: 'Gather dry wood and repair the radio',
    deaths: 1,
  })
  assert.deepEqual(errors, [])
  console.log('CHECKPOINT PASS — refresh, invalid import rejection and Continue verified')
} finally {
  await browser.close()
  await server?.close()
}
