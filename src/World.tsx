import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { height, trail, obstacles, ramp, rng } from './terrain'
import { Builder, geometry, type Level, type Shape } from './levels/builder'
import { shore } from './levels/shore'
import { green } from './levels/green'
import { prison } from './levels/prison'
import { village } from './levels/village'
import { river } from './levels/river'
import { pass } from './levels/pass'
import { caves } from './levels/caves'
import { cliffs } from './levels/cliffs'
import { sky } from './levels/sky'
import { stronghold } from './levels/stronghold'
import { temple } from './levels/temple'
import { heart } from './levels/heart'
import { Atmosphere } from './levels/Atmosphere'
import { createMicroMaps, createTerrainMaps, SKY_SUN_DIR, type MicroMaps } from './materials'

const levels = [shore, green, prison, village, river, pass, caves, cliffs, sky, stronghold, temple, heart]

function landscape(stage: number, quality: number, l: Level) {
  const detail = [0.85, 1.35, 1.75, 2][quality]
  const g = new T.PlaneGeometry(96, 160, 96 * detail, 160 * detail).rotateX(-Math.PI / 2).translate(0, 0, -44)
  const p = g.attributes.position,
    colors: number[] = [],
    c = new T.Color()
  const soil = new T.Color(l.soil),
    edge = new T.Color(l.edge),
    path = new T.Color(l.path),
    wet = new T.Color('#6f5638')
  const rand = rng(21 + stage)
  const obs = obstacles(stage)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = height(stage, x, z)
    p.setY(i, y)
    const d = Math.abs(x - trail(stage, z)),
      mottled = Math.sin(x * 1.6 + z * 0.74) * Math.sin(z * 1.3) * 0.19
    c.copy(path)
      .lerp(soil, ramp(1.05, 2.8, d + mottled + rand() * 0.33))
      .lerp(edge, ramp(2.7, 9.6, d) * (stage === 0 ? ramp(4, -11, x) * 0.97 + ramp(-34, -65, z) * 0.8 : 1))
    if (stage === 0) c.lerp(wet, ramp(0.57, -0.14, y) * 0.78)
    if (stage === 7) c.lerp(edge, ramp(1, 2.5, y - height(stage, x, z + 4)) * 0.56)
    if (stage === 10) {
      const nearest = Math.min(...[1, -24, -57, -84, -98].map((a) => Math.abs(z - a)))
      const light = ramp(7, 0, Math.hypot(nearest, Math.abs(x) - 7.5))
      c.r += light * 0.29
      c.g += light * 0.08
    }

    // Subtle ambient occlusion near large obstacles and in low ground creases (no heavy black halos)
    let ao = 1
    for (let k = 0; k < obs.length; k++) {
      const o = obs[k]
      const od = Math.hypot(x - o.x, z - o.z)
      if (od < o.r * 2.4) {
        ao = Math.min(ao, 0.72 + 0.28 * ramp(o.r * 0.65, o.r * 2.4, od))
      }
    }
    const crevice = Math.max(0, height(stage, x + 0.9, z) + height(stage, x - 0.9, z) - 2 * y) * 0.08
    ao *= Math.max(0.76, 1 - Math.min(0.24, crevice))

    c.multiplyScalar(
      ao * (1.02 + mottled * 0.45 + rand() * 0.068 + Math.sin(x * 0.74 + z * 0.37) * Math.sin(z * 0.68) * 0.1),
    )
    colors.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  const isWet = l.weather === 'rain' || l.weather === 'storm' || stage === 0
  const hasTiles = stage >= 8
  const maps = createTerrainMaps(stage, isWet, hasTiles)
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    map: maps.map,
    bumpMap: maps.bumpMap,
    bumpScale: hasTiles ? 0.085 : 0.048,
    roughnessMap: maps.roughnessMap,
    roughness: isWet ? 0.98 : 1,
    metalness: stage === 11 || stage === 9 ? 0.08 : 0.02,
    flatShading: false,
  })
  const ground = new T.Mesh(g, mat)
  ground.receiveShadow = true
  return ground
}

function plantForest(b: Builder) {
  const { rand, level: l, stage, quality } = b
  const density = [0.34, 0.64, 0.85, 1][quality] ?? 0.64
  for (const { x, z, r, kind } of obstacles(stage)) {
    const y = b.y(x, z)
    if (kind === 'tree') b.tree(x, y, z, r)
    if (kind === 'palm') b.palm(x, y, z, r * 3.1)
    if (kind === 'column') b.column(x, y, z, r, 10)
    if (kind === 'rock') {
      const h = r * (stage === 6 ? 4.5 : 1.1 + rand())
      b.rock(x, y, z, r * 1.16, h)
      if (stage < 6) b.rock(x, y + h * 0.66, z, r * 0.98, h * 0.42, l.moss)
    }
  }
  for (let i = 0; i < 132; i++) {
    let x = (i % 2 ? -1 : 1) * (26 + rand() * 20),
      z = 24 - rand() * 140
    if (i < 24) {
      x = rand() * 60 - 30
      z = -106 - rand() * 16
    }
    if (stage === 0 && x > 7 && z > -40) continue
    if (stage === 7 && x < 0) continue
    const y = b.y(x, z)
    if (stage === 6 || stage === 11) b.rock(x, y, z, 7, 16 + rand() * 9)
    else if (i % 4 === 0 && stage !== 7 && stage !== 8) b.rock(x, y, z, 6, 5 + rand() * 10)
    else b.tree(x, y - 0.33, z, 0.9 + rand(), true)
  }
  if (stage === 11 || stage === 9) return
  for (let i = 0; i < 6650 * density; i++) {
    const x = rand() * 44 - 22,
      z = 15 - rand() * 119,
      y = b.y(x, z)
    const d = Math.abs(x - trail(stage, z)),
      s = 0.52 + rand() * 0.82,
      a = rand() * 6.28
    if (stage === 4 && z < -5 && z > -74 && Math.abs(x) < 16) continue
    if (i % 8 === 1 && d < 5) {
      const radius = 0.04 + 0.11 * rand()
      b.rock(x, y, z, radius, radius * 0.54, i % 3 ? l.soil : l.stone)
    }
    if (d < 1.65 + rand() * 0.63 || y < -0.15) continue
    if (stage === 0 && z > -38 && x > -4 && (rand() > 0.18 || x > 6)) continue
    if ((stage === 10 && Math.abs(x) < 8) || (stage === 6 && rand() < 0.76) || (stage === 2 && Math.abs(x) < 11)) continue
    const c = b.pick(l.foliage)
    if (i % 12 === 0 || i % 16 === 1) {
      b.add(i % 12 === 0 ? 'fern' : 'blade', [x, y - 0.06, z], [s, s, s], c, [0, a, 0])
      if (i % 5 === 1)
        b.add(
          'spire',
          [x, y + s * 0.69, z],
          [0.107 * s, 0.51 * s, 0.11 * s],
          stage === 6 ? '#61e1ec' : i % 3 ? '#ed5326' : '#ffd253',
          [0.21, a, 0.24],
        )
    } else b.add('grass', [x, y - 0.035, z], [s, s, s], c, [0, a, 0])
  }
}

function halos(matrices: T.Matrix4[], colors: T.Color[]) {
  const g = new T.BufferGeometry()
  const positions = matrices.flatMap((m) => m.elements.slice(12, 15))
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute(
    'tint',
    new T.Float32BufferAttribute(
      colors.flatMap((c) => c.toArray()),
      3,
    ),
  )
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec3 tint;
      varying vec3 vColor;
      void main() {
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(1100./max(.1,-p.z),8.,220.);
        vColor=tint*(1.-smoothstep(23.,60.,-p.z));
      }`,
    fragmentShader: `
      varying vec3 vColor;
      void main(){
        float brightness=pow(max(0.,1.-length(gl_PointCoord-.5)*2.),3.);
        gl_FragColor=vec4(vColor,.65*brightness);
        #include <colorspace_fragment>
      }`,
  })
  return new T.Points(g, mat)
}

function makeMaterial(
  shape: Shape,
  stage: number,
  l: Level,
  wind: { value: number },
  micro: MicroMaps,
): T.Material {
  if (shape === 'glow' || shape === 'panel') return new T.MeshBasicMaterial({ toneMapped: false })

  const leafy = ['grass', 'frond', 'blade', 'fern'].includes(shape)
  const canopy = shape === 'crown'
  const isWet = l.weather === 'rain' || l.weather === 'storm'

  if (leafy || canopy) {
    const mat = new T.MeshStandardMaterial({
      vertexColors: leafy,
      side: leafy ? T.DoubleSide : T.FrontSide,
      roughness: isWet ? 0.44 : canopy ? 0.78 : 0.68,
      metalness: 0.02,
      flatShading: canopy,
    })
    const sunColor = new T.Color(l.sun)
    const transStrength = l.enclosed ? 0.16 : 0.42
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.tWind = wind
      sh.uniforms.uSunDir = { value: SKY_SUN_DIR }
      sh.uniforms.uSunTint = { value: sunColor }
      sh.uniforms.uTrans = { value: transStrength }
      sh.vertexShader =
        'uniform float tWind;\nvarying vec3 vLeafWorldPos;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          ${leafy ? 'transformed.x+=sin(tWind*1.85+instanceMatrix[3].x*.45+instanceMatrix[3].z*.65)*.093*position.y;' : ''}
          vec4 lwp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
          vLeafWorldPos = lwp.xyz;`,
        )
      sh.fragmentShader =
        'uniform vec3 uSunDir;\nuniform vec3 uSunTint;\nuniform float uTrans;\nvarying vec3 vLeafWorldPos;\n' +
        sh.fragmentShader.replace(
          '#include <dithering_fragment>',
          `vec3 viewDirW = normalize(cameraPosition - vLeafWorldPos);
          float backLit = pow(clamp(dot(viewDirW, -uSunDir), 0.0, 1.0), 3.0);
          gl_FragColor.rgb += diffuseColor.rgb * uSunTint * backLit * uTrans;
          #include <dithering_fragment>`,
        )
    }
    return mat
  }

  if (shape === 'ring') {
    return new T.MeshStandardMaterial({
      metalness: 0.74,
      roughness: 0.34,
      bumpMap: micro.metalBump,
      bumpScale: 0.018,
    })
  }

  if (shape === 'crystal') {
    return new T.MeshStandardMaterial({
      metalness: 0.18,
      roughness: 0.16,
      emissive: stage === 6 ? '#1d7874' : '#3a4a6e',
      emissiveIntensity: 0.35,
    })
  }

  if (shape === 'stone' || shape === 'disk') {
    return new T.MeshStandardMaterial({
      roughness: isWet ? 0.68 : 0.91,
      metalness: 0.04,
      bumpMap: micro.stoneBump,
      bumpScale: 0.085,
      flatShading: true,
    })
  }

  if (shape === 'spire') {
    const caveCrystal = stage === 6
    return new T.MeshStandardMaterial({
      roughness: caveCrystal ? 0.28 : isWet ? 0.7 : 0.88,
      metalness: caveCrystal ? 0.12 : 0.04,
      bumpMap: caveCrystal ? undefined : micro.stoneBump,
      bumpScale: 0.055,
      flatShading: true,
    })
  }

  if (shape === 'rope') {
    return new T.MeshStandardMaterial({
      roughness: 0.96,
      metalness: 0,
    })
  }

  // Timber, bark, planks, shafts, columns, blocks
  const templeMetal = (stage === 11 || stage === 9 || stage === 2) && shape === 'shaft'
  return new T.MeshStandardMaterial({
    roughness: templeMetal ? 0.42 : isWet ? 0.64 : 0.82,
    metalness: templeMetal ? 0.48 : 0.03,
    bumpMap: templeMetal ? micro.metalBump : micro.woodBump,
    bumpScale: templeMetal ? 0.025 : 0.052,
    flatShading: false,
  })
}

function generateStage(stage: number, quality: number, l: Level) {
  const b = new Builder(stage, quality, l)
  l.decorate(b)
  plantForest(b)
  const wind = { value: 0 }
  const micro = createMicroMaps()
  const group = new T.Group()
  group.add(landscape(stage, quality, l))
  for (const { shape, matrices, colors } of b.batches.values()) {
    const leafy = ['grass', 'frond', 'blade', 'fern'].includes(shape)
    const mat = makeMaterial(shape, stage, l, wind, micro)
    const mesh = new T.InstancedMesh(geometry(shape), mat, matrices.length)
    for (let i = 0; i < matrices.length; i++) {
      mesh.setMatrixAt(i, matrices[i])
      mesh.setColorAt(i, colors[i])
    }
    mesh.castShadow =
      quality > 0 && !l.enclosed && (!leafy || shape === 'frond') && !['glow', 'panel', 'rope'].includes(shape)
    mesh.receiveShadow = quality > 0 && (shape !== 'grass' || quality > 1)
    mesh.computeBoundingSphere()
    group.add(mesh)
    if (shape === 'glow') group.add(halos(matrices, colors))
  }
  return { group, wind, micro }
}

type WorldProps = { stage: number; quality: number; jammed?: boolean }
function Stage({ stage, quality, jammed }: WorldProps) {
  const l = levels[stage]
  const { group, wind, micro } = useMemo(() => generateStage(stage, quality, l), [stage, quality, l])
  const sun = useRef<T.DirectionalLight>(null!)
  const resolution = [512, 1024, 2048, 2048][quality] || 1024
  useEffect(
    () => () => {
      group.children.forEach((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          o.geometry.dispose()
          if (o.material instanceof T.MeshStandardMaterial) {
            o.material.map?.dispose()
            o.material.bumpMap?.dispose()
            o.material.roughnessMap?.dispose()
          } else {
            o.material.map?.dispose()
          }
          o.material.dispose()
        }
        if (o instanceof T.InstancedMesh) o.dispose()
      })
      micro.dispose()
    },
    [group, micro],
  )
  useFrame(({ camera }, dt) => {
    wind.value += Math.min(dt, 0.1) * (stage === 5 || stage === 7 || stage === 8 ? 2 : 1)
    const s = sun.current
    const { x, z } = camera.position,
      y = height(stage, x, z)
    const cx = Math.floor(x),
      cz = Math.floor(z) - 4
    // Motivated key light aligned with sky sun direction for coherent shadows & speculars
    s.position.set(cx + SKY_SUN_DIR.x * 38, y + SKY_SUN_DIR.y * 54 + 6, cz + SKY_SUN_DIR.z * 38)
    s.target.position.set(cx, y, cz)
    s.target.updateMatrixWorld()
    if (l.weather === 'storm')
      s.intensity = l.sunlight * 1.12 + Math.pow(Math.max(0, Math.cos(wind.value * 0.59)), 260) * 2.4
  })
  return (
    <>
      <color attach="background" args={[l.horizon]} />
      <fog attach="fog" args={[l.horizon, 10, l.fog]} />
      <hemisphereLight args={[l.horizon, l.groundLight, l.ambient * (l.enclosed ? 0.72 : 0.78)]} />
      {/* Soft bounce fill opposing key light */}
      <directionalLight
        position={[-14, 7, 14]}
        color={l.enclosed ? '#68b4e8' : stage === 7 ? '#a282c8' : '#b8d4ec'}
        intensity={l.enclosed ? 0.58 : stage === 10 ? 0.54 : 0.44}
      />
      {/* Subtle rim light separating character & landmark silhouettes */}
      <directionalLight
        position={[-12, 11, -18]}
        color={l.sun}
        intensity={l.enclosed ? 0.62 : 0.52}
      />
      {/* Motivated key light casting soft directional shadows */}
      <directionalLight
        ref={sun}
        intensity={l.sunlight * (l.enclosed ? 1.05 : 1.18)}
        color={l.sun}
        castShadow={quality > 0}
        shadow-mapSize={[resolution, resolution]}
        shadow-radius={quality > 1 ? 3.5 : 2.2}
        shadow-bias={-0.0003}
        shadow-normalBias={0.04}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-far={95}
      />
      {/* Emissive accent point lights in enclosed chambers & stronghold lab */}
      {stage === 6 && (
        <>
          <pointLight position={[-6, 4, -22]} color="#42ffe8" intensity={18} distance={24} />
          <pointLight position={[7, 4, -52]} color="#c47aff" intensity={16} distance={22} />
          <pointLight position={[0, 6, -84]} color="#42ffe8" intensity={20} distance={26} />
        </>
      )}
      {stage === 9 && (
        <>
          <pointLight position={[-10, 4, -36]} color="#5ce7ff" intensity={20} distance={22} />
          <pointLight position={[10, 4, -46]} color="#5ce7ff" intensity={20} distance={22} />
        </>
      )}
      {stage === 11 && (
        <>
          <pointLight position={[0, 8, -28]} color="#68eaff" intensity={22} distance={30} />
          <pointLight position={[0, 8, -68]} color="#ff9d4a" intensity={18} distance={28} />
          <pointLight position={[0, 10, -101]} color="#78f4ff" intensity={34} distance={38} />
        </>
      )}
      <primitive object={group} />
      <Atmosphere stage={stage} level={l} quality={quality} jammed={jammed} />
    </>
  )
}
export function World({ stage, quality, jammed }: WorldProps) {
  return <Stage stage={stage} quality={quality} jammed={jammed} key={stage + '-' + quality} />
}
