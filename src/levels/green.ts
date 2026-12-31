import type { Level } from './builder'
export const green: Level = {
  horizon: '#94c8a9',
  sky: '#5e9ca4',
  sun: '#ffdf97',
  groundLight: '#638e56',
  ambient: 1.42,
  sunlight: 2.62,
  fog: 63,
  path: '#af7843',
  soil: '#4a783b',
  edge: '#204c39',
  stone: '#50534a',
  moss: '#508b3a',
  foliage: ['#6b9829', '#4fa539', '#368334', '#145238', '#197051'],
  weather: 'pollen',
  decorate(b) {
    for (let i = 0; i < 6; i++) {
      const z = -8 - i * 16
      b.cable([-12, 15, z], [12, 12, z - 2], 4, 0.1, '#365226')
      b.cable([-12, 16, z], [11, 13, z - 2], 5, 0.05, '#58752b')
      for (const side of [-1, 1]) {
        const x = side * 13.5
        b.tree(x, b.y(x, z), z, 1.95)
      }
    }
    for (const x of [-4.5, 4.5]) b.column(x, b.y(x, -96), -96, 1.35, 7)
    b.add('block', [0, b.y(0, -96) + 7.8, -96], [13, 1.7, 3], b.level.stone)
  },
}
