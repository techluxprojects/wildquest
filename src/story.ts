import { useSyncExternalStore } from 'react'
import {
  chapters,
  endingStatus, repairFor, restorationPoint, repairs,
  mural,
  muralIndexForStage,
  shrine,
  tools,
  type Point,
  type Ending,
} from './campaign'
import { fresh, migrateArchive, sqlite, validArchive, type Archive, type Save } from './storage'
import { settings, mix, music, stopLine, voice, effect } from './sound'
import { trail } from './terrain'
import type { Species, Motion } from './Actors'

export type Mode =
  | 'menu'
  | 'loading'
  | 'intro'
  | 'play'
  | 'pause'
  | 'journal'
  | 'map'
  | 'puzzle'
  | 'complete'
  | 'decision'
  | 'finale'
  | 'credits'
  | 'dead'
export type Hazard = {
  x: number
  y: number
  z: number
  homeX: number
  homeY: number
  homeZ: number
  vx: number
  vy: number
  vz: number
  rotX: number
  rotZ: number
  phase: 'warn' | 'fall' | 'rest'
  timer: number
  scale: number
}
export type Enemy = {
  kind: Species
  at: Point
  home: Point
  state: 'patrol' | 'hunt' | 'warn' | 'attack' | 'retreat' | 'gone'
  timer: number
  hp: number
  angle: number
}
const enemySets: [Species, number, number][][] = [
  // 00 Broken Shore
  [['snake', 1, -40]],
  // 01 The Green Wall
  [
    ['wolf', -4, -26],
    ['wolf', 2, -32],
    ['wolf', 4, -38],
  ],
  // 02 The Prison of Beasts
  [
    ['guard', 2.5, -14],
    ['guard', -2.5, -34],
    ['guard', 3, -64],
  ],
  // 03 The Drowned Village
  [
    ['snake', 1, -28],
    ['snake', -3, -64],
  ],
  // 04 The Backward River
  [['croc', 2, -24]],
  // 05 The Devil's Pass
  [['eagle', 2, -36]],
  // 06 Rootstone Caves
  [
    ['spider', -2, -16],
    ['spider', 2, -22],
    ['spider', -3, -52],
  ],
  // 07 Jaguar Territory
  [
    ['jaguar', 1, -26],
    ['eagle', 2, -74],
  ],
  // 08 The Sky Sanctuary
  [
    ['eagle', -2, -24],
    ['eagle', 3, -54],
  ],
  // 09 Rourke's Stronghold
  [
    ['guard', 2.5, -14],
    ['guard', -2.5, -36],
    ['guard', 3, -72],
  ],
  // 10 The Ember Temple
  [
    ['guard', 2, -12],
    ['guard', -2, -36],
  ],
  // 11 The Heart of the Island
  [['rourke', 0, -64]],
]
export function restMotion(): Motion {
  return { speed: 0, action: 'idle', tool: 0, time: 0 }
}
export const game = {
  mode: 'menu' as Mode,
  save: fresh(),
  checkpoint: fresh(),
  records: [] as Archive[],
  slot: 1,
  ready: false,
  backend: '',
  error: '',
  busy: 0,
  saved: 0,
  version: 0,
  session: 0,
  enemies: [] as Enemy[],
  motion: restMotion(),
  yaw: 0,
  pitch: 0.29,
  zoom: 5.3,
  angle: 0,
  aim: false,
  keys: new Set<string>(),
  time: 0,
  sceneTime: 0,
  notice: '',
  until: 0,
  lineUntil: 0,
  lock: 0,
  dodge: 0,
  immune: 0,
  attack: 0,
  action: 0,
  crouch: false,
  puzzle: 0,
  mirror: 0,
  jump: 0,
  vy: 0,
  speed: 0,
  travel: null as null | { start: Point; end: Point; t: number; kind: string },
  lure: null as Point | null,
  lureEnd: 0,
  shot: null as null | { from: Point; to: Point; t: number },
  fire: 0,
  stepTime: 0,
  lastSave: 0,
  damage: 0,
  fps: 0,
  focus: false,
  hazards: [] as Hazard[],
  eventAt: -100,
}
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
export const useGame = () => useSyncExternalStore(subscribe, () => game.version)
export function emit() {
  game.version++
  listeners.forEach((fn) => fn())
}
export function setMode(m: Mode) {
  game.mode = m
  game.keys.clear()
  game.aim = false
  game.sceneTime = 0
  if (m !== 'play' && document.pointerLockElement) document.exitPointerLock()
  emit()
}
export const chapter = () => chapters[game.save.stage]
export const objective = () => chapter().steps[game.save.step]
export const dist = (a: Point, b: Point = game.save.pos) => Math.hypot(a[0] - b[0], a[1] - b[1])
export function waypoint(i = game.save.step): Point {
  const s = game.save.stage,
    z = chapter().steps[i].z
  return [s === 4 && z >= -55 ? 0 : trail(s, z), z]
}
export function notify(text: string, seconds = 4) {
  game.notice = text
  game.until = game.time + seconds
  emit()
}
function failure(error: unknown) {
  console.error('Save failed', error)
  game.error = 'SQLite could not write to this browser. Export your slot before leaving.'
  emit()
}
export async function initialize() {
  try {
    const result = await sqlite()
    game.backend = result.backend
    game.records = result.records.map(migrateArchive).filter((r): r is Archive => !!r)
    if (result.settings) Object.assign(settings, result.settings)
    if (result.records.length !== game.records.length)
      game.error = 'A save from another version could not be opened.'
  } catch (e) {
    failure(e)
  }
  game.ready = true
  emit()
}
export function saveSettings() {
  mix()
  sqlite({ settings }).catch(failure)
  emit()
}
export function persist(checkpoint = false) {
  const s = game.save
  if (checkpoint) game.checkpoint = structuredClone(s)
  const record: Archive = structuredClone({
    version: 2 as const,
    slot: game.slot,
    updated: Date.now(),
    save: s,
    checkpoint: game.checkpoint,
  })
  game.records = [record, ...game.records.filter((a) => a.slot !== record.slot)]
  game.lastSave = game.time
  game.busy++
  emit()
  return sqlite({ record })
    .then(() => {
      game.saved = performance.now()
    })
    .catch(failure)
    .finally(() => {
      game.busy--
      emit()
    })
}
export function importSlot(raw: unknown, slot: number) {
  const a = migrateArchive(raw)
  if (!a || !validArchive(a)) throw new Error('Choose a valid Jungle Quest slot export.')
  const record = { ...a, updated: Date.now(), slot }
  return sqlite({ record }).then(() => {
    game.records = [record, ...game.records.filter((r) => r.slot !== slot)]
    emit()
  })
}
export function exportSlot(a: Archive) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(a)], { type: 'application/json' }))
  link.download = 'jungle-quest-' + a.slot + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
function populate() {
  const g = game,
    s = g.save
  g.enemies = s.revisiting ? [] : enemySets[s.stage].map(([kind, offset, z], index) => {
    const x = (s.stage === 4 ? 0 : trail(s.stage, z)) + offset
    return {
      kind,
      at: [x, z],
      home: [x, z],
      state: s.defeated.includes(index) ? 'gone' : 'patrol',
      timer: 0,
      hp: kind === 'wolf' ? 3 : 2,
      angle: Math.PI,
    }
  })
  Object.assign(g, {
    motion: restMotion(),
    yaw: 0,
    pitch: 0.29,
    angle: 0,
    aim: false,
    time: 0,
    notice: '',
    until: 0,
    lineUntil: 0,
    lock: 0,
    dodge: 0,
    immune: 0,
    attack: 0,
    action: 0,
    crouch: false,
    puzzle: 0,
    mirror: 0,
    jump: 0,
    vy: 0,
    speed: 0,
    travel: null,
    lure: null,
    lureEnd: 0,
    shot: null,
    fire: 0,
    stepTime: 0,
    lastSave: 0,
    damage: 0,
    focus: false,
    hazards: [],
    eventAt: -100,
  })
  g.session++
}
export function start(slot: number, a?: Archive) {
  game.slot = slot
  game.save = a ? structuredClone(a.save) : fresh()
  game.checkpoint = a ? structuredClone(a.checkpoint) : fresh()
  populate()
  music(game.save.stage)
  if (!a) persist(true)
  game.focus = !!a
  setMode('loading')
}
export function arrived() {
  if (game.mode !== 'loading') return
  const s = game.save
  if (s.revisiting) setMode('play')
  else if (s.ending) setMode('credits')
  else if (!objective()) setMode(s.stage === chapters.length - 1 ? 'decision' : 'complete')
  else if (game.focus) {
    game.focus = false
    setMode('play')
  } else {
    setMode('intro')
    if (s.stage === 0) voice(0)
  }
}
export function skip() {
  const m = game.mode
  if (m !== 'intro' && m !== 'finale') return
  stopLine()
  setMode(m === 'intro' ? 'play' : 'credits')
}
export function mainMenu() {
  if (game.mode === 'pause' && !game.travel) persist()
  stopLine()
  setMode('menu')
  music(0)
}
export function retry() {
  const s = game.save
  const deaths = s.deaths + (game.mode === 'dead' ? 1 : 0)
  game.save = { ...structuredClone(game.checkpoint), hp: 100, deaths, elapsed: s.elapsed }
  populate()
  persist()
  setMode('play')
}
export function nextStage() {
  const s = game.save
  if (s.stage === chapters.length - 1 || objective()) return
  Object.assign(s, {
    stage: s.stage + 1,
    pos: [0, 8],
    step: 0,
    hp: 100,
    stamina: 100,
    hunger: 100,
    thirst: 100,
    seen: [],
    defeated: [],
    pounces: 0,
  })
  s.bag.water = Math.max(2, s.bag.water)
  s.bag.fruit = Math.max(2, s.bag.fruit)
  s.bag.stones = 8
  populate()
  persist(true)
  stopLine()
  music(s.stage)
  setMode('loading')
}
// Return trips use finished levels and preserve the original ending in a separate snapshot.
export function revisit(stage:number){
  const s=game.save
  if(!(s.revisiting||s.endingSnapshot||(s.stage===11&&!objective()))||!chapters[stage])return
  stopLine()
  Object.assign(s,{stage,step:chapters[stage].steps.length,pos:[0,8],revisiting:true,
    hp:100,stamina:100,seen:[],defeated:[],hunger:100,thirst:100})
  populate()
  game.enemies=[]
  persist(true)
  music(stage)
  setMode('loading')
}
export function returnToHeart(){
  const s=game.save
  if(!s.revisiting)return
  s.stage=11
  s.step=chapters[11].steps.length
  s.pos=waypoint(s.step-1)
  s.revisiting=false
  s.seen=[];s.defeated=[]
  populate()
  music(11)
  persist(true)
  setMode(s.ending?'credits':'decision')
}
export function finish(choice: Ending) {
  if (game.mode !== 'decision') return
  const s=game.save
  const {canRelease,cleanRestore}=endingStatus(s.murals.length,s.rescues.length,s.evidence)
  if(s.stage!==11||objective()||s.seeds.length!==3)return
  if((choice==='restore'&&!cleanRestore)||(choice==='cost'&&cleanRestore))return
  if (choice === 'release' && !canRelease) return
  game.save.ending = choice
  game.save.endingSnapshot ??= {
    ending: choice,
    murals: game.save.murals.length,
    rescues: game.save.rescues.length,
    elapsed: game.save.elapsed,
  }
  stopLine()
  persist()
  setMode('finale')
}
export function complete() {
  const g = game,
    s = g.save,
    st = objective()
  if (!st) return
  if (st.give) {
    s.tool = st.give
    s.unlocked = Math.max(s.unlocked, st.give)
  }
  if (st.rescue && !s.rescues.includes(st.rescue)) s.rescues.push(st.rescue)
  if (st.seed && !s.seeds.includes(st.seed)) s.seeds.push(st.seed)
  if (st.evidence && !s.evidence.includes(st.evidence)) s.evidence.push(st.evidence)
  if (s.stage === 5 && st.prop === 'barrier') s.barrierDeployed = true
  if(st.rescue==='stronghold_fauna'&&!s.rescues.includes('stronghold_bird'))s.rescues.push('stronghold_bird')
  if(s.stage===3&&s.step===chapter().steps.length-1&&!s.evidence.includes('village_gate'))s.evidence.push('village_gate')
  if(s.stage===9&&st.prop==='leena')s.bag.leaves-=2
  if(s.stage===9&&s.step===chapter().steps.length-1)s.seeds=s.seeds.filter(id=>id==='flame')
  if(s.stage===11&&s.step===5)s.seeds=['root','sky','flame']
  const [x, z] = waypoint()
  g.angle = Math.atan2(s.pos[0] - x, s.pos[1] - z)
  if (st.tool === 1 || st.tool === 5) g.attack = 0.48
  s.step++
  g.puzzle = 0
  g.mirror = 0
  g.action = 0.6
  g.lock = 0.3
  g.eventAt = g.time
  const prefix = st.give
    ? tools[st.give] + ' equipped  •  '
    : st.rescue
      ? 'Rescued!  •  '
      : st.seed
        ? 'Heart Seed recovered  •  '
        : ''
  notify(prefix + st.note, 5)
  if (!objective()) {
    if (s.stage) voice(s.stage)
    setMode(s.stage === chapters.length - 1 ? 'decision' : 'complete')
  } else if (g.mode === 'puzzle') setMode('play')
  persist()
}
export function solve(value: string) {
  if (game.mode !== 'puzzle') return
  const st = objective()
  if (st.mode === 'mirror') {
    game.mirror = (game.mirror + Number(value) + 8) % 8
    if (game.mirror === 3) complete()
  } else if (st.puzzle) {
    if (st.puzzle[game.puzzle] === value) {
      if (++game.puzzle === st.puzzle.length) complete()
    } else {
      game.puzzle = 0
      notify('The mechanism resets. Try the first symbol again.')
    }
  }
  emit()
}
export function near() {
  const s = game.save,
    st = objective(),
    mIdx = muralIndexForStage(s.stage)
  const repair=repairFor(s.stage)
  if(repair&&!s.evidence.includes(repair)&&dist(restorationPoint(s.stage))<2.9)return 'repair'
  if (st && dist(waypoint()) <= (st.mode === 'grapple' ? 4.5 : 3.2)) return 'goal'
  if (mIdx >= 0 && !s.murals.includes(mIdx) && dist(mural(s.stage)) < 3.4) return 'mural'
  if (dist(shrine) < 3.3) return 'shrine'
  if (st?.mode === 'shot' && dist(waypoint()) <= 13) return 'goal'
  if (!st && dist(waypoint(s.step - 1)) < 4) return 'exit'
  return ''
}
export function prompt() {
  switch (near()) {
    case 'goal': {
      const st = objective()
      if (st.tool && st.tool !== game.save.tool) return [String(st.tool), 'Equip ' + tools[st.tool]]
      if (st.mode === 'pounce') return ['Q', 'Dodge the pounce  •  ' + game.save.pounces + ' / 2']
      if (st.mode === 'raft') return ['A D', 'Steer around the rocks']
      if (st.mode === 'shot') return ['Click', game.save.stage===10?'Strike the bronze chime':'Fire sling at the fruit']
      return [st.mode === 'climb' ? 'Space' : 'E', st.label]
    }
    case 'shrine':
      return ['E', 'Rest & save at '+chapter().checkpointName]
    case 'repair':
      return ['E','Restore '+repairs.find(r=>r.stage===game.save.stage)?.name]
    case 'mural':
      return ['E', 'Trace the hidden mural']
    case 'exit':
      return ['E', game.save.revisiting?'Return to the Heart':'Finish stage']
  }
}
export function interact() {
  const g = game,
    s = g.save,
    st = objective()
  if (g.mode !== 'play' || g.travel || g.lock > 0 || s.hp <= 0) return
  switch (near()) {
    case 'mural': {
      const mIdx = muralIndexForStage(s.stage)
      if (mIdx >= 0 && !s.murals.includes(mIdx)) {
        s.murals.push(mIdx)
        notify('Mural ' + s.murals.length + ' / 8  •  ' + chapter().mural, 7)
        persist()
      }
      return
    }
    case 'repair': {
      const id=repairFor(s.stage)
      if(!id||s.evidence.includes(id))return
      s.evidence.push(id)
      if(id==='deflector')s.barrierDeployed=true
      effect('metal')
      g.action=.75
      notify(repairs.find(r=>r.id===id)?.name+' restored. Water is moving freely again.')
      persist()
      return
    }
    case 'shrine':
      if (st?.mode === 'raft') return notify('Land the raft before resting.')
      s.hp = s.stamina = s.thirst = s.hunger = 100
      s.rests++
      s.bag.leaves = Math.max(4, s.bag.leaves)
      s.bag.stones = 8
      s.bag.water = 2
      s.bag.fruit = 2
      persist(true)
      notify('Keeper shrine  •  Checkpoint saved and supplies restored')
      return
    case 'exit':
      if(s.revisiting)return returnToHeart()
      setMode(s.stage === chapters.length - 1 ? 'decision' : 'complete')
      return
    case 'goal':
      break
    default:
      return
  }
  if (st.tool && s.tool !== st.tool)
    return notify('Press ' + st.tool + ' to equip the ' + tools[st.tool].toLowerCase() + ' first.')
  if (st.mode === 'puzzle' || st.mode === 'mirror') {
    g.notice = ''
    g.puzzle = 0
    g.mirror = 0
    setMode('puzzle')
    return
  }
  if (st.mode === 'pounce' || st.mode === 'raft') return
  if (st.mode === 'shot') return notify('Face the target and click to fire the sling.')
  if (st.mode === 'climb' || st.mode === 'grapple') {
    if (s.stamina < 18) return notify('Rest a moment to recover stamina.')
    const endZ = st.z - (st.mode === 'climb' ? 5 : 9)
    g.travel = { start: [...s.pos], end: [trail(s.stage, endZ), endZ], t: 0, kind: st.mode }
    s.stamina -= 18
    g.jump = 0
    g.vy = 0
    effect('whoosh')
    return
  }
  if (s.stage === 9 && st.prop === 'leena' && s.bag.leaves < 2)
    return notify('Rest at the teal shrine to collect two healing leaves.')
  if (st.tool) effect(st.rescue ? 'metal' : 'whoosh', st.tool === 2 ? 0.7 : 1)
  else if (st.rescue) effect('metal')
  complete()
}
export function useItem(key: string) {
  const s = game.save,
    b = s.bag
  if (key === 'heal') {
    if (s.hp >= 100) return notify('Health is full.')
    if (!b.bandages && b.leaves >= 2) {
      b.leaves -= 2
      b.bandages++
    }
    if (!b.bandages) return notify('Collect healing leaves at a shrine.')
    b.bandages--
    s.hp = Math.min(100, s.hp + 46)
    notify('Bandage used.')
  }
  if (key === 'eat' && b.fruit) {
    b.fruit--
    s.hunger = 100
  }
  if (key === 'drink' && b.water) {
    b.water--
    s.thirst = 100
  }
  if (key === 'stones') {
    b.stones = 8
    notify('Collected smooth sling stones.')
  }
  if (!game.travel) persist()
  emit()
}
export function reveal(s: Save) {
  const x = Math.floor((s.pos[0] + 24) / 6),
    z = Math.floor((s.pos[1] + 100) / 6)
  const id = x + z * 8
  if (!s.seen.includes(id)) s.seen.push(id)
}
