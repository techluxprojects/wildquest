import type { Level } from './builder'
export const village: Level = {
  horizon: '#7e9da0',
  sky: '#2e4660',
  sun: '#bbd6ed',
  groundLight: '#6c7d87',
  ambient: 1.55,
  sunlight: 1.4,
  fog: 70,
  path: '#83664d',
  soil: '#65786b',
  edge: '#475343',
  stone: '#565d5d',
  moss: '#56704d',
  foliage: ['#548134', '#367348', '#185239', '#386039'],
  weather: 'rain',
  water: { y: 0.035, color: '#467b7a', foam: '#b6cfba' },
  decorate(b) {
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const z = -i * 19 + side * 3,
          x = 15 * side
        const wood = '#57342b'
        for (const k of [-1, 1])
          for (const j of [-1, 1]) b.beam([x + k * 3, -1, z + j * 3], [x + k * 3, 4, z + j * 3], 0.19, wood)
        for (let j = -7; j <= 7; j++)
          b.add('plank', [x, 1.4, z + j * 0.52], [7.8, 0.2, 0.5], j % 2 ? '#855338' : '#764932')
        b.add('block', [x, 2.65, z], [5.8, 2.6, 5.9], '#ae7043')
        b.add('spire', [x, 5.32, z], [5.7, 3.75, 5.7], '#68382d')
        for (const k of [-1, 1]) {
          b.add('block', [x - 2.94 * side, 2.82, z + k * 1.75], [0.12, 1.27, 1.45], wood)
          b.add('glow', [x - 3.02 * side, 2.87, z + k * 1.75], [0.065, 0.58, 0.65], '#ffb34f')
          b.lantern(x - 3.6 * side, 3.2, z + k * 3, 1.4)
        }
        b.add('block', [x - side * 2.95, 2.53, z], [0.24, 2, 1.42], wood)
        b.cable([x, 4, z], [x, 4, z - 19], 2, 0.08)
        if (side === 1) {
          b.cable([x, 8, z], [-x, 8, z], 2.6)
          for (let j = -5; j <= 5; j++) b.lantern(j * 2, 5.15 + 2.6 * ((j * 2) / 15) ** 2, z, 0.87)
        }
      }
  },
}
