import type { Level } from './builder'
export const caves: Level = {
  horizon: '#1b4447',
  sky: '#0a1120',
  sun: '#a4ffdd',
  groundLight: '#535880',
  ambient: 2.25,
  sunlight: 1.4,
  fog: 71,
  enclosed: true,
  path: '#75665d',
  soil: '#4c545e',
  edge: '#25464a',
  stone: '#434352',
  moss: '#2b8478',
  foliage: ['#469ab2', '#226968', '#394182', '#476871'],
  weather: 'spores',
  water: { y: 0.08, color: '#164959', foam: '#73dcd2' },
  decorate(b) {
    for (let i = 0; i < 120; i++) {
      const x = b.rand() * 48 - 24,
        z = 15 - b.rand() * 128
      b.rock(x, 20, z, 7, 4 + b.rand() * 4)
      b.add('spire', [x, 15, z], [1, 2 + b.rand() * 8, 1], b.level.stone, [Math.PI, 0, 0])
      if (Math.abs(x) > 13) b.add('spire', [x, b.y(x, z) + 2, z], [1.4, 5 + b.rand() * 4, 1.4], b.level.stone)
    }
    for (let i = 0; i < 180; i++) {
      const x = b.rand() * 42 - 21,
        z = 12 - b.rand() * 111,
        y = b.y(x, z),
        s = b.rand() + 0.38
      b.beam([x, y - 0.1, z], [x, y + s * 0.65, z], s * 0.08, '#d6bbbc')
      b.add('glow', [x, y + s * 0.68, z], [s * 0.35, s * 0.17, s * 0.35], i % 3 ? '#3cfee8' : '#ca83fc')
    }
    // Counterweighted grille suspended above the escape route
    const y = b.y(0, -61)
    for (const x of [-6, 6]) b.column(x, y - 1, -61, 1.1, 9)
    b.add('block', [0, y + 8.6, -61], [15, 1.2, 2.4], b.level.stone)
    for (let j = -5; j <= 5; j++) {
      b.add('shaft', [j, y + 6.1, -61], [0.13, 4.35, 0.13], '#a37745')
      b.add('spire', [j, y + 3.62, -61], [0.32, 0.82, 0.32], '#d19954', [Math.PI, 0, 0])
    }
    b.add('block', [0, y + 4.4, -61], [12, 0.35, 0.31], '#775535')
  },
}
