import {
  chapters,
  CORE_RESCUES,
  endingStatus,
  LEGACY_STAGE_MAP,
  type Ending,
  type Point,
  type RescueId,
  type SeedId,
} from './campaign'

export const defaults = {
  quality: 1,
  music: 0.38,
  voice: 0.96,
  sfx: 0.6,
  survival: false,
  subtitles: true,
  sensitivity: 1,
  cameraShake: true,
  difficulty: 'standard' as 'story' | 'standard' | 'expedition',
}

export function fresh() {
  return {
    stage: 0,
    step: 0,
    pos: [0, 8] as Point,
    tool: 0,
    unlocked: 0,
    hp: 100,
    stamina: 100,
    hunger: 100,
    thirst: 100,
    bag: { leaves: 4, bandages: 1, stones: 8, fruit: 2, water: 2 },
    murals: [] as number[],
    rescues: [] as RescueId[],
    seeds: [] as SeedId[],
    evidence: [] as string[],
    seen: [] as number[],
    reply: '',
    barrierDeployed: false,
    revisiting: false,
    ending: '' as Ending | '',
    endingSnapshot: null as null | { ending: Ending; murals: number; rescues: number; elapsed: number },
    defeated: [] as number[],
    pounces: 0,
    elapsed: 0,
    deaths: 0,
    rests: 0,
  }
}

export type Save = ReturnType<typeof fresh>
export type Archive = { version: 2; slot: number; updated: number; save: Save; checkpoint: Save }

const validRescueIds = new Set<string>(CORE_RESCUES.map((r) => r.id))
const validSeedIds = new Set<string>(['root', 'sky', 'flame'])

/** Migrates legacy v1 (8-stage) save objects seamlessly to v2 (12-stage). */
function migrateSave(raw: Record<string, unknown>): Save {
  const base = fresh()
  const oldStage = Number(raw.stage ?? 0)
  const stage =
    Number.isInteger(oldStage) && oldStage >= 0 && oldStage < LEGACY_STAGE_MAP.length
      ? LEGACY_STAGE_MAP[oldStage]
      : 0
  const progress = [
    [0,2,3,3,4,5,5,6], [0,1,3,4,5,5,5,5,6],
    [0,1,2,4,5,5,5,6], [0,1,2,3,4,4,5],
    [0,1,2,3,4,5,6,7], [0,1,2,4,4,4,5],
    [0,0,3,4,4,4,4,8], [0,1,2,3,4,5,6,7,8,9],
  ]
  const oldStep=Number(raw.step)
  const step = progress[oldStage]?.[oldStep]??-1
  const murals = Array.isArray(raw.murals)
    ? [...new Set(raw.murals.filter((m): m is number => Number.isInteger(m) && m >= 0 && m <= 7))]
    : []
  const rescues: RescueId[] = []
  if (stage > 1 || (stage === 1 && step >= 5)) rescues.push('pico')
  if (stage > 7 || (stage === 7 && step>=4)) rescues.push('cub')
  const seeds: SeedId[] = []
  if ((stage>6&&stage<10)||(stage===6&&step>=6)||(stage===11&&step>=6))seeds.push('root')
  if (stage===11&&step>=6)seeds.push('sky')
  if (stage===11||(stage===10&&step===8))seeds.push('flame')
  const ending=raw.ending==='restore'||raw.ending==='seal'||raw.ending==='release'?raw.ending:''
  const unlocked=Math.max(Number(raw.unlocked??0),[0,1,2,2,3,4,4,5,5,5,5,5][stage])

  return {
    ...base,
    ...(raw as Partial<Save>),
    stage,
    step,
    murals,
    rescues,
    seeds,
    evidence: stage>3||stage===3&&step===6?['village_gate']:[],
    barrierDeployed:false,revisiting:false,unlocked,
    ending,
    endingSnapshot:ending?{ending,murals:murals.length,rescues:rescues.length,elapsed:Number(raw.elapsed??0)}:null,
  }
}

export function migrateArchive(raw: unknown): Archive | null {
  if (!raw || typeof raw !== 'object') return null
  const obj = raw as Record<string, unknown>
  if (obj.version === 2) {
    const record=structuredClone(obj) as unknown as Archive
    for(const s of [record.save,record.checkpoint]){
      if(!s || typeof s!=='object'||!Array.isArray(s.evidence)||!Array.isArray(s.rescues))return null
      if(s.revisiting===undefined){
        s.revisiting=false
        if(s.stage===10)s.step=[0,1,3,5,7,8][s.step]??-1
        if(s.rescues.includes('stronghold_fauna')&&!s.rescues.includes('stronghold_bird'))s.rescues.push('stronghold_bird')
        if(s.stage>3&&!s.evidence.includes('village_gate'))s.evidence.push('village_gate')
        if(s.stage===10||s.stage===11&&s.step<6)s.seeds=s.seeds.filter(seed=>seed==='flame')
      }
    }
    return validArchive(record)?record:null
  }
  if (obj.version === 1 && obj.save && typeof obj.save === 'object' && obj.checkpoint && typeof obj.checkpoint === 'object') {
    for(const s of [obj.save,obj.checkpoint] as Record<string,unknown>[]){
      if(!Number.isInteger(s.stage)||Number(s.stage)<0||Number(s.stage)>7||!Number.isInteger(s.step)||
        !Array.isArray(s.pos)||!Array.isArray(s.murals)||!s.bag)return null
    }
    const migrated: Archive = {
      version: 2,
      slot: Number.isInteger(obj.slot) && (obj.slot as number) >= 1 && (obj.slot as number) <= 3 ? (obj.slot as number) : 1,
      updated: typeof obj.updated === 'number' && Number.isFinite(obj.updated) ? obj.updated : Date.now(),
      save: migrateSave(obj.save as Record<string, unknown>),
      checkpoint: migrateSave(obj.checkpoint as Record<string, unknown>),
    }
    return validArchive(migrated) ? migrated : null
  }
  return null
}

export function validArchive(a: Archive) {
  function valid(s: Save) {
    const bounded = (v: number, n: number) => Number.isFinite(v) && v >= 0 && v <= n
    const index = (v: number, n: number) => Number.isInteger(v) && bounded(v, n)
    const list = (l: number[], n: number) =>
      Array.isArray(l) && l.length <= n + 1 && new Set(l).size === l.length && l.every((i) => index(i, n))
    const strList = (l: unknown, allowed?: Set<string>, max = 32) =>
      Array.isArray(l) &&
      l.length <= max &&
      new Set(l).size === l.length &&
      l.every((i) => typeof i === 'string' && (!allowed || allowed.has(i)))
    if (!s || !index(s.stage, chapters.length - 1)) return false
    const { canRelease } = endingStatus(
      Array.isArray(s.murals) ? s.murals.length : 0,
      Array.isArray(s.rescues) ? s.rescues.length : 0,
      Array.isArray(s.evidence)?s.evidence:[],
    )
    const snap=s.endingSnapshot
    if(snap!=null&&(!['restore','cost','seal','release'].includes(snap.ending)||!index(snap.murals,8)||
      !index(snap.rescues,CORE_RESCUES.length)||!bounded(snap.elapsed,1e9)))return false
    if(typeof s.revisiting!=='boolean'||s.revisiting&&s.step!==chapters[s.stage].steps.length)return false
    return (
      index(s.step, chapters[s.stage].steps.length) &&
      Array.isArray(s.pos) &&
      s.pos.length === 2 &&
      bounded(s.pos[0] + 24, 48) &&
      bounded(s.pos[1] + 101, 114) &&
      index(s.unlocked, 5) &&
      index(s.tool, s.unlocked) &&
      list(s.murals, 7) &&
      strList(s.rescues, validRescueIds, CORE_RESCUES.length) &&
      strList(s.seeds, validSeedIds, 3) &&
      strList(s.evidence, undefined, 20) &&
      list(s.seen, 511) &&
      list(s.defeated, 32) &&
      [s.hp, s.stamina, s.hunger, s.thirst].every((v) => bounded(v, 100)) &&
      [s.pounces, s.elapsed, s.deaths, s.rests].every((v) => bounded(v, 1e9)) &&
      s.bag &&
      Object.keys(fresh().bag).every((k) => index(s.bag[k as keyof Save['bag']], 1e5)) &&
      Object.keys(s.bag).length === 5 &&
      typeof s.reply === 'string' &&
      s.reply.length < 300 &&
      typeof s.barrierDeployed === 'boolean' &&
      ['', 'restore', 'cost', 'seal', 'release'].includes(s.ending) &&
      (!s.ending || s.revisiting===true || (s.stage === chapters.length - 1 && s.step === chapters[chapters.length - 1].steps.length)) &&
      (s.ending !== 'release' || canRelease || s.endingSnapshot?.ending==='release')
    )
  }
  return a?.version === 2 && [1,2,3].includes(a.slot)&&Number.isFinite(a.updated)&& valid(a.save) && valid(a.checkpoint) && a.save.stage === a.checkpoint.stage
}

type Result = { records: Archive[]; settings?: Partial<typeof defaults>; backend: string }
const worker = new Worker(new URL('./storage.worker.ts', import.meta.url), { type: 'module' })
const pending = new Map<number, { resolve: (v: Result) => void; reject: (e: Error) => void }>()
let seq = 0
worker.onmessage = ({ data }) => {
  const p = pending.get(data.id)
  if (data.error) p?.reject(new Error(data.error))
  else p?.resolve(data)
  pending.delete(data.id)
}
worker.onerror = (e) => {
  for (const p of pending.values()) p.reject(new Error(e.message))
  pending.clear()
}
export function sqlite(data: { record?: Archive; settings?: typeof defaults } = {}) {
  return new Promise<Result>((resolve, reject) => {
    pending.set(++seq, { resolve, reject })
    worker.postMessage({ id: seq, ...data })
  })
}
