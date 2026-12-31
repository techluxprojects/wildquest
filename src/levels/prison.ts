import type { Level } from './builder'

export const prison: Level = {
  horizon: '#34474a',
  sky: '#111b22',
  sun: '#d8e7ff',
  groundLight: '#4e5d56',
  ambient: 1.5,
  sunlight: 1.35,
  fog: 74,
  path: '#5c4c3d',
  soil: '#3e4742',
  edge: '#26342c',
  stone: '#485052',
  moss: '#3f5a38',
  foliage: ['#385c2d', '#244732', '#173828', '#4d6134'],
  weather: 'rain',
  water: { y: 0.04, color: '#244245', foam: '#8fb5ae' },
  decorate(b) {
    const steel = '#3f474d',
      rust = '#7d4a2f',
      crate = '#8a5d36',
      warn = '#e89d3c'

    // Perimeter fence posts & sagging wire cables
    for (const side of [-1, 1]) {
      for (let z = 6; z >= -94; z -= 10) {
        const x = side * 12.5
        const y = b.y(x, z)
        b.add('shaft', [x, y + 2.1, z], [0.16, 4.4, 0.16], steel)
        b.add('block', [x, y + 4.3, z], [0.7, 0.12, 0.12], steel, [0, 0, side * 0.45])
        if (z > -94) {
          for (const h of [1.2, 2.3, 3.4]) {
            b.cable([x, y + h, z], [x, b.y(x, z - 10) + h, z - 10], 0.14, 0.032, '#5a6266')
          }
        }
      }
    }

    // Floodlight watchtowers flanking camp sectors
    for (const [x, z] of [
      [-15, -10],
      [15, -36],
      [-15, -62],
      [15, -86],
    ]) {
      const y = b.y(x, z)
      for (const dx of [-1.4, 1.4])
        for (const dz of [-1.4, 1.4]) {
          b.beam([x + dx, y - 0.5, z + dz], [x + dx * 0.72, y + 8.5, z + dz * 0.72], 0.18, rust)
        }
      b.add('block', [x, y + 8.7, z], [3.6, 0.35, 3.6], steel)
      b.add('block', [x, y + 10.6, z], [4.1, 0.3, 4.1], '#2d3336')
      for (const k of [-1, 1]) {
        b.lantern(x + (x > 0 ? -1.9 : 1.9), y + 8.1, z + k * 0.9, 1.9, '#ffd782')
      }
    }

    // Generator shed & transport crates along the sides
    for (const [x, z] of [
      [-9.5, -16],
      [9.5, -48],
      [-9.5, -72],
    ]) {
      const y = b.y(x, z)
      b.add('block', [x, y + 1.1, z], [3.2, 2.2, 2.2], steel)
      b.add('block', [x, y + 2.35, z], [3.5, 0.28, 2.6], rust)
      b.add('glow', [x + (x > 0 ? -1.65 : 1.65), y + 1.4, z], [0.09, 0.26, 0.48], warn)
    }
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1
      const x = side * (7.8 + b.rand() * 3.1)
      const z = -8 - i * 6.2
      const y = b.y(x, z)
      const sz = 1.1 + b.rand() * 0.9
      b.add('block', [x, y + sz * 0.5, z], [sz * 1.25, sz, sz], i % 3 ? crate : '#6d4728', [
        0,
        (b.rand() - 0.5) * 0.45,
        0,
      ])
    }

    // Overhead power lines spanning camp
    for (const z of [-12, -40, -68]) {
      b.cable([-14, b.y(-14, z) + 8.4, z], [14, b.y(14, z) + 8.4, z], 1.4, 0.045, '#252b2e')
      b.lantern(0, b.y(0, z) + 6.95, z, 1.45, '#ffe099')
    }
  },
}
