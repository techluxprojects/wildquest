import type { Level } from './builder'

export const pass: Level = {
  horizon: '#dbe3e8',
  sky: '#6b94bd',
  sun: '#fff1d1',
  groundLight: '#8e8a80',
  ambient: 1.58,
  sunlight: 2.55,
  fog: 118,
  path: '#a89a88',
  soil: '#787166',
  edge: '#4f504a',
  stone: '#66635e',
  moss: '#637645',
  foliage: ['#5d7a37', '#758943', '#425b31', '#8d8746'],
  weather: 'wind',
  decorate(b) {
    const steel = '#4c545a',
      timber = '#6d4930',
      hazard = '#d48d3b'

    // Dramatic gorge cliff walls dropping off on both flanks
    for (const side of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const z = 10 - i * 8
        const x = side * (22 + b.rand() * 14)
        b.rock(x, -14, z, 10 + b.rand() * 4, 24 + b.rand() * 34, b.level.stone)
      }
    }

    // Rockfall chute frames & Keeper safety barrier arches along mid-pass
    for (const z of [-28, -40, -52]) {
      const y = b.y(0, z)
      for (const side of [-1, 1]) {
        b.beam([side * 5.2, y - 0.5, z], [side * 4.6, y + 6.2, z], 0.35, timber)
      }
      b.add('block', [0, y + 6.2, z], [10.8, 0.75, 1.3], timber)
      b.add('block', [0, y + 6.8, z], [11.2, 0.3, 1.7], b.level.stone)
      // Alternate tunnel rib markers
      b.lantern(-4.3, y + 2.8, z, 0.9, hazard)
    }

    // Overhead steel cable car pylons & catenary gondola cables from z=-62 to -98
    for (const z of [-64, -96]) {
      const y = b.y(0, z)
      for (const side of [-1, 1]) {
        b.beam([side * 4.4, y - 1, z], [side * 2.2, y + 9.2, z], 0.28, steel)
      }
      b.add('block', [0, y + 9.3, z], [6.4, 0.5, 0.9], steel)
      b.add('ring', [-2.2, y + 9.1, z], [0.65, 0.65, 0.65], '#c9934b')
      b.add('ring', [2.2, y + 9.1, z], [0.65, 0.65, 0.65], '#c9934b')
    }
    for (const x of [-2.2, 2.2]) {
      b.cable([x, b.y(0, -64) + 9.1, -64], [x, b.y(0, -96) + 9.1, -96], 1.2, 0.065, '#30363b')
    }
    // Suspended steel gondola car silhouette mid-gorge
    const gy = (b.y(0, -64) + b.y(0, -96)) * 0.5 + 6.1
    b.add('block', [0, gy, -80], [2.8, 2.5, 3.6], '#8f3f2d')
    b.add('block', [0, gy + 1.45, -80], [3.1, 0.32, 3.9], steel)
    b.add('glow', [0, gy + 0.35, -78.15], [1.1, 0.6, 0.06], '#ffe4a8')
    b.beam([0, gy + 1.5, -80], [0, gy + 3.0, -80], 0.16, steel)
  },
}
