import type { Level } from './builder'
export const shore: Level = {
  horizon: '#ffdba6',
  sky: '#5ab1cc',
  sun: '#ffdaa2',
  groundLight: '#cb9675',
  ambient: 1.52,
  sunlight: 2.6,
  fog: 115,
  path: '#edc48d',
  soil: '#d7ac78',
  edge: '#718f44',
  stone: '#73625d',
  moss: '#537d35',
  foliage: ['#78aa37', '#15915b', '#15694b', '#345e31', '#a5bb51'],
  water: { y: 0.025, color: '#128f9c', foam: '#b6f5e9' },
  weather: 'sand',
  decorate(b) {
    // Split hull with ribbing, broken mast, torn canvas, and hanging stays
    const wood = '#8b5236',
      dark = '#432820'
    for (let i = -8; i <= 8; i++) {
      const z = i - 10,
        u = 1 - (i * i) / 90
      b.beam([12, -0.85, z], [12 - 3 * u, 1.7 + Math.abs(i) * 0.14, z], 0.145, dark)
      for (const side of [-1, 1])
        for (let j = 0; j < 6; j++) {
          if (side < 0 && i > 0 && i < 4 && j > 2) continue
          b.add(
            'plank',
            [12 + side * u * (1.4 + j * 0.29), j * 0.4 + Math.abs(i) * 0.085 - 0.45, z],
            [0.18, 0.41, 1.09],
            j === 5 ? '#c59751' : wood,
            [0, -i * side * 0.064, -side * 0.43],
          )
        }
    }
    b.beam([12, -1, -11], [9.4, 9, -12], 0.28, dark, 'taper')
    b.beam([10.2, 7, -15], [10, 6, -8], 0.13, wood)
    for (let j = 0; j < 13; j++) {
      const h = 1.7 + b.rand() * 1.5
      b.add(
        'plank',
        [10.36, 6.96 - j * 0.08 - h * 0.5, -14.8 + j * 0.53],
        [0.045, h, 0.55],
        j % 4 ? '#cfb584' : '#a95336',
        [0, 0, 0.21],
      )
    }
    b.cable([9.4, 9, -12], [11.4, 2, -2], 1.2)
    b.cable([9.4, 9, -12], [11.4, 2, -18], 0.3)
    for (const [x, z, s] of [
      [-6, 3, 1.12],
      [-8, 0, 0.84],
      [7, 2, 1.28],
      [6, -22, 1.24],
      [-10, -18, 1.1],
      [11, -29, 0.84],
    ])
      b.palm(x, b.y(x, z), z, s)
    for (let i = 0; i < 18; i++) {
      const x = 23 + b.rand() * 17,
        z = -44 - b.rand() * 22
      b.rock(x, 0, z, 5, 10 + b.rand() * 16)
    }
    for (const [x, z, h] of [
      [9, -71, 22],
      [16, -72, 26],
      [21, -72, 19],
    ]) {
      b.rock(x, 2, z, 6, h)
      b.rock(x, h * 0.81, z, 4.8, h * 0.23, b.level.moss)
    }
    for (let i = 0; i < 4; i++) {
      b.add('plank', [5.1 + i * 0.46, b.y(5.1 + i * 0.46, -3 + i) + 0.14, -3 + i], [1.9, 0.15, 0.37], wood, [
        0.1,
        0.4 + i * 0.28,
        0.12,
      ])
    }
  },
}
