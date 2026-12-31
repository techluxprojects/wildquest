import { type Joint, type Animate, sides, unit, wave } from './sculpt'

const ink = '#271e22',
  leather = '#603929',
  walnut = '#402724',
  brass = '#efb75d',
  seam = '#edc284',
  red = '#cf3626'
const steel = '#cee4ed',
  rope = '#d19750'

function expeditionPack(chest: Joint) {
  for (const s of sides) {
    chest.line(walnut, 0.034, [
      [s * 0.12, 0.2, 0.14],
      [s * 0.155, 0.47, 0.13],
      [s * 0.142, 0.51, -0.02],
      [s * 0.13, 0.42, -0.122],
      [s * 0.13, 0.3, -0.137],
      [s * 0.155, 0.18, 0],
    ])
    chest.line(brass, 0.037, [
      [s * 0.13, 0.36, -0.132],
      [s * 0.13, 0.34, -0.134],
    ])
  }
  chest.shape(
    leather,
    [
      [0.1, 0.14, 0.06, 0.216],
      [0.13, 0.185, 0.095, 0.22],
      [0.37, 0.19, 0.102, 0.21],
      [0.47, 0.167, 0.08, 0.21],
      [0.495, 0.135, 0.05, 0.21],
    ],
    12,
    0.37,
  )
  chest.shape(
    '#a6552e',
    [
      [0.145, 0.125, 0.04, 0.302],
      [0.16, 0.15, 0.05, 0.307],
      [0.32, 0.15, 0.047, 0.31],
      [0.34, 0.12, 0.037, 0.3],
    ],
    12,
    0.33,
  )
  chest.shape(
    '#bc6e38',
    [
      [0.294, 0.14, 0.055, 0.282],
      [0.313, 0.18, 0.067, 0.274],
      [0.415, 0.193, 0.09, 0.241],
      [0.482, 0.17, 0.08, 0.21],
      [0.51, 0.15, 0.046, 0.206],
    ],
    12,
    0.37,
  )
  for (const s of sides) {
    const x = s * 0.108
    chest.line(walnut, 0.02, [
      [x, 0.188, 0.35],
      [x, 0.315, 0.353],
      [x, 0.42, 0.33],
      [x, 0.492, 0.285],
      [x, 0.5, 0.17],
    ])
    chest.line(brass, 0.024, [
      [x, 0.262, 0.349],
      [x, 0.29, 0.35],
    ])
    chest.line(seam, 0.004, [
      [x * 0.5, 0.31, 0.346],
      [x, 0.316, 0.344],
      [x * 1.43, 0.334, 0.333],
    ])
    chest.shape(
      '#984d29',
      [
        [0.16, 0.034, 0.045, 0.21, 0.19 * s],
        [0.19, 0.047, 0.058, 0.21, 0.19 * s],
        [0.32, 0.045, 0.057, 0.21, 0.19 * s],
        [0.337, 0.037, 0.043, 0.21, 0.19 * s],
      ],
      8,
      0.5,
    )
    chest.line(walnut, 0.014, [
      [s * 0.236, 0.18, 0.21],
      [s * 0.236, 0.31, 0.21],
    ])
  }
  // Rolled coastal chart and compass medallion.
  chest.line(
    '#e8bd78',
    0.044,
    [
      [-0.224, 0.132, 0.332],
      [0.224, 0.132, 0.332],
    ],
    12,
  )
  for (const s of sides)
    chest.line(
      walnut,
      0.047,
      [
        [s * 0.113, 0.132, 0.332],
        [s * 0.153, 0.132, 0.332],
      ],
      10,
    )
  chest.oval('#195049', 0, 0.374, 0.34, 0.048, 0.048, 0.009)
  chest.loop(brass, 0, 0.374, 0.348, 0.049, 0.006)
  chest.line(
    brass,
    [0.001, 0.014, 0.001],
    [
      [-0.018, 0.346, 0.352],
      [0, 0.374, 0.352],
      [0.018, 0.402, 0.352],
    ],
  )
  for (let k = 0; k < 3; k++) chest.loop(rope, -0.201, 0.186, 0.299 + k * 0.013, 0.047, 0.009, 0.083)
}

function tools(hand: Joint) {
  const all = Array.from({ length: 5 }, () => hand.child(0, 0, 0))
  const [knife, torch, sling, grapple, spear] = all
  knife.line(walnut, 0.019, [
    [0, 0, 0.085],
    [0, 0, -0.1],
  ])
  knife.line(brass, 0.012, [
    [0, -0.04, -0.094],
    [0, 0.04, -0.094],
  ])
  knife.line(
    steel,
    [0.03, 0.031, 0.02, 0.001],
    [
      [0, 0, -0.095],
      [0, 0, -0.24],
      [0, 0.008, -0.335],
      [0, 0.033, -0.409],
    ],
    4,
  )
  torch.line(
    leather,
    [0.018, 0.027, 0.051],
    [
      [0, -0.19, 0],
      [0, 0.34, 0],
      [0, 0.44, 0],
    ],
  )
  for (let i = 0; i < 4; i++)
    torch.line('#41281b', 0.057, [
      [0, 0.359 + i * 0.024, 0],
      [0, 0.381 + i * 0.024, 0],
    ])
  const flame = torch.child(0, 0.44, 0)
  flame.shape(
    '#ff7426',
    [
      [0, 0.043, 0.051],
      [0.09, 0.074, 0.06],
      [0.17, 0.043, 0.032, 0.008, 0.022],
      [0.304, 0.001, 0.001, 0.02, -0.016],
    ],
    8,
  )
  flame.shape(
    '#fff181',
    [
      [0, 0.035, 0.052, 0.01],
      [0.076, 0.051, 0.068, 0.009],
      [0.172, 0.001, 0.001, 0.024, -0.03],
    ],
    7,
  )
  sling.line(leather, 0.02, [
    [0, -0.11, 0],
    [0, 0.108, 0],
  ])
  for (const s of sides)
    sling.line(
      rope,
      [0.02, 0.015, 0.014],
      [
        [0, 0.08, 0],
        [s * 0.069, 0.18, 0],
        [s * 0.077, 0.246, 0],
      ],
    )
  sling.line(ink, 0.008, [
    [-0.077, 0.235, 0],
    [0, 0.21, 0.085],
    [0.077, 0.235, 0],
  ])
  for (let i = 0; i < 4; i++) grapple.loop(rope, 0, -0.088, i * 0.023, 0.084, 0.015, 0.143)
  for (const s of sides)
    grapple.line(
      steel,
      [0.018, 0.021, 0.015, 0.001],
      [
        [0, 0, 0],
        [0, 0.22, 0],
        [s * 0.1, 0.12, 0],
        [s * 0.08, 0.073, 0],
      ],
    )
  spear.line('#b4763b', 0.021, [
    [0, -0.82, 0],
    [0, 0.9, 0],
  ])
  spear.line('#1c665c', 0.024, [
    [0, -0.14, 0],
    [0, 0.17, 0],
  ])
  spear.line(brass, 0.035, [
    [0, 0.807, 0],
    [0, 0.894, 0],
  ])
  spear.shape(
    steel,
    [
      [0.88, 0.026, 0.026],
      [0.981, 0.055, 0.055],
      [1.21, 0.001, 0.001],
    ],
    4,
  )
  spear.line(
    red,
    [0.027, 0.021, 0.002],
    [
      [0, 0.835, 0],
      [0.012, 0.759, 0.082],
      [0.008, 0.61, 0.112],
    ],
  )
  return { all, flame }
}

export function explorer(root: Joint, kind: 'maya' | 'leena' | 'rourke' | 'guard'): Animate {
  const maya = kind === 'maya',
    doctor = kind === 'leena',
    guard = kind === 'guard',
    man = guard || kind === 'rourke'
  const skin = man ? '#bd7953' : doctor ? '#a56043' : '#c57b53'
  const hair = doctor ? '#5e5252' : '#2e2025'
  const cloth = maya ? '#eacd93' : doctor ? '#dddaca' : guard ? '#535e50' : '#73342f'
  const pants = maya ? '#425641' : '#303740'
  const hips = root.child(0, 0.916, 0),
    chest = hips.child(0, 0, 0),
    head = chest.child(0, 0.58, -0.013)
  hips.shape(
    pants,
    [
      [-0.084, 0.164, 0.113],
      [0.004, 0.2, 0.136],
      [0.121, 0.165, 0.107],
    ],
    12,
  )
  chest.shape(
    cloth,
    [
      [0.06, 0.174, 0.122],
      [0.157, 0.154, 0.11],
      [0.315, 0.193, 0.154, -0.018],
      [0.427, 0.228, 0.125],
      [0.487, 0.201, 0.095],
      [0.517, 0.102, 0.08],
    ],
    16,
  )
  chest.shape(
    walnut,
    [
      [0.045, 0.19, 0.14],
      [0.11, 0.185, 0.133],
    ],
    16,
  )
  chest.shape(
    brass,
    [
      [0.049, 0.054, 0.017, -0.138],
      [0.107, 0.054, 0.017, -0.135],
    ],
    8,
    0.28,
  )
  chest.line(skin, 0.069, [
    [0, 0.487, 0],
    [0, 0.652, -0.014],
  ])
  // The scarf ends are hinged independently of the collar.
  const scarf = chest.child(-0.104, 0.526, 0.091)
  if (maya) {
    expeditionPack(chest)
    chest.shape(
      red,
      [
        [0.406, 0.065, 0.061, -0.092],
        [0.486, 0.145, 0.14, -0.022],
        [0.548, 0.128, 0.121],
        [0.565, 0.09, 0.085],
      ],
      14,
    )
    chest.line('#f65e2f', 0.014, [
      [-0.124, 0.522, 0.01],
      [-0.056, 0.483, -0.14],
      [0.079, 0.498, -0.116],
      [0.13, 0.53, 0.01],
    ])
    scarf.line(
      red,
      [0.04, 0.044, 0.039, 0.001],
      [
        [0, 0, 0],
        [-0.082, -0.01, 0.143],
        [-0.139, -0.102, 0.267],
        [-0.223, -0.231, 0.34],
      ],
      5,
    )
    scarf.line(
      '#f25632',
      [0.023, 0.033, 0.001],
      [
        [0, 0, 0],
        [-0.112, -0.074, 0.139],
        [-0.208, -0.157, 0.211],
      ],
      5,
    )
  } else {
    chest.line(walnut, 0.035, [
      [-0.145, 0.472, 0.005],
      [-0.114, 0.405, -0.134],
      [0, 0.304, -0.174],
      [0.119, 0.156, -0.082],
      [0.17, 0.07, 0.02],
    ])
  }
  head.shape(
    skin,
    [
      [0.005, 0.047, 0.059, -0.04],
      [0.042, 0.086, 0.093, -0.029],
      [0.128, 0.136, 0.128, -0.012],
      [0.212, 0.14, 0.128],
      [0.286, 0.106, 0.092],
      [0.31, 0.055, 0.048],
    ],
    18,
  )
  head.shape(
    hair,
    [
      [0.06, 0.101, 0.055, 0.072],
      [0.135, 0.151, 0.097, 0.054],
      [0.207, 0.157, 0.137, 0.013],
      [0.263, 0.15, 0.146, 0.002],
      [0.319, 0.1, 0.103, 0.012],
      [0.338, 0.036, 0.054, 0.02],
    ],
    16,
  )
  head.line(
    skin,
    [0.012, 0.02],
    [
      [0, 0.142, -0.129],
      [0, 0.102, -0.159],
    ],
  )
  head.line('#873f37', 0.007, [
    [-0.028, 0.072, -0.124],
    [0, 0.067, -0.132],
    [0.028, 0.072, -0.124],
  ])
  const pony = head.child(0, 0.21, 0.139)
  const eyes = head.child(0, 0.143, 0)
  for (const s of sides) {
    head.oval(skin, s * 0.133, 0.116, 0.004, 0.023, 0.037, 0.02, 8)
    eyes.oval('#ffebc6', s * 0.058, -0.001, -0.129, 0.03, 0.015, 0.009, 8)
    eyes.oval(ink, s * 0.057, 0, -0.138, 0.014, 0.016, 0.008, 8)
    eyes.oval('#fffbed', s * 0.055 - 0.004, 0.006, -0.146, 0.004, 0.004, 0.003, 6)
    head.line(
      hair,
      [0.008, 0.01, 0.003],
      [
        [s * 0.026, 0.171, -0.135],
        [s * 0.071, 0.182, -0.124],
        [s * 0.099, 0.169, -0.104],
      ],
    )
    if (!man) {
      head.line(
        hair,
        [0.031, 0.031, 0.022, 0.001],
        [
          [s * 0.014, 0.278, -0.116],
          [s * 0.111, 0.218, -0.088],
          [s * 0.129, 0.142, -0.052],
          [s * 0.117, 0.058, -0.06],
        ],
      )
      head.loop(brass, s * 0.134, 0.079, -0.01, 0.014, 0.004, 0.019)
    }
    if (doctor) head.loop(walnut, s * 0.057, 0.141, -0.146, 0.041, 0.005, 0.033)
  }
  if (maya) {
    pony.oval(red, 0, 0.006, 0.021, 0.063, 0.057, 0.038)
    pony.line(
      hair,
      [0.045, 0.079, 0.072, 0.052, 0.002],
      [
        [0, 0, 0.033],
        [0, 0.018, 0.107],
        [0, -0.084, 0.137],
        [0.012, -0.194, 0.16],
        [0.05, -0.267, 0.206],
      ],
      10,
    )
    pony.line(
      '#543129',
      [0.018, 0.027, 0.002],
      [
        [-0.023, 0.032, 0.08],
        [-0.051, -0.079, 0.171],
        [0.027, -0.241, 0.201],
      ],
    )
  } else if (guard) {
    head.shape('#3d443c', [
      [0.183, 0.165, 0.158],
      [0.255, 0.17, 0.17],
      [0.35, 0.096, 0.103],
    ])
    head.shape(ink, [
      [0.18, 0.16, 0.153, -0.004],
      [0.211, 0.171, 0.16, -0.004],
    ])
  } else if (doctor) {
    head.oval(hair, 0, 0.234, 0.152, 0.105, 0.091, 0.09)
  } else {
    head.line('#7c332a', 0.007, [
      [0.096, 0.208, -0.11],
      [0.067, 0.157, -0.144],
      [0.041, 0.092, -0.138],
    ])
    head.shape('#483536', [
      [-0.004, 0.074, 0.059, -0.05],
      [0.032, 0.102, 0.099, -0.032],
      [0.06, 0.105, 0.079, -0.014],
    ])
  }
  const limbs = sides.map((s) => {
    const arm = chest.child(s * 0.221, 0.413, 0),
      elbow = arm.child(0, -0.286, 0),
      hand = elbow.child(0, -0.258, 0)
    arm.shape(
      cloth,
      [
        [-0.225, 0.068, 0.068],
        [-0.118, 0.075, 0.078],
        [-0.006, 0.084, 0.092],
        [0.058, 0.065, 0.054],
        [0.071, 0.033, 0.034],
      ],
      10,
    )
    arm.shape(
      maya ? '#f6dca3' : cloth,
      [
        [-0.216, 0.073, 0.08],
        [-0.157, 0.082, 0.084],
      ],
      10,
    )
    arm.line(skin, 0.057, [
      [0, -0.188, 0],
      [0, -0.292, 0],
    ])
    elbow.line(
      skin,
      [0.052, 0.059, 0.04],
      [
        [0, 0.028, 0],
        [0, -0.063, 0],
        [0, -0.227, 0],
      ],
    )
    elbow.line(walnut, 0.049, [
      [0, -0.163, 0],
      [0, -0.233, 0],
    ])
    elbow.line(brass, 0.05, [
      [0, -0.177, 0],
      [0, -0.193, 0],
    ])
    hand.oval(leather, 0, -0.019, -0.012, 0.049, 0.069, 0.063)
    hand.oval(skin, -s * 0.039, -0.016, -0.048, 0.023, 0.039, 0.025, 7)
    const thigh = hips.child(s * 0.101, 0.003, 0),
      calf = thigh.child(0, -0.423, 0),
      foot = calf.child(0, -0.397, 0)
    thigh.shape(
      pants,
      [
        [-0.434, 0.066, 0.069],
        [-0.323, 0.081, 0.085],
        [-0.117, 0.098, 0.113],
        [-0.018, 0.099, 0.129],
        [0.047, 0.076, 0.096],
      ],
      12,
    )
    thigh.shape(
      '#53604b',
      [
        [-0.269, 0.028, 0.061, 0, s * 0.086],
        [-0.244, 0.033, 0.07, 0, s * 0.086],
        [-0.129, 0.032, 0.071, 0, s * 0.086],
      ],
      8,
      0.35,
    )
    thigh.line(walnut, 0.015, [
      [s * 0.115, -0.143, -0.05],
      [s * 0.115, -0.143, 0.05],
    ])
    calf.shape(pants, [
      [-0.197, 0.069, 0.068],
      [-0.099, 0.084, 0.08, 0.013],
      [0.003, 0.067, 0.073],
      [0.044, 0.04, 0.041],
    ])
    calf.shape(
      leather,
      [
        [-0.425, 0.065, 0.075],
        [-0.32, 0.058, 0.068],
        [-0.207, 0.079, 0.082, 0.005],
        [-0.161, 0.082, 0.088, 0.008],
      ],
      10,
    )
    for (const y of [-0.334, -0.219, -0.172]) {
      const w = y < -0.3 ? 0.066 : 0.082
      calf.shape(
        walnut,
        [
          [y - 0.012, w, w + 0.009],
          [y + 0.012, w, w + 0.009],
        ],
        10,
      )
      calf.line(brass, 0.008, [
        [s * w, y, -0.017],
        [s * w, y, 0.017],
      ])
    }
    foot.shape(
      leather,
      [
        [-0.076, 0.079, 0.146, -0.059],
        [-0.031, 0.081, 0.141, -0.058],
        [0.015, 0.068, 0.079],
        [0.068, 0.057, 0.066],
      ],
      12,
      0.64,
    )
    foot.shape(
      ink,
      [
        [-0.099, 0.075, 0.149, -0.063],
        [-0.066, 0.084, 0.155, -0.063],
      ],
      12,
      0.6,
    )
    for (let i = 0; i < 3; i++)
      foot.line(seam, 0.004, [
        [-0.046, 0.012 - i * 0.015, -0.07 - i * 0.024],
        [0.046, 0.012 - i * 0.015, -0.07 - i * 0.024],
      ])
    return { s, arm, elbow, hand, thigh, calf, foot }
  })
  const gear = maya ? tools(limbs[1].hand) : null
  if (guard || kind === 'rourke')
    limbs[1].hand.line(
      steel,
      [0.024, 0.025, 0.011],
      [
        [0, 0, 0.04],
        [0, 0, -0.2],
        [0, 0.02, -0.398],
      ],
    )
  let t = 0,
    phase = 0,
    travel = 0
  return ({ speed, action: a, time, tool }, dt) => {
    const blend = dt ? 1 - Math.exp(-dt * 15) : 1
    const dead = +(a === 'dead'),
      duck = +(a === 'crouch'),
      jump = +(a === 'jump'),
      climb = +(a === 'climb'),
      grapple = +(a === 'grapple'),
      aim = +(a === 'aim')
    const swim = +(a === 'swim'),
      dodge = a === 'dodge' ? wave(0.55, time) : 0
    const hit = a === 'hurt' ? wave(0.36, time) : 0,
      attack = a === 'attack' ? wave(0.43, time) : 0,
      use = a === 'use' ? wave(0.76, time) : 0
    const ready = +(a === 'warn')
    const run = unit((speed - 2) / 5)
    const step = 0.206 + 0.095 * unit(speed / 2.7) + run * 0.132
    t += dt
    phase += dt * (climb ? 7 : grapple ? 3.5 : Math.min(15.6, ((speed * Math.PI) / (2 * step)) * (1 - 0.34 * run)))
    travel += (unit(speed * 1.28 + climb + swim) - travel) * blend
    const stride = Math.sin(phase) * travel,
      bounce = Math.cos(2 * phase) * travel,
      inhale = Math.sin(t * 2.65)
    const bend = duck * 0.6 + jump * 0.72 + dodge * 0.95
    const path = (Math.asin(Math.sin(phase)) * 2) / Math.PI
    const standing = 0.908 + 0.006 * inhale
    const gaitHeight = standing - travel * (0.76 * (path * step) ** 2 + 0.024 + 0.028 * run)
    hips.position.y = gaitHeight - 0.258 * bend - 0.76 * dead
    hips.turn(-swim * 1.17 + grapple * 0.22 * Math.cos(time * 2.6), -stride * 0.083, dead * 1.52 + dodge * 0.43, blend)
    eyes.scale.y = 0.08 + 0.92 * unit(Math.abs((t % 4.1) - 3.6) * 11)
    chest.turn(
      -0.045 - run * 0.224 - 0.47 * bend - 0.31 * use + 0.34 * hit - 0.17 * attack + grapple * 0.18,
      0.17 * stride + 0.56 * attack - 0.41 * ready,
      -0.048 * stride,
      blend,
    )
    head.turn(
      0.072 + 0.144 * run + 0.3 * bend + 0.16 * use + 0.017 * inhale,
      -0.15 * stride + 0.109 * Math.sin(t * 1.6) * (1 - travel),
      0.035 * Math.sin(2 * t),
      blend,
    )
    pony.turn(
      0.15 + 0.34 * run + 0.21 * bounce + 0.06 * inhale,
      0.27 * stride + 0.097 * Math.sin(2.7 * t),
      0,
      blend,
    )
    scarf.turn(0.1 + 0.36 * run + 0.15 * Math.sin(7 * t) + 0.12 * bounce, -0.12 + 0.18 * stride, 0.05, blend)
    for (const { s, arm, elbow, thigh, calf, foot } of limbs) {
      const cycle = s * stride,
        push = Math.max(0, s * Math.cos(phase)) * travel
      // Each grounded boot travels back at the controller speed. Solve the
      // hip and knee together to plant the sole through each support phase.
      const lift = push ** 2 * (0.119 + 0.123 * run) * (1 - 0.46 * cycle)
      const dy = gaitHeight - 0.258 * bend - 0.098 - lift
      const forward = step * (push > 0 ? cycle : s * path * travel) + 0.071 * bend
      const knee =
        -Math.acos(
          Math.max(
            -1,
            Math.min(1, (dy * dy + forward * forward - 0.423 ** 2 - 0.397 ** 2) / (2 * 0.423 * 0.397)),
          ),
        ) -
        0.46 * climb -
        0.55 * grapple
      const hip =
        Math.atan2(forward, dy) -
        Math.atan2(0.397 * Math.sin(knee), 0.423 + 0.397 * Math.cos(knee)) +
        0.44 * climb +
        0.38 * grapple
      const legBlend = dt ? 1 - Math.exp(-dt * 42) : 1
      thigh.turn(hip, 0, s * (0.047 + 0.15 * bend), legBlend)
      calf.turn(knee, 0, 0, legBlend)
      foot.turn(-hip - knee - 0.38 * push, s * -0.075, 0, legBlend)
      const active = s === 1,
        held = active && tool !== 0,
        hold = held && (tool === 2 || tool === 5)
      const reach = active
        ? aim * 1.34 + attack * 1.4 + use * 0.82 + ready * 1.5
        : 0.48 * use + 0.36 * aim + 0.67 * ready
      arm.turn(
        -0.16 -
          0.59 * cycle * (hold ? 0.4 : 1) +
          reach +
          jump * 0.42 +
          climb * (2.04 + 0.61 * cycle) +
          grapple * (2.58 + 0.12 * s * Math.sin(phase)) +
          swim * (1.39 + cycle),
        active ? -0.48 * attack : 0,
        s *
          (0.16 +
            jump * 0.68 +
            dodge * 0.49 +
            swim * 0.99 +
            0.24 * attack +
            (held ? 0.12 : 0) +
            grapple * -0.11 +
            ready * 0.49),
        blend,
      )
      elbow.turn(
        0.29 +
          0.08 * inhale +
          0.21 * travel +
          0.72 * run +
          (hold ? 0.66 : 0) +
          climb * 0.42 +
          grapple * 0.35 -
          0.22 * aim +
          0.36 * use +
          ready * 0.88,
        0,
        0,
        blend,
      )
    }
    if (gear) {
      gear.all.forEach((b, i) => {
        b.scale.setScalar(i + 1 === tool ? 1 : 0)
        if (i === 1 || i === 4) b.rotation.x = -0.94 - 0.55 * run - attack * 1.98 - aim * 1.97
        else b.rotation.x = -0.19 - 0.53 * run - attack * 0.9 - aim * 1.11
      })
      gear.flame.scale.y = 1 + 0.22 * Math.sin(21 * t) + 0.08 * Math.sin(36 * t)
    }
  }
}
