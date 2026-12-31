import type { Level } from './builder'
export const cliffs: Level = {
  horizon: '#ffbf97',
  sky: '#805a9c',
  sun: '#ffb777',
  groundLight: '#be8589',
  ambient: 1.6,
  sunlight: 2.6,
  fog: 125,
  path: '#c8935c',
  soil: '#928338',
  edge: '#73554a',
  stone: '#755851',
  moss: '#7c8031',
  foliage: ['#99673a', '#aec443', '#a85729', '#586328', '#d69335'],
  weather: 'wind',
  decorate(b) {
    for (let i = 0; i < 9; i++) {
      const x = i % 2 === 0 ? -13 : 13,
        z = -i * 12,
        y = b.y(x, z)
      b.beam([x, y, z], [x * 0.48, y + 2, z - 9], 0.86, '#6b4734', 'taper')
      for (let j = 0; j < 4; j++)
        b.beam(
          [x, y, z],
          [x + Math.cos(j * 2) * 2.5, y + 2 + Math.sin(j * 2) * 3, z + 1],
          0.26,
          '#6b4734',
          'taper',
        )
    }
    for (let i = 0; i < 22; i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (40 + b.rand() * 36),
        z = 12 - b.rand() * 154
      b.rock(x, -10, z, 11, 26 + b.rand() * 39)
    }
  },
}
