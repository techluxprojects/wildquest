import type { Level } from './builder'
export const heart: Level = {
  horizon: '#153b52',
  sky: '#061629',
  sun: '#7edfff',
  groundLight: '#587796',
  ambient: 2.3,
  sunlight: 1.8,
  fog: 90,
  enclosed: true,
  path: '#596975',
  soil: '#384453',
  edge: '#1e344a',
  stone: '#425068',
  moss: '#215579',
  foliage: ['#296176'],
  weather: 'sparks',
  water: { y: 0.18, color: '#15577e', foam: '#83e5ff' },
  decorate(b) {
    for (let z = 3; z > -105; z -= 9) {
      for (const x of [-18, 18]) {
        b.add('shaft', [x, 6, z], [2, 27, 2], '#965c2d')
        b.add('ring', [x, 9, z], [3, 3, 3], '#ca8d41', [Math.PI / 2, 0, 0])
        b.lantern(x * 0.72, b.y(0, z) + 3, z, 2, '#62edff')
      }
      b.add('block', [0, 19, z], [42, 1.7, 2.3], b.level.stone)
      b.add('block', [0, 20, z], [42, 1.2, 10], '#1e2232')
    }
    for (const w of [5, 7, 7.5, 11, 13]) b.add('ring', [0, 8, -103], [w, w, w], '#bf853e')
    b.add('glow', [0, 9, -105], [4, 4, 4], '#8af4ff')
  },
}
