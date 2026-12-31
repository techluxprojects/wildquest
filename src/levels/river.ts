import type { Level } from './builder'
export const river: Level = {
  horizon: '#c4e2ce',
  sky: '#54a5d3',
  sun: '#ffe0ae',
  groundLight: '#887656',
  ambient: 1.5,
  sunlight: 2.5,
  fog: 110,
  path: '#af9364',
  soil: '#647346',
  edge: '#41603a',
  stone: '#787162',
  moss: '#5d8a44',
  foliage: ['#638d21', '#29783b', '#328232', '#176249', '#a5aa51'],
  water: { y: 0.145, color: '#167f98', foam: '#bcfcff' },
  weather: 'mist',
  decorate(b) {
    for (const s of [-1, 1])
      for (let i = 0; i < 17; i++) {
        const x = s * (28 + b.rand() * 6),
          z = 5 - i * 6
        b.rock(x, 1, z, 9, 12 + b.rand() * 19)
        b.palm(x - s * 6, 5, z, 1.32)
      }
    for (const x of [-5.7, -0.3]) {
      const start = x === -0.3 ? 1.8 : x
      b.beam([start, b.y(start, -55) - 1, -55], [start, b.y(start, -55) + 4, -55], 0.27, '#62412d')
      b.beam([x, b.y(x, -73) - 1, -73], [x, b.y(x, -73) + 4, -73], 0.27, '#62412d')
      b.cable([start, b.y(start, -55) + 3.95, -55], [x, b.y(x, -73) + 3.95, -73], 0.78, 0.075)
      for (const z of [-57, -60, -63, -69, -72]) {
        const u = (-55 - z) / 18
        const high = b.y(start, -55) * (1 - u) + b.y(x, -73) * u + 3.95 - 3.12 * u * (1 - u)
        b.beam([start + (x - start) * u, high, z], [x, b.y(-3, z), z], 0.049, '#9f7a48', 'rope')
      }
      b.cable([start, b.y(-3, -55) + 0.18, -55], [x, b.y(-3, -73) + 0.18, -73], 0.11, 0.13, '#92633f')
    }
    for (let j = 0; j <= 25; j++) {
      const z = -55 - j * 0.71
      if (z < -63.7 && z > -68.6) continue
      const pitch = Math.atan(b.y(-3, z - 0.5) - b.y(-3, z + 0.5))
      b.add('plank', [-3, b.y(-3, z) + 0.034, z], [5.72, 0.16, 0.64], j % 2 ? '#915c35' : '#814627', [
        pitch,
        0,
        0.012 * Math.sin(j * 3.4),
      ])
    }
    b.cable([-5.7, b.y(-3, -73) + 4, -73], [-0.3, b.y(-3, -73) + 4, -73], 0.25, 0.12)
  },
}
