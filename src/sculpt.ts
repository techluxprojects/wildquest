import * as T from 'three'

export type Motion = { speed: number; action: string; tool: number; time: number }
export type Species =
  | 'wolf'
  | 'jaguar'
  | 'cub'
  | 'monkey'
  | 'snake'
  | 'spider'
  | 'croc'
  | 'deer'
  | 'guard'
  | 'leena'
  | 'rourke'
  | 'eagle'
export type Animate = (motion: Motion, dt: number) => void
export type Point = [number, number, number]
type Slice = [y: number, width: number, depth: number, z?: number, x?: number]
const tau = 2 * Math.PI
export const sides = [-1, 1]
export const unit = (n: number) => Math.max(0, Math.min(1, n))
export const mix = (a: number, b: number, t: number) => a + t * (b - a)
export const wave = (duration: number, t: number) => Math.sin(Math.PI * unit(t / duration))

// All details, from buckles to individual teeth, share one skinned draw call.
export class Rig {
  positions: number[] = []
  colors: number[] = []
  indices: number[] = []
  skin: number[] = []
  weights: number[] = []
  bones: Joint[] = []
  root = new Joint(this)

  bind() {
    const geo = new T.BufferGeometry()
    geo.setIndex(this.indices)
    geo.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.skin, 4))
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(this.weights, 4))
    geo.computeVertexNormals()
    const mesh = new T.SkinnedMesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.81 }))
    mesh.add(this.root)
    mesh.bind(new T.Skeleton(this.bones))
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = true
    // Release the intermediate authoring buffers.
    this.positions = []
    this.colors = []
    this.indices = []
    this.weights = []
    this.skin = []
    return mesh
  }
}

export class Joint extends T.Bone {
  private slot: number
  private offset = new T.Vector3()
  constructor(private rig: Rig) {
    super()
    this.slot = rig.bones.push(this) - 1
  }
  child(x: number, y: number, z: number) {
    const bone = new Joint(this.rig)
    bone.position.set(x, y, z)
    bone.offset.copy(this.offset).add(bone.position)
    this.add(bone)
    return bone
  }
  turn(x: number, y: number, z: number, factor: number) {
    const r = this.rotation
    r.set(mix(r.x, x, factor), mix(r.y, y, factor), mix(r.z, z, factor))
  }
  private vertex(p: T.Vector3, c: T.Color, shade: number) {
    const a = this.rig,
      off = this.offset
    a.positions.push(p.x + off.x, p.y + off.y, p.z + off.z)
    a.colors.push(c.r * shade, c.g * shade, c.b * shade)
    a.skin.push(this.slot, 0, 0, 0)
    a.weights.push(1, 0, 0, 0)
  }
  private join(first: number, n: number, row: number) {
    const idx = this.rig.indices
    for (let i = 0; i < n; i++) {
      const a = first + row * n + i,
        b = first + row * n + ((i + 1) % n)
      if (row) idx.push(a - n, b - n, b, a - n, b, a)
    }
  }
  private ends(first: number, n: number, count: number) {
    const last = first + (count - 1) * n
    for (let i = 1; i < n - 1; i++) {
      this.rig.indices.push(first, first + i + 1, first + i, last, last + i, last + i + 1)
    }
  }
  // Stacked cross-sections permit tapered, asymmetric and rounded-square outlines.
  shape(color: string, sections: Slice[], n = 12, exponent = 1) {
    const first = this.rig.positions.length / 3
    const p = new T.Vector3(),
      c = new T.Color(color)
    function curve(v: number) {
      return Math.sign(v) * Math.pow(Math.abs(v), exponent)
    }
    sections.forEach(([y, w, d, z = 0, x = 0], k) => {
      for (let i = 0; i < n; i++) {
        const angle = (tau * i) / n
        p.set(x + w * curve(Math.sin(angle)), y, z + d * curve(Math.cos(angle)))
        this.vertex(p, c, (0.78 + (0.22 * k) / (sections.length - 1)) * (1 + 0.035 * Math.cos(3 * angle)))
      }
      this.join(first, n, k)
    })
    this.ends(first, n, sections.length)
  }
  oval(color: string, x: number, y: number, z: number, w: number, h: number, d: number, n = 10) {
    const rings: Slice[] = []
    const rows = Math.max(4, Math.ceil(n / 2))
    for (let i = 0; i <= rows; i++) {
      const a = (i / rows - 0.5) * 3.07
      rings.push([y + h * Math.sin(a), w * Math.cos(a), d * Math.cos(a), z, x])
    }
    this.shape(color, rings, n)
  }
  // Swept tubes with parallel-transported cross sections for ropes, fur and limbs.
  line(color: string, radius: number | number[], path: Point[], n = 7) {
    const pts = path.map((p) => new T.Vector3(...p))
    const first = this.rig.positions.length / 3
    const tangent = new T.Vector3(),
      normal = new T.Vector3(1, 0, 0)
    const side = new T.Vector3(),
      v = new T.Vector3(),
      c = new T.Color(color)
    pts.forEach((pt, k) => {
      tangent.subVectors(pts[Math.min(k + 1, pts.length - 1)], pts[Math.max(0, k - 1)]).normalize()
      if (Math.abs(tangent.dot(normal)) > 0.999) normal.set(0, 0, 1)
      side.crossVectors(tangent, normal).normalize()
      normal.crossVectors(side, tangent).normalize()
      const r = typeof radius === 'number' ? radius : radius[k]
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n
        v.copy(pt)
          .addScaledVector(normal, r * Math.cos(a))
          .addScaledVector(side, r * Math.sin(a))
        this.vertex(v, c, 0.94 + 0.05 * Math.cos(2 * a))
      }
      this.join(first, n, k)
    })
    this.ends(first, n, pts.length)
  }
  loop(color: string, x: number, y: number, z: number, r: number, thickness: number, h = r) {
    this.line(
      color,
      thickness,
      Array.from({ length: 17 }, (_, i) => [
        x + r * Math.cos((i * tau) / 16),
        y + h * Math.sin((i * tau) / 16),
        z,
      ]),
      5,
    )
  }
}
