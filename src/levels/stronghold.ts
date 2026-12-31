import type { Level } from './builder'

export const stronghold: Level = {
  horizon: '#283644',
  sky: '#0c1320',
  sun: '#bad5f8',
  groundLight: '#495460',
  ambient: 1.56,
  sunlight: 1.38,
  fog: 78,
  path: '#57585b',
  soil: '#3c4045',
  edge: '#28312f',
  stone: '#484d54',
  moss: '#354f3a',
  foliage: ['#284c2b', '#1b3826', '#3d5634'],
  weather: 'rain',
  water: { y: 0.02, color: '#1b303a', foam: '#7e9ca8' },
  decorate(b) {
    const concrete = '#4d5259',
      dark = '#252a30',
      labGlow = '#5ce7ff',
      alarm = '#ff5436'

    // Concrete bunker retaining walls & glowing research lab bays
    for (const side of [-1, 1]) {
      for (let z = 6; z >= -92; z -= 14) {
        const x = side * 13.5
        const y = b.y(x, z)
        b.add('block', [x, y + 3.2, z], [4.2, 6.8, 12.2], concrete)
        b.add('block', [x, y + 6.9, z], [4.7, 0.5, 12.6], dark)
        if (z <= -22 && z >= -54) {
          // Framed industrial research-laboratory glass bay with steel mullions
          const wx = x - side * 2.13
          b.add('panel', [wx, y + 2.8, z], [0.08, 3.2, 8.6], labGlow)
          b.add('block', [wx - side * 0.04, y + 4.45, z], [0.16, 0.22, 8.9], dark)
          b.add('block', [wx - side * 0.04, y + 1.15, z], [0.16, 0.22, 8.9], dark)
          for (const dz of [-4.2, -2.1, 0, 2.1, 4.2]) {
            b.add('block', [wx - side * 0.04, y + 2.8, z + dz], [0.16, 3.4, 0.2], dark)
          }
        } else {
          // Siren / security light
          b.lantern(x - side * 2.3, y + 5.6, z, 1.35, z % 28 === 0 ? alarm : '#ffd894')
        }
      }
    }

    // Overhead steel gantries & radar communications mast
    for (const z of [-10, -38, -68, -90]) {
      const y = b.y(0, z)
      b.add('block', [0, y + 8.6, z], [29, 0.7, 1.2], dark)
      for (const side of [-1, 1]) {
        b.beam([side * 12.2, y - 0.5, z], [side * 12.2, y + 8.8, z], 0.34, dark)
        b.lantern(side * 6.5, y + 8.1, z, 1.6, '#fff0c4')
      }
    }

    // Radio dish tower & fuel drum clusters
    const ty = b.y(-14, -56)
    b.beam([-14, ty + 6, -56], [-14, ty + 16, -56], 0.36, dark, 'taper')
    b.add('ring', [-14, ty + 15.8, -56], [2.4, 2.4, 2.4], '#b9c4cf', [0.7, 0.3, 0])
    b.add('glow', [-14, ty + 16.5, -56], [0.35, 0.35, 0.35], alarm)

    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1
      const x = side * (8.5 + b.rand() * 2.2)
      const z = -6 - i * 7.2
      const y = b.y(x, z)
      b.add('shaft', [x, y + 0.65, z], [0.42, 1.3, 0.42], i % 3 ? '#943c2f' : '#3d586e')
    }
  },
}
