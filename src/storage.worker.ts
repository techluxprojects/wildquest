import initSqlJs, { type Database } from 'sql.js'
import wasm from 'sql.js/dist/sql-wasm-browser.wasm?url'
import type { Archive } from './storage'

const name = 'kestrel-reach.sqlite'
let db: Database, directory: FileSystemDirectoryHandle | undefined, fallback: IDBDatabase

async function readFile() {
  try {
    directory = await navigator.storage.getDirectory()
    try {
      const file = await (await directory.getFileHandle(name)).getFile()
      return new Uint8Array(await file.arrayBuffer())
    } catch (error) {
      if ((error as DOMException).name === 'NotFoundError') return
      throw error
    }
  } catch (error) {
    if (directory) throw error
    fallback = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open('jungle-quest-sqlite', 1)
      open.onupgradeneeded = () => open.result.createObjectStore('files')
      open.onerror = () => reject(open.error)
      open.onsuccess = () => resolve(open.result)
    })
    return new Promise<Uint8Array | undefined>((resolve, reject) => {
      const get = fallback.transaction('files').objectStore('files').get(name)
      get.onsuccess = () => resolve(get.result)
      get.onerror = () => reject(get.error)
    })
  }
}

async function writeFile() {
  const bytes = db.export()
  if (directory) {
    const handle = await directory.getFileHandle(name, { create: true })
    const writer = await handle.createWritable()
    await writer.write(bytes)
    await writer.close()
  } else
    await new Promise<void>((resolve, reject) => {
      const t = fallback.transaction('files', 'readwrite')
      t.oncomplete = () => resolve()
      t.onabort = () => reject(t.error)
      t.objectStore('files').put(bytes, name)
    })
}

async function connect() {
  const [sql, raw] = await Promise.all([initSqlJs({ locateFile: () => wasm }), readFile()])
  db = new sql.Database(raw?.length ? raw : undefined)
  db.run(`
    CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY);
    INSERT OR IGNORE INTO schema_version VALUES (1);
    CREATE TABLE IF NOT EXISTS save_slot (slot INTEGER PRIMARY KEY, updated INTEGER, data TEXT);
    CREATE TABLE IF NOT EXISTS inventory (slot INTEGER, item TEXT, qty INTEGER, PRIMARY KEY(slot,item));
    CREATE TABLE IF NOT EXISTS discovery (slot INTEGER, mural INTEGER, PRIMARY KEY(slot,mural));
    CREATE TABLE IF NOT EXISTS objective_progress (slot INTEGER PRIMARY KEY, stage INTEGER, step INTEGER, checkpoint TEXT);
    CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY, data TEXT);
  `)
  db.run('CREATE TABLE IF NOT EXISTS ending_snapshot (slot INTEGER PRIMARY KEY, data TEXT)')
  db.run('CREATE TABLE IF NOT EXISTS world_state (slot INTEGER PRIMARY KEY, evidence TEXT, seeds TEXT)')
  // Transactional v1 -> v2 schema migration
  const currentVersion = Number(db.exec('SELECT MAX(version) FROM schema_version')[0]?.values[0][0] ?? 1)
  if (currentVersion < 2) {
    db.run('BEGIN')
    try {
      db.run(`
        CREATE TABLE IF NOT EXISTS animal_rescue (slot INTEGER, animal_id TEXT, status TEXT, PRIMARY KEY(slot,animal_id));
        CREATE TABLE IF NOT EXISTS story_choice (slot INTEGER, choice_key TEXT, choice_value TEXT, PRIMARY KEY(slot,choice_key));
        INSERT OR REPLACE INTO schema_version VALUES (2);
      `)
      db.run('COMMIT')
    } catch (e) {
      db.run('ROLLBACK')
      throw e
    }
  }
}

function store(record: Archive) {
  const { slot, updated, save: s, checkpoint } = record
  db.run('INSERT OR REPLACE INTO save_slot VALUES(?,?,?)', [slot, updated, JSON.stringify(record)])
  db.run('INSERT OR REPLACE INTO objective_progress VALUES(?,?,?,?)', [
    slot,
    s.stage,
    s.step,
    JSON.stringify(checkpoint),
  ])
  db.run('DELETE FROM discovery WHERE slot=?', [slot])
  for (const i of s.murals) db.run('INSERT INTO discovery VALUES(?,?)', [slot, i])
  db.run('DELETE FROM inventory WHERE slot=?', [slot])
  for (const [key, n] of Object.entries({ ...s.bag, tools: s.unlocked }))
    db.run('INSERT INTO inventory VALUES(?,?,?)', [slot, key, n])
  db.run('DELETE FROM animal_rescue WHERE slot=?', [slot])
  for (const animalId of s.rescues ?? [])
    db.run('INSERT INTO animal_rescue VALUES(?,?,?)', [slot, animalId, 'rescued'])
  db.run('REPLACE INTO world_state VALUES(?,?,?)',[slot,JSON.stringify(s.evidence),JSON.stringify(s.seeds)])
  if(s.endingSnapshot)db.run('REPLACE INTO ending_snapshot VALUES(?,?)',[slot,JSON.stringify(s.endingSnapshot)])
  else db.run('DELETE FROM ending_snapshot WHERE slot=?',[slot])
  db.run('DELETE FROM story_choice WHERE slot=?', [slot])
  if (s.reply) db.run('INSERT INTO story_choice VALUES(?,?,?)', [slot, 'leena_reply', s.reply])
  if (s.ending) db.run('INSERT INTO story_choice VALUES(?,?,?)', [slot, 'ending', s.ending])
  if (s.barrierDeployed) db.run('INSERT INTO story_choice VALUES(?,?,?)', [slot, 'barrier_deployed', 'true'])
}

// Serialize writes so an older checkpoint can never finish after a newer one.
let queue = Promise.resolve()
self.onmessage = ({ data }) => {
  queue = queue
    .then(async () => {
      if (!db) await connect()
      const { id, settings, record } = data
      if (record || settings) {
        db.run('BEGIN')
        try {
          if (record) store(record)
          if (settings) db.run('REPLACE INTO settings VALUES(1,?)', [JSON.stringify(settings)])
          db.run('COMMIT')
        } catch (e) {
          db.run('ROLLBACK')
          throw e
        }
        await writeFile()
        self.postMessage({ id })
      } else {
        const rows = db.exec('SELECT data FROM save_slot ORDER BY updated DESC')[0]?.values ?? []
        const raw = db.exec('SELECT data FROM settings WHERE id=1')[0]?.values[0][0]
        self.postMessage({
          id,
          records: rows.map((row) => JSON.parse(String(row[0]))),
          settings: raw && JSON.parse(String(raw)),
          backend: directory ? 'OPFS' : 'IndexedDB',
        })
      }
    })
    .catch((e) => self.postMessage({ id: data.id, error: String(e) }))
}
