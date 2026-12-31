import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { height, obstacles } from './terrain'
import { game as g, arrived, skip, objective, restMotion, useGame, type Enemy } from './story'
import { input, tick } from './simulation'
import { Hero, Creature } from './Actors'
import { Raft } from './Props'
import { mural, muralIndexForStage } from './campaign'
import { getContactShadowTexture } from './materials'
import { settings } from './sound'

function ContactBlob({ size = 0.72, opacity = 0.68 }: { size?: number; opacity?: number }) {
  const map = useMemo(() => getContactShadowTexture(), [])
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.035} renderOrder={1}>
      <planeGeometry args={[size * 2, size * 2]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  )
}

function EnemyActor({ enemy: e }: { enemy: Enemy }) {
  const actor = useRef<T.Group>(null!),
    warn = useRef<T.Group>(null!),
    motion = useRef(restMotion())
  useFrame((_, dt) => {
    const {
      at: [x, z],
      kind,
      state,
    } = e
    actor.current.visible = state !== 'gone'
    if (state === 'gone') return
    const y = height(g.save.stage, x, z) + (kind === 'eagle' ? 1.4 + Math.cos(g.time * 4) * 0.8 : 0)
    actor.current.position.set(x, y, z)
    actor.current.rotation.y = e.angle
    const m = motion.current
    if (m.action !== state) m.time = 0
    m.action = state
    m.speed = state === 'patrol' ? 1.2 : state === 'hunt' || state === 'retreat' ? 3.4 : 0
    m.time += dt
    warn.current.visible = state === 'warn'
    warn.current.rotation.y = -e.angle + g.yaw
    warn.current.scale.setScalar(1 + Math.sin(g.time * 23) * 0.1)
  })
  return (
    <group ref={actor}>
      {e.kind !== 'eagle' && <ContactBlob size={e.kind === 'croc' || e.kind === 'jaguar' ? 1.05 : 0.68} />}
      <Creature kind={e.kind} motion={motion} />
      <group ref={warn} position-y={e.kind === 'guard' || e.kind === 'rourke' ? 2.5 : 1.75}>
        <mesh>
          <octahedronGeometry args={[0.2]} />
          <meshBasicMaterial color="#f63224" toneMapped={false} />
        </mesh>
        <mesh>
          <ringGeometry args={[0.27, 0.3, 24]} />
          <meshBasicMaterial color="#ffb160" side={T.DoubleSide} />
        </mesh>
      </group>
      {e.kind === 'guard' && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.13}>
          <circleGeometry args={[7, 20, 1, 1.14]} />
          <meshBasicMaterial color="#ffc277" opacity={0.22} transparent depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}
function Companion({ shadow = false }: { shadow?: boolean }) {
  const ref = useRef<T.Group>(null!),
    motion = useRef(restMotion())
  const lead = useRef(true)
  useFrame((_, dt) => {
    const s = g.save,
      group = ref.current
    const [x, z] = s.pos
    const [mx, mz] = mural(s.stage)
    const mIdx = muralIndexForStage(s.stage)
    const clue = !shadow && mIdx >= 0 && !s.murals.includes(mIdx) && Math.abs(z - mz) < 9
    const fx = shadow ? x - 3 : clue ? x + Math.sign(mx - x) * Math.min(4, Math.abs(mx - x)) : x + 1.5
    const fz = shadow ? z - 4 : clue ? mz : z - 1.25
    if (lead.current) {
      group.position.set(fx, 0, fz)
      lead.current = false
    }
    const dx = fx - group.position.x,
      dz = fz - group.position.z
    const speed = Math.min(8, Math.hypot(dx, dz) * 4)
    group.position.x += dx * Math.min(1, dt * 4)
    group.position.z += dz * Math.min(1, dt * 4)
    group.position.y = height(s.stage, group.position.x, group.position.z)
    if (objective()?.mode === 'raft') group.position.set(x + 0.44, height(s.stage, x, z) + 0.32, z - 0.64)
    if (speed > 0.2) group.rotation.y = Math.atan2(-dx, -dz)
    else group.rotation.y = Math.PI
    motion.current.speed = speed
    motion.current.action = speed > 0.2 ? 'move' : clue ? 'warn' : 'idle'
    motion.current.time += dt
  })
  return (
    <group ref={ref}>
      <ContactBlob size={shadow ? 0.95 : 0.52} opacity={0.6} />
      <Creature kind={shadow ? 'jaguar' : 'monkey'} motion={motion} />
    </group>
  )
}
const view = new T.Vector3(),
  look = new T.Vector3()
function cameraPath(camera: T.Camera, y: number) {
  const s = g.save,
    [x, z] = s.pos
  if (g.mode === 'complete' || g.mode === 'decision') {
    const t = Math.min(g.sceneTime / 7, 1),
      a = 0.35 + Math.sin(t * 1.3) * 0.85
    const cx = x + Math.sin(a) * 5,
      cz = z + Math.cos(a) * 5
    camera.position.set(cx, Math.max(height(s.stage, cx, cz) + 0.87, y + 2.5 + t), cz)
    camera.lookAt(x + 1.65 * Math.cos(a), y + 1.3, z - 1.65 * Math.sin(a))
    return
  }
  if (g.mode === 'intro' || g.mode === 'loading' || g.mode === 'finale' || g.mode === 'credits') {
    const end = g.mode === 'finale' || g.mode === 'credits'
    const t = Math.min(g.sceneTime / (end ? 9 : 7.6), 1)
    const radius = end ? 5 + t * 9 : 4.9 + 9.5 * (1 - t) ** 2
    const a = end ? -0.65 + t * 2.6 : 2.7 * (1 - t) ** 2
    const cx = x + Math.sin(a) * radius,
      cz = z + Math.cos(a) * radius
    camera.position.set(
      cx,
      Math.max(height(s.stage, cx, cz) + 0.62, y + (end ? 2.4 + t * 6 : 2.9 + 4.8 * (1 - t) ** 2)),
      cz,
    )
    camera.lookAt(x, y + 1.35, z - (end ? 1.5 : 0))
    return
  }
  const ax = Math.sin(g.yaw),
    az = Math.cos(g.yaw),
    cos = Math.cos(g.pitch)
  const target = g.aim ? 2.72 : g.zoom
  look.set(x + (g.aim ? 0.52 * az : 0), y + (g.crouch ? 1 : 1.34), z - (g.aim ? 0.52 * ax : 0))
  let distance = target
  for (const o of obstacles(s.stage)) {
    const dx = o.x - x,
      dz = o.z - z,
      t = dx * ax + dz * az
    if (t > 0 && t < distance * cos + 0.5 && Math.abs(dx * az - dz * ax) < o.r + 0.27)
      distance = Math.min(distance, Math.max(0.92, (t - o.r - 0.4) / cos))
  }
  view.set(look.x + ax * distance * cos, look.y + Math.sin(g.pitch) * distance, look.z + az * distance * cos)
  view.y = Math.max(view.y, height(s.stage, view.x, view.z) + 0.4)
  if (settings.cameraShake && (g.damage > 0 || g.hazards.some(h=>h.phase==='fall'))) {
    const amp = g.damage > 0 ? 0.14 : 0.03
    view.x += Math.sin(g.time * 41) * amp
    view.y += Math.cos(g.time * 53) * amp
  }
  camera.position.copy(view)
  camera.lookAt(look)
}
function Dawn() {
  const end = g.save.ending,
    ref = useRef<T.Group>(null!)
  useFrame(() => {
    ref.current.scale.setScalar(0.02 + Math.min(1, g.sceneTime / 6))
  })
  return (
    <group ref={ref} position={[g.save.pos[0], height(11, ...g.save.pos), g.save.pos[1] - 4]}>
      <pointLight
        intensity={80}
        color={end === 'cost' ? '#ff9d5c' : '#ffd784'}
        position={[0, 4, 0]}
        distance={20}
      />
      {end === 'release' ? (
        <>
          <mesh position-y={4}>
            <cylinderGeometry args={[0.44, 1.05, 9, 9]} />
            <meshStandardMaterial color="#764025" />
          </mesh>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <mesh key={i} position={[Math.sin(i) * 3, 8 + Math.sin(i * 5), Math.cos(i) * 3]}>
              <icosahedronGeometry args={[3, 1]} />
              <meshStandardMaterial color={i % 2 ? '#40834c' : '#669d3c'} flatShading />
            </mesh>
          ))}
        </>
      ) : end === 'seal' ? (
        <mesh rotation-x={-Math.PI / 2} position-y={0.4}>
          <circleGeometry args={[19, 40]} />
          <meshStandardMaterial color="#4fb6bf" transparent opacity={0.8} />
        </mesh>
      ) : (
        [0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position-y={2.5}>
            <torusGeometry args={[1 + i * 0.62, 0.08, 6, 50]} />
            <meshBasicMaterial color="#ffe49d" />
          </mesh>
        ))
      )}
    </group>
  )
}
export function Player() {
  useGame()
  const gl = useThree((v) => v.gl)
  const actor = useRef<T.Group>(null!),
    motion = useRef(g.motion),
    raft = useRef<T.Group>(null!),
    shot = useRef<T.Mesh>(null!)
  const lamp = useRef<T.PointLight>(null!),
    heroShadow = useRef<T.Mesh>(null!),
    frames = useRef(0),
    since = useRef(0)
  const shadowTex = useMemo(() => getContactShadowTexture(), [])
  const leena = useRef(restMotion())
  useEffect(() => input(gl.domElement), [gl])
  useFrame(({ camera }, delta) => {
    if (g.mode === 'loading') arrived()
    const dt = Math.min(0.067, delta)
    if (g.mode === 'complete' || g.mode === 'decision') g.sceneTime += dt
    if (g.mode === 'intro' || g.mode === 'finale') {
      g.sceneTime += Math.min(delta, 0.15)
      if (g.sceneTime > (g.mode === 'intro' ? 7.6 : 17.7)) skip()
    }
    tick(dt)
    const s = g.save,
      [x, z] = s.pos
    const riding = objective()?.mode === 'raft'
    const y = height(s.stage, x, z) + g.jump + (riding ? 0.32 : 0)
    actor.current.position.set(x, y, z)
    actor.current.rotation.y = g.angle
    if (heroShadow.current) {
      const groundY = height(s.stage, x, z) + (riding ? 0.34 : 0.04)
      heroShadow.current.position.set(x, groundY, z)
      const lift = Math.min(1, g.jump / 3.2)
      heroShadow.current.scale.setScalar(1 - lift * 0.42)
      ;(heroShadow.current.material as T.MeshBasicMaterial).opacity = 0.72 * (1 - lift * 0.58)
    }
    raft.current.visible = riding
    if (riding) {
      raft.current.position.set(x, y - 0.32, z)
      raft.current.rotation.set(0.045 * Math.sin(g.time * 3), g.angle, 0.06 * Math.cos(g.time * 2))
    }
    if (g.mode === 'intro' || g.mode === 'finale' || g.mode === 'complete' || g.mode === 'decision') {
      g.motion.time += dt
      g.motion.action = g.sceneTime < 0.8 && g.mode === 'complete' ? 'use' : 'idle'
      g.motion.speed = 0
      leena.current.time += dt
    }
    if (g.mode === 'dead') g.motion.action = 'dead'
    lamp.current.intensity = s.tool === 2 ? 9 + Math.cos(g.time * 13) : 0
    shot.current.visible = !!g.shot
    if (g.shot) {
      const { from, to, t } = g.shot
      shot.current.position.set(
        T.MathUtils.lerp(from[0], to[0], t),
        T.MathUtils.lerp(height(s.stage, ...from), height(s.stage, ...to), t) +
          1.3 +
          1.2 * Math.sin(t * Math.PI),
        T.MathUtils.lerp(from[1], to[1], t),
      )
    }
    cameraPath(camera, y)
    frames.current++
    since.current += delta
    if (since.current >= 1) {
      g.fps = Math.round(frames.current / since.current)
      frames.current = since.current = 0
    }
  }, -2)
  const s = g.save
  return (
    <>
      <group ref={actor}>
        <Hero motion={motion} />
        <pointLight ref={lamp} position={[0.51, 1.58, -0.6]} distance={8} color="#ff982c" />
      </group>
      <mesh ref={heroShadow} rotation-x={-Math.PI / 2} renderOrder={1}>
        <planeGeometry args={[1.45, 1.45]} />
        <meshBasicMaterial map={shadowTex} transparent opacity={0.72} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      <mesh ref={shot}>
        <icosahedronGeometry args={[0.1]} />
        <meshStandardMaterial color="#a7a095" />
      </mesh>
      <group ref={raft}>
        <Raft />
      </group>
      {g.enemies.map((enemy, i) => (
        <EnemyActor key={i} enemy={enemy} />
      ))}
      {s.rescues.includes('pico') && <Companion />}
      {s.stage === 11 && s.step >= 3 && s.step <= 5 && s.rescues.includes('cub') && <Companion shadow />}
      {g.mode === 'finale' && (
        <>
          <Dawn />
          <group position={[s.pos[0] - 1.5, height(11, ...s.pos), s.pos[1]]}>
            <Creature kind="leena" motion={leena} />
          </group>
        </>
      )}
    </>
  )
}
