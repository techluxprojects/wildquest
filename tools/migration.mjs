/** Browser regression for a real v1 SQLite file, v1 JSON backups, and ending eligibility.
 * All storage writes stay inside a fresh, disposable Playwright profile. */
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import initSqlJs from 'sql.js'

const executablePath = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({
  executablePath: existsSync(executablePath) ? executablePath : undefined,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const server = await createServer({ server: { host: '127.0.0.1', port: 5190, hmr: false, watch: null } })
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', m => { if(m.type() === 'error') errors.push(m.text()) })
const btn = name => page.getByRole('button', { name, exact: true })
const ready = () => page.waitForFunction(() => document.querySelector('nav button')?.disabled === false)
const archive = (stage, ending = '') => {
  const unlocked = [0, 1, 2, 3, 4, 5, 5, 5][stage]
  const s = {
    stage, step: 0, pos: [0, 8], tool: unlocked, unlocked, hp: 90, stamina: 70, hunger: 96, thirst: 89,
    bag: { leaves: 3, bandages: 1, stones: 6, fruit: 2, water: 2 },
    murals: Array.from({length: stage}, (_, i) => i), seen: [], reply: '', ending: '', defeated: [],
    pounces: 0, elapsed: 950, deaths: 2, rests: 5,
  }
  const save = ending ? { ...s, pos: [0, -89], step: 9, ending, murals: [...s.murals, 7] } : s
  return { version: 1, slot: 1, updated: 1730000000000, save, checkpoint: s }
}
try {
  await server.listen()
  const url = server.resolvedUrls.local[0]
  const SQL = await initSqlJs()
  const fixture = new SQL.Database()
  fixture.run('CREATE TABLE schema_version(version INTEGER PRIMARY KEY); INSERT INTO schema_version VALUES(1);')
  fixture.run('CREATE TABLE save_slot(slot INTEGER PRIMARY KEY, updated INTEGER, data TEXT)')
  const first = archive(4)
  fixture.run('INSERT INTO save_slot VALUES(1,?,?)', [first.updated, JSON.stringify(first)])
  await page.route('**/fixture.html', route =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Migration test</title>' }))
  await page.goto(url + 'fixture.html')
  await page.evaluate(async bytes => {
    const root = await navigator.storage.getDirectory()
    const f = await root.getFileHandle('kestrel-reach.sqlite', { create: true })
    const writer = await f.createWritable()
    await writer.write(new Uint8Array(bytes))
    await writer.close()
  }, Array.from(fixture.export()))
  fixture.close()
  await page.goto(url)
  await ready()
  const loaded = await page.evaluate(async () => (await import('/src/story.ts')).game.records[0])
  if (!loaded) throw Error(JSON.stringify({errors, state: await page.evaluate(async () => {
    const {game} = await import('/src/story.ts')
    const {sqlite} = await import('/src/storage.ts')
    return {reason:game.error,backend:game.backend,db:await sqlite()}
  })}))
  assert.equal(loaded.version, 2)
  assert.equal(loaded.save.stage, 6)
  assert.equal(loaded.checkpoint.stage, 6)
  assert.equal(loaded.save.unlocked, 4)
  assert.equal(loaded.save.elapsed, first.save.elapsed)
  assert.deepEqual(loaded.save.murals, first.save.murals)
  assert.deepEqual(loaded.save.bag, first.save.bag)
  console.log('Real v1 SQLite slot loaded and remapped to Rootstone Caves')
  const indexes = await page.evaluate(async samples => {
    const { migrateArchive } = await import('/src/storage.ts')
    return samples.map(sample => migrateArchive(sample)?.save.stage)
  }, Array.from({length: 8}, (_, i) => archive(i)))
  assert.deepEqual(indexes, [0, 1, 3, 4, 6, 7, 10, 11])
  const combinations = await page.evaluate(async () => {
    const { endingStatus } = await import('/src/campaign.ts')
    const flags = ['deflector', 'village_gate', 'vent', 'cooling']
    let checked = 0
    for (let mask = 0; mask < 16; mask++) {
      const evidence = ['unrelated', ...flags.filter((_, i) => mask & (1 << i))]
      for (let m = 0; m <= 8; m++) for (let r = 0; r <= 7; r++) {
        const result = endingStatus(m, r, evidence)
        if (result.cleanRestore !== (mask === 15) || result.canRelease !== (mask === 15 && m === 8 && r === 7))
          throw Error('Invalid ending for ' + JSON.stringify({m, r, evidence, result}))
        checked++
      }
    }
    return checked
  })
  console.log('All eight stage migrations and', combinations, 'ending eligibility combinations passed')
  await btn('Load game').click()
  await btn('Import slot 2').click()
  await page.locator('input[type=file]').setInputFiles({
    name: 'v1-release.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(archive(7, 'release'))),
  })
  await page.getByText(/Backup imported\.|Import failed\./).waitFor()
  assert.equal(await page.getByText('Backup imported.').count(), 1, 'Legacy release ending rejected during import')
  await page.reload()
  await ready()
  const migrated = await page.evaluate(async () => (await import('/src/story.ts')).game.records.find(r => r.slot === 2))
  assert.equal(migrated.save.stage, 11)
  assert.equal(migrated.save.ending, 'release')
  assert.equal(migrated.save.endingSnapshot?.ending, 'release')
  assert.ok(!migrated.save.rescues.includes('stronghold_bird'), 'legacy saves must not invent new animal rescues')
  const bytes = await page.evaluate(async () => {
    const root = await navigator.storage.getDirectory()
    return Array.from(new Uint8Array(await (await (await root.getFileHandle('kestrel-reach.sqlite')).getFile()).arrayBuffer()))
  })
  const db = new SQL.Database(Uint8Array.from(bytes))
  assert.equal(db.exec('SELECT max(version) FROM schema_version')[0].values[0][0], 2)
  assert.equal(db.exec('SELECT COUNT(*) FROM save_slot')[0].values[0][0], 2)
  assert.equal(db.exec('SELECT COUNT(*) FROM discovery WHERE slot=2')[0].values[0][0], 8)
  assert.equal(db.exec("SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name IN ('animal_rescue','story_choice')")[0].values[0][0], 2)
  db.close()
  assert.deepEqual(errors, [])
  console.log('MIGRATION PASS — v1 JSON release ending persisted through refresh in a v2 database')
} finally {
  await browser.close()
  await server.close()
}
