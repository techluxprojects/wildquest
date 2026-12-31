import { type Animate, type Joint, type Species, sides, unit, wave } from './sculpt'

const soot = '#17151b',
  pearl = '#ffedc5',
  amber = '#ffbb27',
  fawn = '#a66027',
  tan = '#e7b16a'
const key = Math.PI

function eyes(head: Joint, x: number, y: number, z: number, size: number, iris = amber) {
  for (const s of sides) {
    head.oval(soot, s * x, y, z, size * 1.32, size * 1.23, size, 8)
    head.oval(iris, s * x, y, z - size * 0.48, size, size * 0.93, size * 0.78, 8)
    head.oval(soot, s * x, y, z - size * 1.14, size * 0.38, size * 0.77, size * 0.24, 7)
    head.oval(
      '#ffffff',
      s * x - size * 0.27,
      y + size * 0.39,
      z - size * 1.32,
      size * 0.21,
      size * 0.21,
      size * 0.17,
      6,
    )
  }
}

function catOrDog(root: Joint, species: 'wolf' | 'cub' | 'jaguar'): Animate {
  const wolf = species === 'wolf',
    cub = species === 'cub'
  const coat = wolf ? '#635c56' : '#232634',
    light = wolf ? '#c4b59a' : '#414254',
    dark = wolf ? '#343338' : '#10121a'
  const body = root.child(0, 0.726, 0),
    head = body.child(0, 0.186, -0.58)
  body.oval(coat, 0, 0.003, 0.12, 0.205, 0.231, 0.582, 14)
  body.oval(coat, 0, 0.017, -0.237, 0.238, 0.272, 0.362, 12)
  body.oval(light, 0, -0.096, -0.385, 0.188, 0.206, 0.197)
  body.line(
    coat,
    [0.226, 0.254, 0.149],
    [
      [0, 0.022, -0.281],
      [0, 0.126, -0.456],
      [0, 0.221, -0.616],
    ],
    11,
  )
  body.line(
    dark,
    [0.056, 0.108, 0.101, 0.053],
    [
      [0, 0.179, 0.501],
      [0, 0.187, 0.289],
      [0, 0.197, -0.179],
      [0, 0.234, -0.406],
    ],
  )
  for (const s of sides) {
    if (wolf) {
      for (let i = 0; i < 5; i++) {
        const y = 0.29 - i * 0.088,
          z = -0.444 + i * 0.036
        body.line(
          i % 2 ? light : coat,
          [0.117, 0.076, 0.001],
          [
            [s * 0.115, y, z],
            [s * 0.2, y - 0.047, z + 0.009],
            [s * 0.282, y - 0.108, z + 0.162],
          ],
        )
      }
      body.line(
        light,
        [0.101, 0.09, 0.001],
        [
          [s * 0.047, 0.107, -0.545],
          [s * 0.051, -0.008, -0.547],
          [s * 0.04, -0.238, -0.487],
        ],
      )
    } else {
      // Broken rosettes are visible in raking light over the dark coat.
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 5; i++) {
          const y = 0.119 - j * 0.102,
            z = 0.37 - i * 0.151 + 0.041 * (j % 2)
          const mid =
            0.205 * Math.sqrt(Math.max(0, 1 - ((z - 0.12) / 0.582) ** 2 - ((y - 0.003) / 0.231) ** 2))
          const front =
            0.238 * Math.sqrt(Math.max(0, 1 - ((z + 0.237) / 0.362) ** 2 - ((y - 0.017) / 0.272) ** 2))
          const x = s * (Math.max(mid, front) - 0.006)
          body.oval(dark, x, y, z, 0.009, 0.034, 0.044, 6)
          body.oval(coat, x + s * 0.005, y + 0.002, z + 0.003, 0.005, 0.019, 0.029, 6)
        }
    }
  }
  head.oval(coat, 0, 0.053, -0.071, 0.195, 0.179, 0.208, 14)
  head.oval(light, 0, -0.007, -0.153, 0.164, 0.11, 0.129)
  const tip = wolf ? -0.412 : -0.311
  head.line(
    coat,
    [0.12, 0.091, 0.067],
    [
      [0, 0.038, -0.138],
      [0, 0.055, -0.224],
      [0, 0.015, tip],
    ],
    10,
  )
  head.oval(soot, 0, 0.029, tip - 0.016, 0.062, 0.043, 0.036, 9)
  const jaw = head.child(0, -0.064, -0.119)
  jaw.line(
    light,
    [0.095, 0.071, 0.054],
    [
      [0, 0.011, 0.042],
      [0, -0.023, -0.084],
      [0, 0.001, tip + 0.135],
    ],
    9,
  )
  jaw.line('#703032', 0.038, [
    [0, 0.01, -0.09],
    [0, 0.025, tip + 0.158],
  ])
  for (const s of sides) {
    head.oval(light, s * 0.056, -0.011, tip + 0.051, 0.05, 0.044, 0.065)
    head.line(
      pearl,
      [0.019, 0.001],
      [
        [s * 0.059, -0.033, tip + 0.05],
        [s * 0.063, -0.114, tip + 0.059],
      ],
    )
    head.line(
      dark,
      [0.022, 0.029, 0.006],
      [
        [s * 0.045, 0.097, -0.256],
        [s * 0.106, 0.139, -0.218],
        [s * 0.159, 0.147, -0.151],
      ],
    )
    if (wolf) {
      head.line(
        coat,
        [0.089, 0.004],
        [
          [s * 0.118, 0.151, -0.017],
          [s * 0.154, 0.372, 0.014],
        ],
        6,
      )
      head.line(
        '#ad806e',
        [0.052, 0.002],
        [
          [s * 0.12, 0.182, -0.068],
          [s * 0.152, 0.323, -0.009],
        ],
        5,
      )
      head.line(
        light,
        [0.071, 0.015, 0.001],
        [
          [s * 0.103, 0.033, -0.112],
          [s * 0.222, -0.02, -0.013],
          [s * 0.249, -0.023, 0.021],
        ],
      )
    } else {
      head.oval(dark, s * 0.137, 0.177, -0.005, 0.071, 0.081, 0.048)
      head.oval('#855e59', s * 0.136, 0.185, -0.031, 0.052, 0.051, 0.029)
      for (let j = 0; j < 3; j++)
        head.line('#878487', 0.0022, [
          [s * 0.088, -0.011 + j * 0.011, -0.254],
          [s * 0.268, -0.076 + j * 0.045, -0.217],
        ])
    }
  }
  eyes(head, 0.092, 0.083, -0.238, cub ? 0.042 : 0.03)
  const tail = body.child(0, 0.097, 0.563),
    end = tail.child(0, -0.133, 0.438)
  tail.line(
    coat,
    wolf ? [0.071, 0.126, 0.09] : [0.049, 0.043, 0.042],
    [
      [0, 0, -0.029],
      [0, -0.029, 0.192],
      [0, -0.133, 0.438],
    ],
    9,
  )
  if (wolf)
    end.line(
      light,
      [0.093, 0.083, 0.001],
      [
        [0, 0, -0.026],
        [0, -0.079, 0.096],
        [0, -0.161, 0.24],
      ],
      9,
    )
  else
    end.line(
      dark,
      [0.043, 0.04, 0.042, 0.035, 0.027],
      [
        [0, 0, -0.031],
        [0, -0.122, 0.197],
        [0, -0.16, 0.37],
        [0, -0.106, 0.506],
        [0, 0.042, 0.521],
      ],
      9,
    )
  const legs = sides.flatMap((s) =>
    sides.map((d) => {
      const leg = body.child(s * 0.144, -0.007, d * 0.363)
      const shin = leg.child(0, -0.298, d * -0.067),
        foot = shin.child(0, -0.338, d * 0.066)
      leg.oval(coat, 0, -0.079, 0, 0.103, 0.22, d > 0 ? 0.197 : 0.131)
      leg.line(
        coat,
        [0.113, 0.077],
        [
          [0, -0.123, 0],
          [0, -0.31, d * -0.067],
        ],
      )
      shin.line(
        coat,
        [0.078, 0.065, 0.046],
        [
          [0, 0.044, 0],
          [0, -0.146, d * 0.096],
          [0, -0.331, d * 0.067],
        ],
      )
      shin.line(
        light,
        [0.049, 0.044],
        [
          [0, -0.242, d * 0.083],
          [0, -0.344, d * 0.066],
        ],
      )
      foot.oval(light, 0, -0.024, -0.031, 0.075, 0.057, 0.11, 9)
      for (let i = -1; i <= 1; i++)
        foot.line(
          dark,
          [0.012, 0.001],
          [
            [i * 0.041, -0.048, -0.113],
            [i * 0.041, -0.066, -0.156],
          ],
          5,
        )
      return { s, d, leg, shin, foot }
    }),
  )
  let t = 0,
    phase = 0
  return ({ speed, action: a, time }, dt) => {
    const blend = dt ? 1 - Math.exp(-16 * dt) : 1
    root.scale.setScalar(cub ? 0.51 : wolf ? 0.98 : 1.09)
    const warn = +(a === 'warn'),
      attack = a === 'attack' ? wave(0.286, time) : 0,
      moving = unit(speed),
      fast = unit((speed - 2) / 3)
    t += dt
    phase += dt * Math.min(19, 2 + speed * 3.62)
    const nod = Math.sin(phase * 2) * moving
    body.position.y =
      0.726 + 0.009 * Math.sin(t * 3) - 0.046 * moving + 0.044 * nod - 0.168 * warn + 0.291 * attack
    body.turn(0.034 * nod - 0.117 * warn + 0.23 * attack, 0, a === 'dead' ? 1.43 : 0, blend)
    head.turn(
      0.073 + warn * 0.46 + attack * 0.36 - 0.062 * nod,
      0.133 * Math.sin(2.57 * t) * (1 - moving - warn),
      0.072 * Math.sin(t * 1.63),
      blend,
    )
    jaw.turn(-0.05 - 0.49 * warn - 0.68 * attack - 0.064 * Math.sin(t * 7), 0, 0, blend)
    tail.turn(0.32 + 0.25 * Math.sin(t * 3) - 0.59 * warn, 0.358 * Math.sin(t * 4), 0, blend)
    end.turn(0.057 + 0.22 * Math.cos(t * 3), 0.46 * Math.sin(t * 4 - 1), 0, blend)
    for (const { leg, shin, s, d, foot } of legs) {
      const p = phase + (s * d > 0 ? 0 : key) + d * 0.31
      const stride = Math.sin(p) * moving,
        lift = Math.max(0, Math.cos(p)) * moving
      const swing = stride * (0.52 + 0.33 * fast) + 0.361 * lift - (0.84 * attack + 0.31 * warn) * d
      const bend = -lift * 0.81 - 0.44 * warn
      leg.turn(swing, 0, s * 0.21 * warn, blend)
      shin.turn(bend, 0, 0, blend)
      foot.turn(-swing - bend, 0, 0, blend)
    }
  }
}

function monkey(root: Joint): Animate {
  const body = root.child(0, 0.26, 0),
    head = body.child(0, 0.193, -0.099)
  body.oval(fawn, 0, 0.042, 0, 0.123, 0.185, 0.138)
  body.oval(tan, 0, 0.021, -0.058, 0.103, 0.139, 0.103)
  head.oval(fawn, 0, 0.064, -0.018, 0.169, 0.161, 0.147, 14)
  head.line(
    fawn,
    [0.045, 0.024, 0.001],
    [
      [0, 0.185, 0.006],
      [0.012, 0.24, 0.031],
      [0.019, 0.253, 0.067],
    ],
  )
  head.oval(tan, 0, 0.024, -0.123, 0.104, 0.082, 0.093)
  head.oval(soot, 0, 0.051, -0.205, 0.03, 0.016, 0.013, 8)
  head.line(soot, 0.005, [
    [-0.041, 0.008, -0.197],
    [0, -0.001, -0.211],
    [0.041, 0.008, -0.197],
  ])
  const limbs = sides.map((s) => {
    head.oval(fawn, s * 0.16, 0.063, -0.019, 0.064, 0.072, 0.04)
    head.oval('#d68262', s * 0.17, 0.063, -0.046, 0.041, 0.051, 0.025)
    head.oval(tan, s * 0.064, 0.096, -0.11, 0.076, 0.08, 0.061)
    const arm = body.child(s * 0.113, 0.127, -0.036),
      leg = body.child(s * 0.071, -0.042, 0.034)
    arm.line(
      fawn,
      [0.041, 0.037, 0.027],
      [
        [0, 0, 0],
        [s * 0.046, -0.121, 0.021],
        [s * 0.034, -0.24, -0.053],
      ],
    )
    arm.oval(tan, s * 0.034, -0.24, -0.053, 0.034, 0.04, 0.042, 8)
    leg.line(
      fawn,
      [0.067, 0.051, 0.033],
      [
        [0, 0, 0],
        [s * 0.019, -0.074, -0.058],
        [s * 0.03, -0.169, 0.014],
      ],
    )
    leg.oval(tan, s * 0.03, -0.177, -0.024, 0.047, 0.032, 0.079, 8)
    return { s, arm, leg }
  })
  eyes(head, 0.066, 0.095, -0.153, 0.029, '#5b3023')
  body.line('#c83624', 0.021, [
    [-0.099, 0.172, 0.038],
    [0, 0.137, -0.139],
    [0.099, 0.172, 0.038],
  ])
  const tail = body.child(0, -0.018, 0.091)
  tail.line(
    fawn,
    [0.037, 0.034, 0.031, 0.028, 0.026, 0.025, 0.018],
    [
      [0, 0, 0],
      [0, -0.028, 0.152],
      [0, 0.081, 0.281],
      [0, 0.237, 0.294],
      [0, 0.286, 0.231],
      [0, 0.251, 0.161],
      [0, 0.193, 0.172],
    ],
  )
  let t = 0,
    phase = 0
  return ({ speed, action: a }, dt) => {
    t += dt
    phase += dt * (3 + speed * 3.2)
    const move = unit(speed),
      stride = Math.sin(phase) * move
    body.position.y = 0.258 + 0.032 * move * (1 + Math.sin(phase * 2)) + 0.007 * Math.cos(t * 4)
    body.rotation.x = -0.49 * move
    head.rotation.set(
      0.5 * move + 0.122 * Math.sin(t * 4.3),
      0.34 * Math.sin(t * 1.78),
      0.14 * Math.sin(t * 3.8),
    )
    tail.rotation.set(-0.17, 0.58 * Math.sin(3.7 * t), 0.32 * Math.cos(t * 3.1))
    for (const { s, arm, leg } of limbs) {
      arm.rotation.x = -s * stride * 0.87 + (s === 1 && (a === 'warn' || a === 'use') ? 1.7 : 0)
      leg.rotation.x = s * stride * 0.83 + 0.4 * move
    }
  }
}

function reptile(root: Joint, snake: boolean): Animate {
  const olive = snake ? '#617838' : '#3e543e',
    scales = '#26382d'
  const body = root.child(0, snake ? 0.099 : 0.284, 0)
  const neck = body.child(0, 0, snake ? 0 : -0.683)
  const head = neck.child(0, snake ? 0.54 : 0.036, snake ? -0.149 : -0.182)
  const jaw = head.child(0, -0.067, -0.051)
  const tail = body.child(0, 0, snake ? 0.25 : 0.658)
  if (snake) {
    body.line(
      olive,
      [0.091, 0.094, 0.09, 0.091, 0.084, 0.078],
      [
        [0, 0, 0],
        [-0.11, 0.02, 0.228],
        [0.181, 0, 0.34],
        [0.334, 0, 0.194],
        [0.202, 0, -0.032],
        [0, 0, -0.039],
      ],
      9,
    )
    tail.line(
      scales,
      [0.062, 0.045, 0.001],
      [
        [0, 0, 0],
        [-0.26, 0, 0.188],
        [-0.364, 0.047, 0.422],
      ],
    )
    neck.line(
      olive,
      [0.091, 0.084, 0.105, 0.074],
      [
        [0, 0, 0],
        [0, 0.171, 0.042],
        [0, 0.426, -0.05],
        [0, 0.54, -0.149],
      ],
      10,
    )
    neck.line(
      tan,
      [0.045, 0.074, 0.046],
      [
        [0, 0.128, -0.032],
        [0, 0.338, -0.088],
        [0, 0.54, -0.178],
      ],
    )
    head.oval(olive, 0, 0.002, -0.068, 0.121, 0.078, 0.166)
    jaw.oval(tan, 0, 0, -0.069, 0.096, 0.027, 0.115)
    for (const s of sides) {
      neck.oval(olive, s * 0.093, 0.394, -0.071, 0.091, 0.118, 0.051)
      neck.oval(amber, s * 0.121, 0.403, -0.112, 0.04, 0.061, 0.014)
      neck.oval(scales, s * 0.121, 0.403, -0.123, 0.029, 0.042, 0.011)
      head.line(
        pearl,
        [0.014, 0.001],
        [
          [s * 0.052, -0.034, -0.184],
          [s * 0.05, -0.114, -0.18],
        ],
      )
      jaw.line('#cf4429', 0.004, [
        [0, 0, -0.101],
        [0, 0, -0.214],
        [s * 0.031, 0.004, -0.253],
      ])
    }
    eyes(head, 0.078, 0.029, -0.156, 0.022)
  } else {
    body.oval(olive, 0, 0, 0, 0.379, 0.251, 0.922, 13)
    tail.line(
      olive,
      [0.247, 0.129, 0.014],
      [
        [0, 0, 0],
        [0, -0.116, 0.63],
        [0.123, -0.166, 1.44],
      ],
      10,
    )
    head.line(
      olive,
      [0.26, 0.143, 0.11],
      [
        [0, 0, 0.273],
        [0, 0, -0.144],
        [0, 0, -0.651],
      ],
      10,
    )
    jaw.line(
      '#727952',
      [0.155, 0.117, 0.069],
      [
        [0, 0, 0.108],
        [0, -0.049, -0.226],
        [0, -0.048, -0.592],
      ],
      10,
    )
    for (const s of sides) {
      head.oval(olive, s * 0.152, 0.136, -0.054, 0.092, 0.079, 0.16)
      for (let i = 0; i < 8; i++) {
        const x = s * (0.081 + i * 0.01),
          z = -0.595 + i * 0.069
        head.line(
          pearl,
          [0.024, 0.001],
          [
            [x, -0.034, z],
            [x, -0.133, z],
          ],
        )
        jaw.line(
          pearl,
          [0.019, 0.001],
          [
            [x, -0.014, z - 0.027],
            [x, 0.064, z - 0.027],
          ],
        )
      }
      for (let i = 0; i < 8; i++) {
        const z = -0.65 + i * 0.191,
          y = 0.224 - 0.144 * z * z
        body.line(
          scales,
          [0.086, 0.003],
          [
            [s * 0.115, y, z],
            [s * 0.115, y + 0.112, z + 0.039],
          ],
          5,
        )
      }
      for (const d of sides)
        body.line(
          olive,
          [0.116, 0.082, 0.061, 0.018],
          [
            [s * 0.222, 0, d * 0.49],
            [s * 0.438, -0.081, d * 0.591],
            [s * 0.403, -0.229, d * 0.528],
            [s * 0.41, -0.239, d * 0.493 - 0.169],
          ],
        )
    }
    eyes(head, 0.166, 0.158, -0.16, 0.036)
  }
  let t = 0
  return ({ speed, action: a, time }, dt) => {
    t += dt
    const angry = +(a === 'warn'),
      strike = a === 'attack' ? wave(0.28, time) : 0
    const swing = Math.sin(t * (5 + unit(speed) * 4))
    tail.rotation.y = swing * 0.51
    body.rotation.y = swing * 0.15
    neck.rotation.set(0.271 * angry - (snake ? 1.01 : 0.14) * strike, 0.182 * swing, 0)
    head.rotation.x = angry * 0.18 + 0.055 * Math.sin(t * 4) + strike * 0.49
    jaw.rotation.x = -(0.088 + 0.68 * angry + 0.35 * strike)
  }
}

function spider(root: Joint): Animate {
  const body = root.child(0, 0.235, 0)
  body.oval('#38222b', 0, 0.051, 0.112, 0.173, 0.142, 0.192)
  body.oval(soot, 0, 0.012, -0.083, 0.143, 0.113, 0.125)
  body.oval('#c52d1f', 0, 0.155, 0.138, 0.067, 0.054, 0.084, 8)
  eyes(body, 0.055, 0.058, -0.19, 0.033, '#f0351b')
  const legs = sides.flatMap((s) => {
    body.line(
      pearl,
      [0.024, 0.018, 0.003],
      [
        [s * 0.068, -0.034, -0.163],
        [s * 0.082, -0.079, -0.223],
        [s * 0.052, -0.126, -0.232],
      ],
    )
    return Array.from({ length: 4 }, (_, i) => {
      const z = (i - 1.5) * 0.14
      const leg = body.child(s * 0.074, 0, z * 0.337)
      leg.line(
        soot,
        [0.031, 0.028, 0.025, 0.001],
        [
          [0, 0, 0],
          [s * 0.212, 0.109, z],
          [s * 0.316, 0.034, z * 1.17],
          [s * 0.404, -0.244, z * 1.29],
        ],
      )
      leg.oval('#ba5d2c', s * 0.212, 0.109, z, 0.03, 0.032, 0.032, 7)
      return { s, i, leg }
    })
  })
  let t = 0
  return ({ speed, action: a }, dt) => {
    t += dt
    body.rotation.x = a === 'warn' ? 0.41 : 0.04 * Math.sin(t * 5)
    for (const { s, i, leg } of legs) {
      const p = i * 2.84 + t * 14
      leg.rotation.set(
        0,
        0.23 * unit(speed) * Math.cos(p),
        s * (0.031 + 0.15 * unit(speed) * Math.sin(p)),
        'YXZ',
      )
    }
  }
}

function eagle(root: Joint): Animate {
  const body = root.child(0, 0.284, 0)
  body.oval('#533328', 0, 0, 0, 0.156, 0.144, 0.358)
  body.oval(pearl, 0, 0.083, -0.299, 0.13, 0.121, 0.159)
  body.line(
    amber,
    [0.072, 0.051, 0.005],
    [
      [0, 0.071, -0.388],
      [0, 0.044, -0.494],
      [0, -0.013, -0.506],
    ],
    6,
  )
  eyes(body, 0.084, 0.107, -0.399, 0.022)
  const wings = sides.map((s) => {
    body.line(
      amber,
      [0.019, 0.022, 0.004],
      [
        [s * 0.064, -0.076, 0],
        [s * 0.076, -0.172, 0.017],
        [s * 0.091, -0.196, -0.079],
      ],
    )
    const wing = body.child(s * 0.076, 0.033, -0.021),
      tip = wing.child(s * 0.51, 0, 0)
    wing.line(
      '#58392c',
      [0.126, 0.098, 0.053],
      [
        [0, 0, 0],
        [s * 0.23, 0.018, -0.04],
        [s * 0.523, 0, -0.054],
      ],
    )
    for (let i = 0; i < 6; i++) {
      const x = 0.091 * i
      wing.line(
        i % 2 ? '#7d533d' : '#654233',
        [0.074, 0.069, 0.009],
        [
          [s * x, 0, -0.05],
          [s * (x + 0.083), 0, 0.116],
          [s * (x + 0.141), -0.037, 0.346 - i * 0.014],
        ],
        5,
      )
      tip.line(
        i % 2 ? soot : '#412e29',
        [0.057, 0.053, 0.001],
        [
          [0, 0, 0.054 - 0.03 * i],
          [s * 0.22, 0, 0.216 - 0.065 * i],
          [s * (0.347 + 0.033 * i), 0.056, 0.424 - 0.094 * i],
        ],
        5,
      )
      body.line(
        pearl,
        [0.034, 0.015],
        [
          [0, 0, 0.212],
          [s * 0.034 * i, 0, 0.638 - 0.008 * i],
        ],
        6,
      )
    }
    return { s, wing, tip }
  })
  let t = 0
  return ({ action: a }, dt) => {
    t += dt
    body.position.y = 0.42 + 0.12 * Math.cos(t * 7)
    body.rotation.x = a === 'attack' ? -0.76 : 0.08 * Math.sin(5 * t)
    for (const { s, wing, tip } of wings) {
      wing.rotation.z = s * 0.68 * Math.sin(t * 7)
      tip.rotation.z = s * 0.48 * Math.sin(t * 7 - 0.82)
    }
  }
}

function deer(root: Joint): Animate {
  const coat = '#9c6239',
    belly = '#e8d7bc',
    hoof = '#231f20'
  const body = root.child(0, 0.86, 0)
  body.oval(coat, 0, 0.02, 0.06, 0.21, 0.24, 0.56, 13)
  body.oval(belly, 0, -0.1, 0.03, 0.16, 0.14, 0.44, 11)
  // Subtle spotted flanks
  for (const s of sides) {
    for (let i = 0; i < 6; i++) {
      body.oval(belly, s * 0.195, 0.04 + (i % 2) * 0.07, -0.22 + i * 0.11, 0.012, 0.022, 0.024, 6)
    }
  }
  const neck = body.child(0, 0.15, -0.44)
  neck.line(
    coat,
    [0.14, 0.105, 0.088],
    [
      [0, -0.02, 0.05],
      [0, 0.26, -0.08],
      [0, 0.52, -0.16],
    ],
    10,
  )
  neck.line(
    belly,
    [0.08, 0.055],
    [
      [0, 0.02, -0.04],
      [0, 0.42, -0.2],
    ],
    8,
  )
  const head = neck.child(0, 0.54, -0.18)
  head.oval(coat, 0, 0.02, -0.06, 0.095, 0.1, 0.15, 11)
  head.line(
    coat,
    [0.065, 0.044],
    [
      [0, 0, -0.14],
      [0, -0.03, -0.28],
    ],
    8,
  )
  head.oval(soot, 0, -0.028, -0.3, 0.032, 0.024, 0.022, 7)
  eyes(head, 0.064, 0.04, -0.11, 0.02, '#2a1c14')
  for (const s of sides) {
    head.line(
      coat,
      [0.038, 0.006],
      [
        [s * 0.06, 0.09, 0.02],
        [s * 0.14, 0.24, 0.06],
      ],
      6,
    )
    head.line(
      belly,
      [0.024, 0.004],
      [
        [s * 0.065, 0.105, 0.005],
        [s * 0.125, 0.21, 0.04],
      ],
      5,
    )
  }
  const tail = body.child(0, 0.12, 0.54)
  tail.line(
    belly,
    [0.045, 0.055, 0.01],
    [
      [0, 0, 0],
      [0, -0.07, 0.09],
      [0, -0.17, 0.08],
    ],
    7,
  )
  const legs = sides.flatMap((s) =>
    sides.map((d) => {
      const leg = body.child(s * 0.12, -0.03, d * 0.36)
      const shin = leg.child(0, -0.38, d * -0.03)
      const ankle = shin.child(0, -0.39, d * 0.02)
      leg.line(
        coat,
        [0.076, 0.048],
        [
          [0, 0, 0],
          [0, -0.39, d * -0.03],
        ],
        8,
      )
      shin.line(
        coat,
        [0.044, 0.032],
        [
          [0, 0.02, 0],
          [0, -0.39, d * 0.02],
        ],
        8,
      )
      ankle.oval(hoof, 0, -0.03, -0.01, 0.032, 0.038, 0.045, 7)
      return { s, d, leg, shin, ankle }
    }),
  )
  let t = 0,
    phase = 0
  return ({ speed, action: a }, dt) => {
    const blend = dt ? 1 - Math.exp(-16 * dt) : 1
    const moving = unit(speed)
    t += dt
    phase += dt * Math.min(18, 2.2 + speed * 3.5)
    const bound = Math.sin(phase) * moving
    body.position.y = 0.86 + 0.055 * Math.abs(bound)
    body.turn(0.06 * Math.cos(phase * 2) * moving, 0, 0, blend)
    neck.turn(0.18 + 0.12 * Math.sin(t * 1.9) * (1 - moving) - 0.18 * moving, 0, 0, blend)
    head.turn(
      (a === 'warn' ? 0.2 : -0.08) + 0.09 * Math.cos(t * 2.3),
      0.16 * Math.sin(t * 1.4) * (1 - moving),
      0,
      blend,
    )
    tail.turn(0.28 + 0.35 * moving + 0.18 * Math.sin(t * 6), 0, 0, blend)
    for (const { s, d, leg, shin, ankle } of legs) {
      const p = phase + (d > 0 ? 0.35 : Math.PI) + (s > 0 ? 0.22 : 0)
      const swing = Math.sin(p) * moving
      leg.turn(0.55 * swing, 0, 0, blend)
      shin.turn(-0.48 * Math.max(0, -swing) - 0.15 * moving, 0, 0, blend)
      ankle.turn(0.25 * swing, 0, 0, blend)
    }
  }
}

export function animal(root: Joint, kind: Exclude<Species, 'leena' | 'rourke' | 'guard'>): Animate {
  switch (kind) {
    case 'deer':
      return deer(root)
    case 'eagle':
      return eagle(root)
    case 'spider':
      return spider(root)
    case 'monkey':
      return monkey(root)
    case 'snake':
    case 'croc':
      return reptile(root, kind === 'snake')
    default:
      return catOrDog(root, kind)
  }
}
