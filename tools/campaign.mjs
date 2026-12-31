/** Browser regression for the Vite development server. Walks the real simulation
 * with keyboard events. Extra simulation frames shorten wall-clock test time. */
import { chromium } from 'playwright'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
let server
const executablePath = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({
  executablePath: existsSync(executablePath) ? executablePath : undefined,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
page.on('pageerror', (err) => {
  console.log(err)
  errors.push(err.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    console.log(m.text())
    errors.push(m.text())
  }
})
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
const snap = async (name) => page.screenshot({ path: join(tmpdir(), 'jq-' + name + '.jpg'), quality: 88 })
const btn = (name) => page.getByRole('button', { name, exact: true })
const state = () =>
  page.evaluate(() => {
    const { save: s, mode, busy, error } = window.story.game
    return { stage: s.stage, step: s.step, hp: s.hp, mode, murals: s.murals.length, rescues: s.rescues.length, busy, error }
  })
try {
  if (!process.argv[2]) {
    server = await createServer({ server: { host: '127.0.0.1', port: 5188, hmr: false, watch: null } })
    await server.listen()
  }
  await page.goto(process.argv[2] ?? server.resolvedUrls.local[0])
  await btn('New game').waitFor()
  await page.waitForFunction(() => document.querySelector('nav button')?.disabled === false)
  await snap('start')
  await btn('New game').click()
  await page.locator('.cinema').waitFor({ timeout: 60000 })
  await page.evaluate(async () => {
    window.story = await import('/src/story.ts')
    const { tick } = await import('/src/simulation.ts')
    const { mural, muralIndexForStage, shrine, restorationPoint, repairFor } = await import('/src/campaign.ts')
    const { game: g, objective, waypoint, dist, near } = window.story
    const send = (code, d = true) =>
      window.dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code }))
    const press = (code) => {
      send(code)
      send(code, false)
    }
    const advance = (n = 1) => {
      for (let i = 0; i < n; i++) tick(0.033)
    }
    const walk = (goal, margin = 1) => {
      const s = g.save
      send('ShiftLeft')
      for (let i = 0; dist(goal) > margin; i++) {
        if (i > 260 || g.mode !== 'play')
          throw Error('Route ' + JSON.stringify({ goal, step: s.step, pos: s.pos, hp: s.hp, mode: g.mode }))
        const x = goal[0] - s.pos[0],
          z = goal[1] - s.pos[1]
        const a = ['KeyD', 'KeyA', 'KeyS', 'KeyW']
        const k = Math.abs(x) > Math.abs(z) ? (x > 0 ? 0 : 1) : z > 0 ? 2 : 3
        send(a[k])
        advance()
        send(a[k], false)
      }
      send('ShiftLeft', false)
    }
    window.advance = advance
    window.exitCage = () => {
      const index = g.save.step - 1
      const prop = window.story.chapter().steps[index].prop
      if (prop === 'cub' || prop.startsWith('cage_')) {
        const [x,z] = waypoint(index)
        walk([x, z - 2.65], 0.4)
      }
    }
    window.approach = () => {
      const s = g.save,
        st = objective()
      if (s.hp < 67) press('KeyH')
      if (st.mode === 'raft') {
        for (let i = 0; i < 600 && objective()?.mode === 'raft'; i++) {
          if (s.pos[0] < 5.65) send('KeyD')
          else send('KeyD', false)
          advance()
        }
        send('KeyD', false)
        return 'raft'
      }
      const repair = repairFor(s.stage)
      if (repair && !s.evidence.includes(repair) && st.z <= -40) {
        const point = restorationPoint(s.stage)
        walk([0, point[1]])
        walk(point, 1.35)
        advance(12)
        press('KeyE')
        if (!s.evidence.includes(repair)) throw Error('Repair ' + repair + ' failed at ' + s.pos + ': ' + g.notice)
        walk([0, point[1]])
      }
      const mIdx = muralIndexForStage(s.stage)
      if (mIdx >= 0 && !s.murals.includes(mIdx) && st.z <= -45) {
        walk(shrine, 0.46)
        if (near() === 'shrine') press('KeyE')
        walk([0, -49])
        // Go around the stronghold's concrete support at (13.5, -50).
        if (s.stage === 9) walk([17, -45])
        walk(mural(s.stage), 1.9)
        press('KeyE')
        if (!s.murals.includes(mIdx)) throw Error('Mural ' + JSON.stringify(s))
        if (s.stage === 9) { walk([17, -45]); walk([0, -45]) }
        walk([0, -49])
      }
      if (st.tool) press('Digit' + st.tool)
      const cage = st.prop.startsWith('cage_') || st.prop === 'cub'
      if (cage) {
        const [x,z] = waypoint()
        walk([x, z + 2.55], .28)
      } else walk(waypoint(), st.mode === 'pounce' ? 4 : 1.65)
      advance(12)
      if (s.stamina < 20) advance(56)
      if (cage && near() !== 'goal') throw Error('Cannot interact at the cage entrance')
      return st.rescue ?? ''
    }
    window.action = () => {
      const s = g.save,
        st = objective()
      if (st.mode === 'pounce') {
        for (let i = 0; i < 750 && s.step === 1; i++) {
          if (g.enemies[0].state === 'warn' && g.enemies[0].timer < 0.19 && !g.dodge) press('KeyQ')
          advance()
        }
      } else if (st.mode === 'shot') press('KeyF')
      else {
        press(st.mode === 'climb' ? 'Space' : 'KeyE')
        if (g.travel) advance(130)
      }
      if (g.mode === 'puzzle') return st.puzzle ?? ['mirror']
      if (g.mode === 'dead') throw Error('Death at ' + st.label)
    }
  })
  const expectedMurals = [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8]
  const expectedRescues = [0, 1, 4, 4, 4, 4, 4, 5, 5, 7, 7, 7]
  for (let i = 0; i < 12; i++) {
    await page.locator('.cinema').waitFor()
    await page.keyboard.press('Space')
    await page.locator('.live').waitFor()
    await page.waitForTimeout(480)
    await snap('stage-' + i)
    if (i === 0) {
      console.log(
        'Medium FPS',
        await page.evaluate(async () => {
          const start = performance.now()
          let frames = 0
          while (performance.now() - start < 3500) {
            await new Promise(requestAnimationFrame)
            frames++
          }
          return (frames * 1000) / (performance.now() - start)
        }),
      )
    }
    for (let j = 0; j < 11; j++) {
      const before = await state()
      if (before.mode !== 'play') break
      const event = await page.evaluate(() => window.approach())
      if (event && event !== 'raft') await snap('captive-' + event)
      const puzzle = event === 'raft' ? null : await page.evaluate(() => window.action())
      if (event && event !== 'raft') {
        await page.evaluate(() => window.advance(16))
        await snap('opening-' + event)
        await page.evaluate(() => window.advance(30))
        await snap('freed-' + event)
        assert.ok(await page.evaluate(id => window.story.game.save.rescues.includes(id), event))
        await page.evaluate(() => window.exitCage())
      }
      if (puzzle) {
        if (puzzle[0] === 'mirror') {
          await btn('Rotate left').click()
          for (let t = 0; t < 4; t++) await btn('Rotate right').click()
        } else {
          const names = puzzle[0] === 'One' ? ['Ⅰ', 'Ⅱ', 'Ⅲ'] : puzzle
          await btn(names.at(-1)).click()
          for (const name of names) await btn(name).click()
        }
      }
      await page.waitForTimeout(130)
      const after = await state()
      if (after.step !== before.step + 1)
        throw Error(
          'No progress ' +
            JSON.stringify({
              before,
              after,
              notice: await page.evaluate(() => {
                const g = window.story.game
                return [
                  g.notice,
                  g.save.pos,
                  g.save.pounces,
                  g.save.stamina,
                  g.enemies.map((e) => [e.state, e.at]),
                ]
              }),
            }),
        )
      if (j === 2) await snap('mid-' + i)
    }
    const end = await state()
    console.log(end)
    assert.equal(end.murals, expectedMurals[i])
    assert.equal(end.rescues, expectedRescues[i])
    assert.equal(end.error, '')
    assert.equal(end.mode, i === 11 ? 'decision' : 'complete')
    if (i === 0 || i === 2 || i === 5 || i === 8 || i === 9) await snap('act-' + i)
    if (i === 7) await btn('Where are you?').click()
    if (i < 11) await page.locator('.primary').click()
  }
  await page.waitForFunction(() => !window.story.game.busy)
  const choiceSave = await page.evaluate(() => structuredClone(window.story.game.records[0]))
  const ending = name => page.locator('.ending').filter({ hasText: name })
  assert.deepEqual(choiceSave.save.rescues.slice().sort(),
    ['camp_bird', 'camp_deer', 'camp_monkey', 'cub', 'pico', 'stronghold_bird', 'stronghold_fauna'])
  for (const id of ['village_gate', 'vent', 'deflector', 'cooling']) assert.ok(choiceSave.save.evidence.includes(id))
  assert.ok(await ending('Cost of Survival').isDisabled())
  async function choose(key, title) {
    await ending(key).click()
    await page.locator('.cinema').waitFor()
    await page.waitForTimeout(500)
    await page.keyboard.press('Space')
    await btn('Revisit the choice').waitFor()
    await page.evaluate(async () => { window.story = await import('/src/story.ts') })
    await page.waitForFunction(() => !window.story.game.busy)
    assert.equal(await page.locator('.dialog h2').textContent(), title)
    console.log('Ending', title)
  }
  for (const [key, title] of [['Guardian', 'Keeper of the Reach'], ['Sacrifice', 'A lake without a master'], ['Nature Reborn', 'The eighth impression']]) {
    await choose(key, title)
    if (key !== 'Nature Reborn') await btn('Revisit the choice').click()
  }
  await btn('Main menu').click()
  await btn('Load game').click()
  const download = page.waitForEvent('download')
  await btn('Export slot 1').click()
  const f = await download
  const file = await f.path()
  await btn('Import slot 2').click()
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'slot.json',
      mimeType: 'application/json',
      buffer: await (await import('node:fs/promises')).readFile(file),
    })
  await page.getByText('Backup imported.').waitFor()
  await page.reload()
  await btn('Continue').click()
  await page.getByText('The eighth impression', { exact: true }).waitFor()
  await snap('outcome')
  // Exercise the incomplete restoration branch using a separate, imported
  // pre-choice fixture. Never change the main playthrough's in-memory state.
  await btn('Main menu').click()
  await btn('Load game').click()
  await btn('Import slot 3').click()
  for (const s of [choiceSave.save, choiceSave.checkpoint]) s.evidence = s.evidence.filter(id => id !== 'vent')
  await page.locator('input[type=file]').setInputFiles({
    name:'unrepaired-vent.json',mimeType:'application/json',buffer: Buffer.from(JSON.stringify(choiceSave)),
  })
  await page.getByText('Backup imported.').waitFor()
  await page.reload()
  await btn('Continue').click()
  await ending('Cost of Survival').waitFor()
  assert.ok(await ending('Guardian').isDisabled())
  assert.ok(await ending('Nature Reborn').isDisabled())
  await choose('Cost of Survival', 'Scarred waters')
  await btn('Continue exploring').click()
  await page.locator('.live').waitFor()
  assert.equal(await page.evaluate(async () => (await import('/src/story.ts')).game.save.endingSnapshot.ending), 'cost')
  assert.deepEqual(errors, [])
  console.log('CAMPAIGN PASS')
} finally {
  await browser.close()
  await server?.close()
}
