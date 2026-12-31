export function rng(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

export function ramp(a: number, b: number, n: number) {
  const t = Math.min(1, Math.max(0, (n - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const { sin, cos, abs, max } = Math

/**
 * Shared trail centerline across all 12 stages:
 * 0: Broken Shore, 1: Green Wall, 2: Prison of Beasts, 3: Drowned Village,
 * 4: Backward River, 5: Devil's Pass, 6: Rootstone Caves, 7: Jaguar Territory,
 * 8: Sky Sanctuary, 9: Rourke's Stronghold, 10: Ember Temple, 11: Heart of the Island.
 */
export function trail(stage: number, z: number) {
  if (stage === 4 && z >= -49) return 0
  if (stage === 2 || stage === 9) return sin(z * 0.08) * 1.4 * ramp(7, -9, z) * ramp(-91, -76, z)
  const swing =
    (sin(z * 0.122) * 5 - sin(z * 0.22) * 1.8) *
    (stage === 1 ? 1.33 : stage === 7 ? -1.18 : stage === 6 ? -1 : stage === 5 ? 0.72 : stage === 8 ? 0.58 : 1)
  return (
    (stage >= 10 || stage === 7
      ? swing * 0.55
      : stage === 0
        ? swing - 2.3
        : stage === 4
          ? swing * ramp(-49, -64, z)
          : swing) *
    ramp(7, -9, z) *
    ramp(-91, -76, z)
  )
}

function hill(x: number, z: number) {
  return sin(x * 0.23 - z * 0.18) * 0.28 + sin(z * 0.34 + x * 0.1) * 0.18 + cos(x * 0.86 + z * 0.59) * 0.05
}

export function height(stage: number, x: number, z: number) {
  const u = x - trail(stage, z),
    d = abs(u),
    n = hill(x, z)
  const bank = ramp(7, 24, d)
  const h = ramp(-12, -68, z)
  switch (stage) {
    case 0: {
      // Broken Shore: intertidal sand and rocky headland
      const beach = ramp(5, 14, x + sin(z * 0.28) * 2 + max(0, z - 7) * 1.4)
      return (
        0.51 +
        n * 0.46 +
        ramp(1, 13, -x) * 1.5 +
        ramp(-34, -63, z) * 2.9 +
        ramp(-62, -81, z) * 4.5 +
        bank * max(0, n * 3 + 1.2) -
        beach * (1 - h) * 2 -
        ramp(10, 21, z) * 2
      )
    }
    case 1:
      // The Green Wall
      return 1 + n + sin(z * 0.13) * 1.2 + h * 4 + bank * (3 + sin(z * 0.3) * 1.5)
    case 2:
      // The Prison of Beasts: muddy flattened detention compound with raised banks
      return 0.15 + n * 0.22 + ramp(12.5, 22, abs(x)) * 2.4 + ramp(-76, -92, z) * 0.9
    case 3:
      // The Drowned Village
      return (
        -0.14 + n * 0.3 + 0.36 * ramp(7, 2, d) + 0.24 * ramp(14, 11, abs(z + 38)) + ramp(16, 30, abs(x)) * 2
      )
    case 4: {
      // The Backward River
      const bridge = ramp(-54, -59, z) * ramp(-74, -70, z)
      const ravine = 3.9 * bridge * ramp(2, 4.2, abs(x + 3))
      const broken = 1.4 * ramp(-63, -65.8, z) * ramp(-69.4, -66.5, z)
      return (
        0.08 +
        ramp(-5, 4, z) * (2 + n) +
        ramp(-49, -65, z) * (4 + n * (1 - bridge)) +
        ramp(-70, -85, z) * 3 +
        ramp(17, 28, abs(x)) * 5 -
        max(ravine, broken)
      )
    }
    case 5:
      // The Devil's Pass: narrow rising mountain ridge dropping into gorges
      return (
        1.5 +
        3.2 * ramp(4, -18, z) +
        2.6 * ramp(-22, -46, z) +
        2.4 * ramp(-54, -72, z) +
        n * 0.85 -
        ramp(10, 24, abs(x)) * 18
      )
    case 6:
      // Rootstone Caves
      return (
        7 -
        ramp(5, -26, z) * 6 +
        n * 0.72 +
        1.3 * ramp(-63, -84, z) -
        ramp(7, 17, d) * 1.8 +
        ramp(6, 2, Math.hypot(x + 17, z + 49)) * 1.3
      )
    case 7:
      // Jaguar Territory
      return (
        2 +
        3 * ramp(7, -5, z) +
        5 * ramp(-11, -23, z) +
        6 * ramp(-27, -42, z) +
        4 * ramp(-48, -58, z) +
        7 * ramp(-61, -76, z) +
        4 * ramp(-83, -94, z) +
        n * 1.5 -
        ramp(19, 31, abs(x)) * 24
      )
    case 8:
      // The Sky Sanctuary: stepped high cloud terraces
      return (
        2.5 +
        2.4 * ramp(-4, -18, z) +
        2.6 * ramp(-22, -38, z) +
        2.8 * ramp(-44, -60, z) +
        2.2 * ramp(-68, -82, z) +
        n * 0.45 -
        ramp(13, 25, abs(x)) * 16
      )
    case 9:
      // Rourke's Stronghold: concrete compound basin
      return 0.25 + n * 0.14 + ramp(-52, -70, z) * 0.8 + ramp(13.5, 24, abs(x)) * 3
    case 10:
      // The Ember Temple
      return 0.12 + 3 * ramp(-5, -16, z) + 4 * ramp(-42, -54, z) + 2 * ramp(-78, -89, z) + n * bank
    default:
      // The Heart of the Island
      return (
        0.27 + 3 * ramp(-9, -27, z) + 2 * ramp(-51, -62, z) - 3 * ramp(-71, -88, z) - ramp(16, 22, abs(x)) * 5
      )
  }
}

export type Obstacle = {
  x: number
  z: number
  r: number
  kind: 'tree' | 'rock' | 'column' | 'palm' | 'landmark'
}

const objects = new Map<number, Obstacle[]>()

export function obstacles(stage: number) {
  const cached = objects.get(stage)
  if (cached) return cached
  const rand = rng(551 + stage * 229),
    list: Obstacle[] = []
  const available = (x: number, z: number, r: number) => {
    if (Math.abs(z + 49) < 7 && Math.abs(x) > 11) return false
    if (Math.abs(z + 40) < 5 && Math.abs(x) < 7) return false
    if (Math.abs(x - trail(stage, z)) < 4 + r) return false
    if (Math.abs(x) < ([1, 5, 6, 7].includes(stage) ? 7.8 : 12.6) + r) return false
    return !list.some((o) => Math.hypot(x - o.x, z - o.z) < r + o.r + 0.5)
  }
  const mark = (x: number, z: number, r: number) => list.push({ x, z, r, kind: 'landmark' })

  if (stage === 0) {
    for (const [x, z] of [
      [-6, 3],
      [-8, 0],
      [7, 2],
      [6, -22],
      [-10, -18],
      [11, -29],
    ])
      mark(x, z, 0.33)
    for (let i = -2; i <= 2; i++) mark(12, -10 + i * 3, 3 - Math.abs(i) * 0.6)
  }
  if (stage === 1) {
    for (const x of [-4.5, 4.5]) mark(x, -96, 1.4)
    for (let i = 0; i < 6; i++) for (const x of [-13.5, 13.5]) mark(x, -8 - i * 16, 2.25)
  }
  if (stage === 2) {
    for (const [x, z] of [
      [-15, -10],
      [15, -36],
      [-15, -62],
      [15, -86],
      [-9.5, -16],
      [9.5, -48],
      [-9.5, -72],
    ])
      mark(x, z, 1.8)
  }
  if (stage === 3)
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) mark(side * 15, -i * 19 + side * 3, 3.47)
  if (stage === 4)
    for (const x of [-5.7, -0.3]) for (const z of [-55, -73]) mark(x === -0.3 && z === -55 ? 1.8 : x, z, 0.27)
  if (stage === 5) {
    for (const z of [-28, -40, -52]) for (const side of [-1, 1]) mark(side * 5.2, z, 0.6)
    for (const z of [-64, -96]) for (const side of [-1, 1]) mark(side * 4.4, z, 0.5)
  }
  if (stage === 6) for (const x of [-6, 6]) mark(x, -61, 1)
  if (stage === 8) {
    for (const z of [-6, -24, -44, -64, -84]) for (const side of [-1, 1]) mark(side * 7.2, z, 1.45)
  }
  if (stage === 9) {
    for (const side of [-1, 1]) for (let z = 6; z >= -92; z -= 14) mark(side * 13.5, z, 2.4)
  }
  if (stage === 10) for (const x of [-9, 9]) for (const z of [1, -24, -57, -84, -98]) mark(x, z, 1.65)
  if (stage >= 10) {
    for (let z = 8; z > -105; z -= 10)
      for (const x of [-14, 14]) if (available(x, z, 1.2)) list.push({ x, z, r: 1.2, kind: 'column' })
  }

  for (let i = 0; i < 240; i++) {
    const x = rand() * 48 - 24,
      z = 14 - rand() * 119
    if (stage === 0 && x > 5 && z > -47) continue
    if (stage === 4 && Math.abs(x) < 19) continue
    if ((stage === 2 || stage === 3 || stage === 9) && Math.abs(x) < 18) continue
    if (stage === 8 && Math.abs(x) < 13) continue
    if (stage >= 10 && Math.abs(x) < 17) continue
    const rock = stage === 5 || stage === 6 || stage === 11 || rand() < (stage === 1 ? 0.16 : 0.39)
    const r = rock ? 0.55 + rand() * 1.2 : stage === 0 ? 0.24 + rand() * 0.18 : 0.42 + rand() * 0.43
    if (available(x, z, r)) list.push({ x, z, r, kind: rock ? 'rock' : stage === 0 ? 'palm' : 'tree' })
  }
  objects.set(stage, list)
  return list
}
