import type { Level } from './builder'

export const sky: Level = {
  horizon: '#cde6fa',
  sky: '#4180c2',
  sun: '#fff0bd',
  groundLight: '#b3b9c4',
  ambient: 1.68,
  sunlight: 2.75,
  fog: 132,
  path: '#d8cfb8',
  soil: '#8d9c82',
  edge: '#586e56',
  stone: '#9c988a',
  moss: '#6a9652',
  foliage: ['#7aa644', '#508949', '#a8bc55', '#3e6e48'],
  weather: 'wind',
  decorate(b) {
    const gold = '#dfa94c',
      banner = '#a6332a'

    // Cloud sea mountain spires peeking above the mist
    for (let i = 0; i < 20; i++) {
      const side = i % 2 ? 1 : -1
      const x = side * (30 + b.rand() * 34)
      const z = 8 - b.rand() * 140
      b.rock(x, -18, z, 11, 24 + b.rand() * 30, '#8d9aa6')
    }

    // Stepped ancient colonnade, golden wind rings & crimson banners
    for (const z of [-6, -24, -44, -64, -84]) {
      const y = b.y(0, z)
      for (const side of [-1, 1]) {
        const x = side * 7.2
        b.column(x, y, z, 1.35, 11)
        b.add('plank', [x - side * 1.4, y + 7.2, z], [0.06, 4.2, 1.15], banner, [0, 0, side * 0.08])
        b.lantern(x - side * 1.4, y + 3.2, z + 0.5, 1.2, '#ffe088')
      }
      b.add('block', [0, y + 11.4, z], [17.8, 1.2, 2.8], b.level.stone)
      b.add('ring', [0, y + 13.6, z], [2.4, 2.4, 2.4], gold)
      if (z > -84) {
        b.cable([-7.2, y + 10.6, z], [7.2, y + 10.6, z - 20], 2.2, 0.06, '#5c4932')
      }
    }

    // Elevated golden spire crown above the Sky Seed vault
    const vy = b.y(0, -96)
    for (const r of [4.2, 6.4, 8.8]) {
      b.add('ring', [0, vy + 9, -98], [r, r, r], gold, [0.1, 0, 0])
    }
    b.add('glow', [0, vy + 9, -98], [1.4, 1.4, 1.4], '#87e9ff')
  },
}
