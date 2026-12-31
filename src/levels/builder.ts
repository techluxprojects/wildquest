import * as T from 'three'
import { height, rng } from '../terrain'

export type P = [number, number, number]
export interface Level {
  horizon: string
  sky: string
  sun: string
  groundLight: string
  ambient: number
  sunlight: number
  fog: number
  path: string
  soil: string
  edge: string
  stone: string
  moss: string
  foliage: string[]
  water?: { y: number; color: string; foam: string }
  weather: 'sand' | 'pollen' | 'rain' | 'mist' | 'spores' | 'wind' | 'storm' | 'sparks'
  enclosed?: boolean
  decorate: (b: Builder) => void
}
export type Shape =
  | 'stone'
  | 'crown'
  | 'block'
  | 'shaft'
  | 'taper'
  | 'spire'
  | 'plank'
  | 'ring'
  | 'disk'
  | 'fern'
  | 'grass'
  | 'frond'
  | 'blade'
  | 'glow'
  | 'panel'
  | 'rope'
  | 'crystal'
interface Batch {
  shape: Shape
  matrices: T.Matrix4[]
  colors: T.Color[]
}
export const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)

export class Builder {
  batches = new Map<Shape, Batch>()
  rand: () => number
  constructor(
    public stage: number,
    public quality: number,
    public level: Level,
  ) {
    this.rand = rng(721 + stage * 19)
  }
  y(x: number, z: number) {
    return height(this.stage, x, z)
  }
  pick(arr: string[]) {
    return arr[Math.floor(this.rand() * arr.length)]
  }
  add(shape: Shape, p: P, scale: P, col: string, rotation: P | T.Quaternion = [0, 0, 0]) {
    let batch = this.batches.get(shape)
    if (!batch) {
      batch = { shape, matrices: [], colors: [] }
      this.batches.set(shape, batch)
    }
    const q =
      rotation instanceof T.Quaternion
        ? rotation
        : new T.Quaternion().setFromEuler(new T.Euler(...rotation, 'YXZ'))
    const m = new T.Matrix4().compose(new T.Vector3(...p), q, new T.Vector3(...scale))
    batch.matrices.push(m)
    batch.colors.push(new T.Color(col))
  }
  beam(start: P, end: P, w: number, col: string, shape: Shape = 'shaft', depth = w) {
    const a = new T.Vector3(...start),
      b = new T.Vector3(...end),
      v = b.clone().sub(a)
    const q = new T.Quaternion().setFromUnitVectors(up, v.clone().normalize())
    this.add(shape, a.lerp(b, 0.5).toArray(), [w, v.length(), depth], col, q)
  }
  rock(x: number, y: number, z: number, r: number, h: number, c = this.level.stone, depth = r * 0.86) {
    this.add('stone', [x, y, z], [r, h, depth], c, [
      (this.rand() - 0.5) * 0.19,
      this.rand() * tau,
      (this.rand() - 0.5) * 0.27,
    ])
  }
  lantern(x: number, y: number, z: number, scale = 1, c = '#ffbd56') {
    this.add('glow', [x, y, z], [0.14 * scale, 0.28 * scale, 0.14 * scale], c)
    for (const sign of [-1, 1])
      this.add(
        'shaft',
        [x, y + sign * 0.27 * scale, z],
        [0.17 * scale, 0.06 * scale, 0.17 * scale],
        '#442622',
      )
  }
  palm(x: number, y: number, z: number, s: number) {
    const tilt = (this.rand() - 0.5) * 4,
      dx = Math.cos(tilt) * s,
      dz = Math.sin(tilt) * s,
      h = s * (6 + this.rand() * 3)
    let root: P = [x, y - 0.5, z]
    for (let i = 1; i <= 6; i++) {
      const f = i / 6
      const tip: P = [x + dx * f * f * 2, y + h * f, z + dz * f * f * 2]
      this.beam(root, tip, s * (0.32 - f * 0.15), i % 2 ? '#75513e' : '#654634')
      root = tip
    }
    for (let i = 0; i < 11; i++) {
      const size = (0.85 + this.rand() * 0.42) * s
      this.add('frond', root, [size, size, size], this.pick(this.level.foliage), [
        ((i % 3) - 1) * 0.47,
        (i * tau) / 11 + tilt,
        0.15 * (this.rand() - 0.5),
      ])
    }
    for (let i = 0; i < 3; i++)
      this.rock(
        root[0] + Math.sin(2 * i) * s * 0.26,
        root[1] - 0.14,
        root[2] + Math.cos(2 * i) * s * 0.26,
        0.18 * s,
        0.22 * s,
        '#a07436',
      )
  }
  tree(x: number, y: number, z: number, r: number, far = false) {
    const h = (9 + this.rand() * 7) * (0.8 + r * 0.32),
      tx = x + (this.rand() - 0.5) * 2.4,
      tz = z + (this.rand() - 0.5) * 2.4
    const bark = this.pick(['#40352d', '#453031', '#4a3c31', '#54432f'])
    this.beam([x, y - 1, z], [tx, y + h, tz], r * 1.25, bark, 'taper')
    if (!far) {
      for (let i = 0; i < 5; i++) {
        const a = i * 1.25 + this.rand() * 0.5,
          dx = Math.sin(a) * r * 2.9,
          dz = Math.cos(a) * r * 2.9
        this.beam(
          [x + dx, this.y(x + dx, z + dz) - 0.26, z + dz],
          [x, y + r * 3.5, z],
          r * 0.5,
          bark,
          'taper',
        )
      }
    }
    const n = far ? 2 : 4
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        dx = Math.cos(a) * (0.6 + this.rand() * 3.3),
        dz = Math.sin(a) * (0.6 + this.rand() * 3.3)
      const hy = y + h - this.rand() * 3.5,
        w = 2.1 + this.rand() * 2.3
      if (!far) this.beam([tx, y + h * 0.55, tz], [tx + dx, hy, tz + dz], r * 0.58, bark, 'taper')
      this.add('crown', [tx + dx, hy, tz + dz], [w, w * 0.55, w * 0.89], this.pick(this.level.foliage), [
        0,
        a,
        0.12,
      ])
      if (!far && i === 0) {
        for (let j = 0; j < 4; j++) {
          const p: P = [tx + dx + j * 0.4, hy, tz + dz],
            q: P = [p[0] - 0.3, hy - 3 - this.rand() * 4, p[2] + 0.2]
          this.beam(p, q, 0.04, '#2f4c21', 'rope')
        }
      }
    }
  }
  column(x: number, y: number, z: number, r: number, h: number) {
    const stone = this.level.stone,
      trim = this.stage === 11 ? '#9b6231' : '#987244'
    this.add('shaft', [x, y + h * 0.5 - 0.4, z], [r * 0.75, h, r * 0.75], stone)
    for (const [pos, wide, deep, color] of [
      [0, 1.17, 1, stone],
      [0.62, 0.94, 0.32, trim],
      [1.18, 0.82, 0.74, stone],
      [1.59, 0.85, 0.13, trim],
      [h - 1, 0.84, 0.22, trim],
      [h - 0.55, 1, 0.64, stone],
      [h, 1.4, 0.52, stone],
    ] as const) {
      this.add('shaft', [x, y + pos, z], [r * wide, deep, r * wide], color)
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      this.add(
        'block',
        [x + r * 0.69 * Math.cos(a), y + h * 0.5, z + r * 0.69 * Math.sin(a)],
        [r * 0.15, h * 0.85, r * 0.16],
        trim,
        [0, -a, 0],
      )
    }
  }
  // Fine strands along a bowed catenary
  cable(a: P, b: P, sag: number, r = 0.035, c = '#423022') {
    let prev = a
    for (let j = 1; j <= 10; j++) {
      const t = j / 10,
        p: P = [
          a[0] + (b[0] - a[0]) * t,
          a[1] + (b[1] - a[1]) * t - sag * t * (1 - t) * 4,
          a[2] + (b[2] - a[2]) * t,
        ]
      this.beam(prev, p, r, c, 'rope')
      prev = p
    }
  }
}

// A curved creased leaf. The central rib is raised and outer edges taper and split.
function foliage(shape: Shape) {
  const verts: number[] = [],
    tint: number[] = []
  const palm = shape === 'frond',
    grass = shape === 'grass',
    blade = shape === 'blade'
  const n = palm ? 1 : grass ? 5 : blade ? 5 : 8
  const steps = palm ? 16 : grass ? 2 : 4
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n
    const len = palm
      ? 4.5
      : grass
        ? 0.28 + (i % 3) * 0.14
        : blade
          ? 1.25 + (i % 3) * 0.31
          : 1.08 + (i % 4) * 0.12
    const width = palm ? 0.56 : grass ? 0.039 : blade ? 0.19 : 0.14
    const side = (f: number, k: number) => {
      const d = len * (palm ? f : grass ? f * f * 0.69 : 0.84 * f)
      const w =
        k *
        width *
        Math.max(0.007, Math.sin(f * Math.PI) ** 0.65) *
        (palm && (f * steps) % 2 === 1 ? 0.66 : 1)
      const h = palm
        ? len * (1.23 * f - f * f * 1.75)
        : grass
          ? len * f
          : len * ((blade ? 1.56 : 1.3) * f - 0.98 * f * f)
      const sp = palm ? Math.abs(w) * 0.55 : 0
      verts.push(
        Math.cos(a) * w + Math.sin(a) * (d + sp),
        h - Math.abs(w) * 0.4,
        Math.cos(a) * (d + sp) - Math.sin(a) * w,
      )
      const l = (0.38 + 0.7 * f) * (i % 2 ? 0.89 : 1) * (k === 1 ? 0.89 : 1)
      tint.push(l, l, l * 0.95)
    }
    for (let j = 0; j < steps; j++) {
      const u = j / steps,
        v = (j + 1) / steps
      for (const [left, right] of grass
        ? [[-1, 1]]
        : [
            [-1, 0],
            [0, 1],
          ]) {
        side(u, left)
        side(v, left)
        side(v, right)
        side(v, right)
        side(u, right)
        side(u, left)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.computeVertexNormals()
  return g
}

export function geometry(shape: Shape): T.BufferGeometry {
  switch (shape) {
    case 'stone':
      return new T.DodecahedronGeometry(1)
    case 'crown':
      return new T.IcosahedronGeometry(1, 1)
    case 'block':
    case 'plank':
    case 'panel':
      return new T.BoxGeometry(1, 1, 1)
    case 'shaft':
      return new T.CylinderGeometry(1, 1, 1, 10)
    case 'rope':
      return new T.CylinderGeometry(1, 1, 1, 4, 1, true)
    case 'spire':
      return new T.ConeGeometry(1, 1, 7)
    case 'taper':
      return new T.CylinderGeometry(0.48, 1, 1, 7)
    case 'glow':
      return new T.IcosahedronGeometry(1)
    case 'ring':
      return new T.TorusGeometry(1, 0.063, 6, 32)
    case 'disk':
      return new T.CylinderGeometry(0.82, 1, 1, 14)
    case 'crystal':
      return new T.OctahedronGeometry(1)
    default:
      return foliage(shape)
  }
}
