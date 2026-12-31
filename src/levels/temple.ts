import type { Level } from './builder'
export const temple: Level = {
  horizon: '#524966',
  sky: '#131630',
  sun: '#c4d6ff',
  groundLight: '#c87a51',
  ambient: 1.86,
  sunlight: 1.62,
  fog: 83,
  path: '#856055',
  soil: '#654c47',
  edge: '#424134',
  stone: '#796354',
  moss: '#648645',
  foliage: ['#466926', '#749334', '#18442c', '#30573e'],
  weather: 'storm',
  decorate(b) {
    for (const z of [1, -24, -57, -84, -98]) {
      const y = b.y(0, z)
      for (const x of [-9, 9]) {
        b.column(x, y, z, 1.7, 9)
        b.lantern(x * 0.83, y + 2.8, z + 0.4, 2.25)
      }
      b.add('block', [0, y + 10, z], [23, 1.7, 3.8], b.level.stone)
      b.add('block', [0, y + 11, z], [25, 0.4, 4.4], '#a4733e')
      for (let j = -3; j <= 3; j++)
        b.add('spire', [j * 3, y + 11.9, z], [1.3, 2 + (3 - Math.abs(j)) * 0.9, 1.3], b.level.stone)
      b.add('ring', [0, y + 10, z + 2.1], [1.33, 1.33, 1.33], '#cf974b')
    }
    for (let j = 0; j < 11; j++)
      b.add('block', [0, 10 + j * 1.85, -119], [50 - j * 3, 2, 29 - j * 2], b.level.stone)
  },
}
