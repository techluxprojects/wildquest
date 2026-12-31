import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as T from 'three'
import { Creature } from './Actors'
import { game as g, chapter, objective, restMotion, useGame, waypoint } from './story'
import { Enclosure } from './Enclosure'
import { isCage } from './cages'
import { repairFor, restorationPoint, mural, muralIndexForStage, shoals, shrine, type Point } from './campaign'
import { height } from './terrain'
import { getContactShadowTexture } from './materials'

type Vec = [number, number, number]
const gold = '#e6ad4c',
  wood = '#814929',
  metal = '#434d50',
  rope = '#d4ac68',
  stone = '#657267',
  red = '#b43326'
function materialProps(c: string) {
  if (c === gold || c === '#a18e4c') return { roughness: 0.34, metalness: 0.72 }
  if (c === metal || c === '#cbdcd8') return { roughness: 0.36, metalness: 0.78 }
  if (c === '#c6e2e1') return { roughness: 0.08, metalness: 0.94 }
  if (c === stone || c === '#475551' || c === '#4e6159') return { roughness: 0.92, metalness: 0.03 }
  if (c === rope) return { roughness: 0.95, metalness: 0 }
  return { roughness: 0.78, metalness: 0.04 }
}
function Block({ p, d, c = wood, r = [0, 0, 0] }: { p: Vec; d: Vec; c?: string; r?: Vec }) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={d} />
      <meshStandardMaterial color={c} {...materialProps(c)} />
    </mesh>
  )
}
function Rod({
  p,
  h,
  w,
  c = wood,
  r = [0, 0, 0],
  top = w,
}: {
  p: Vec
  h: number
  w: number
  c?: string
  r?: Vec
  top?: number
}) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <cylinderGeometry args={[top, w, h, 10]} />
      <meshStandardMaterial color={c} {...materialProps(c)} />
    </mesh>
  )
}
function Ring({
  p,
  size,
  w = 0.04,
  c = gold,
  r = [0, 0, 0],
}: {
  p: Vec
  size: number
  w?: number
  c?: string
  r?: Vec
}) {
  return (
    <mesh position={p} rotation={r} castShadow>
      <torusGeometry args={[size, w, 6, 28]} />
      <meshStandardMaterial color={c} {...materialProps(c)} emissive={c} emissiveIntensity={0.22} />
    </mesh>
  )
}
function ContactShadow({ size = 1.6 }: { size?: number }) {
  const map = useMemo(() => getContactShadowTexture(), [])
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.035} renderOrder={1}>
      <planeGeometry args={[size * 2, size * 2]} />
      <meshBasicMaterial map={map} transparent opacity={0.72} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  )
}
function Crystal({ p, c, size = 0.36 }: { p: Vec; c: string; size?: number }) {
  return (
    <mesh position={p} scale={[size * 0.79, size * 1.5, size * 0.79]}>
      <octahedronGeometry />
      <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.4} />
    </mesh>
  )
}
function Plinth({ tall = 1 }: { tall?: number }) {
  return (
    <>
      <Rod p={[0, 0.06, 0]} w={0.79} h={0.22} c={stone} />
      <Rod p={[0, 0.14 + tall * 0.4, 0]} h={tall * 0.75} top={0.37} w={0.56} c="#475551" />
      <Rod p={[0, tall * 0.77, 0]} h={0.1} w={0.43} c={gold} />
      <Rod p={[0, tall * 0.9, 0]} h={0.23} w={0.47} top={0.64} c={stone} />
    </>
  )
}
export function Raft() {
  return (
    <group>
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <Rod
          key={i}
          p={[i * 0.29, 0.06, 0]}
          h={3.1 + Math.cos(i * 2) * 0.14}
          w={0.154}
          c={i % 2 ? wood : '#ad7845'}
          r={[1.57, 0, 0]}
        />
      ))}
      {[-1, 1].map((i) => (
        <Rod key={i} p={[0, 0.25, i]} h={2.3} w={0.078} c={rope} r={[0, 0, 1.57]} />
      ))}
    </group>
  )
}
function Carving({ kind }: { kind: string }) {
  const actor = useRef(restMotion())
  const glow = useRef<T.Group>(null!)
  useFrame(({ clock }) => {
    if (glow.current) {
      glow.current.rotation.y = clock.elapsedTime * 1.4
      glow.current.position.y = Math.sin(clock.elapsedTime * 3) * 0.085
    }
    actor.current.time = clock.elapsedTime
  })
  switch (kind) {
    case 'shrine':
      return (
        <>
          <Plinth tall={1.25} />
          <Ring size={0.78} p={[0, 2, 0]} w={0.09} c="#a18e4c" />
          <Ring size={0.69} p={[0, 2, 0]} w={0.018} c="#78ffda" />
          <group ref={glow}>
            <Crystal p={[0, 2, 0]} c="#45eeda" />
          </group>
          <pointLight position={[0, 2, 0.45]} color="#5fffea" intensity={6} distance={4} />
          {[-1, 1].map((i) => (
            <Rod key={i} p={[i * 0.85, 0.65, 0]} h={1.6} w={0.22} top={0.12} c={stone} />
          ))}
        </>
      )
    case 'tablet':
    case 'mural':
      return (
        <>
          <Block p={[0, 1, 0]} d={[2, 2.3, 0.52]} c="#4e6159" />
          <Block p={[0, 2.12, 0]} d={[2.3, 0.28, 0.8]} c={stone} />
          <Ring p={[0, 1.16, 0.3]} size={0.67} w={0.05} c={gold} />
          {[0, 1, 2, 3].map((i) => (
            <Block
              key={i}
              p={[0, 1.16, 0.3]}
              d={[0.035, 1.8, 0.045]}
              c={rope}
              r={[0, 0, (i * Math.PI) / 4]}
            />
          ))}
          <Crystal p={[0, 1.16, 0.32]} size={0.23} c="#70f1de" />
        </>
      )
    case 'barrier':
      return (
        <group>
          {[-2.2, 0, 2.2].map((x) => (
            <Rod key={x} p={[x, 1.45, 0]} w={0.18} h={3.1} c={wood} />
          ))}
          {[0.9, 1.8, 2.6].map((y) => (
            <Block key={y} p={[0, y, 0]} d={[5.2, 0.26, 0.22]} c={stone} />
          ))}
          <Block p={[0, 2.95, 0.35]} d={[5.4, 0.22, 1.6]} c={wood} r={[0.35, 0, 0]} />
          <Ring p={[0, 1.4, 0.26]} size={0.34} c={gold} />
        </group>
      )
    case 'rope':
    case 'net':
    case 'crate':
    case 'thorns':
      return (
        <group>
          {[-1, 1].map((i) => (
            <Rod key={i} p={[1.17 * i, 1.28, 0]} w={0.12} h={2.9} r={[0, 0, i * 0.06]} />
          ))}
          <Rod p={[0, 2.53, 0]} h={3.12} w={0.14} r={[0, 0, 1.57]} />
          {kind === 'rope' && (
            <>
              <Block p={[0, 1.23, 0]} d={[0.84, 0.96, 0.47]} c={red} />
              <Block p={[0, 1.05, 0.29]} d={[0.65, 0.46, 0.17]} c="#942519" />
              <Block p={[0, 1.21, 0.39]} d={[0.14, 0.13, 0.02]} c={gold} />
            </>
          )}
          {kind === 'crate' && <Block p={[0, 1.15, 0]} d={[1.56, 1.56, 1.37]} />}
          {kind === 'net' && (
            <group rotation-y={Math.PI}>
              <Creature kind="monkey" motion={actor} />
            </group>
          )}
          {Array.from({ length: kind === 'rope' ? 2 : 10 }, (_, i) => (
            <Rod
              key={i}
              p={[
                (i - (kind === 'rope' ? 0.5 : 4.5)) * (kind === 'rope' ? 0.51 : 0.21),
                1.28,
                kind === 'rope' ? 0.34 : 0.59,
              ]}
              w={kind === 'thorns' ? 0.092 : 0.033}
              c={kind === 'thorns' ? '#4c4f22' : rope}
              h={kind === 'rope' ? 2 : 2.6}
              r={[0, 0, kind === 'rope' ? 0 : i % 2 ? 0.29 : -0.29]}
            />
          ))}
        </group>
      )
    case 'gear':
    case 'mirror':
      return (
        <>
          <Plinth />
          <group position-y={1.59}>
            <Ring p={[0, 0, 0]} size={0.6} w={0.125} />
            <Rod
              p={[0, 0, 0]}
              w={kind === 'gear' ? 0.17 : 0.54}
              h={0.24}
              r={[1.57, 0, 0]}
              c={kind === 'gear' ? metal : '#c6e2e1'}
            />
            {kind === 'gear' &&
              [0, 1, 2, 3].map((i) => (
                <Block key={i} d={[0.14, 1.57, 0.15]} p={[0, 0, 0]} r={[0, 0, i * 0.785]} c={gold} />
              ))}
          </group>
        </>
      )
    case 'wood':
      return (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <Rod
              key={i}
              p={[(i % 3) * 0.36 - 0.4, i < 3 ? 0.19 : 0.45, 0]}
              h={2}
              w={0.17}
              c={i % 2 ? wood : rope}
              r={[1.57, 0, i * 0.14]}
            />
          ))}
        </>
      )
    case 'leena':
      return (
        <group rotation-y={Math.PI}>
          <Creature kind="leena" motion={actor} />
        </group>
      )
    case 'cliff':
    case 'hook':
      return null
    case 'raft':
      return <Raft />
    case 'dock':
    case 'tracks':
      return null
    case 'well':
      return (
        <>
          <Rod p={[0, 0.36, 0]} w={1.15} h={0.8} c={stone} />
          <Rod p={[0, 0.78, 0]} w={0.98} h={0.08} c="#18343d" />
          {[-1, 1].map((i) => (
            <Rod key={i} p={[i, 1, 0]} w={0.11} h={2.56} />
          ))}
          <Rod p={[0, 1.85, 0]} w={0.16} h={2.6} r={[0, 0, 1.57]} />
          <Rod p={[0, 1.26, 0]} w={0.04} h={1} c={rope} />
        </>
      )
    case 'fruit':
      return (
        <>
          <Rod p={[-1, 1.58, 0]} w={0.16} h={3.7} />
          <Rod p={[0, 3, 0]} w={0.12} h={2.8} r={[0, 0, 1.64]} />
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0.26 * i, 2.56 + Math.cos(i) * 0.16, 0]}>
              <icosahedronGeometry args={[0.24, 1]} />
              <meshStandardMaterial color={i ? red : gold} />
            </mesh>
          ))}
        </>
      )
    case 'root':
    case 'flame':
    case 'sky':
    case 'fire':
      return (
        <>
          <Plinth />
          <group ref={glow}>
            <Crystal
              p={[0, 1.63, 0]}
              c={kind === 'root' ? '#7df273' : kind === 'sky' ? '#62d8ff' : '#ff8027'}
            />
          </group>
          {kind === 'fire' && (
            <pointLight position={[0, 1.75, 0]} color="#ff741c" distance={5} intensity={9} />
          )}
        </>
      )
    default:
      return (
        <>
          <Plinth tall={0.64} />
          {kind === 'knife' || kind === 'spear' ? (
            <group position-y={0.81} rotation-z={-0.48}>
              <Rod p={[0, 0.04, 0]} h={kind === 'knife' ? 0.5 : 1.86} w={0.067} c={wood} />
              <Rod p={[0, kind === 'knife' ? 0.5 : 1.18, 0]} h={0.58} w={0.138} top={0} c="#cbdcd8" />
              <Rod p={[0, kind === 'knife' ? 0.23 : 0.91, 0]} h={0.46} w={0.048} c={gold} r={[0, 0, 1.57]} />
            </group>
          ) : kind === 'coil' || kind === 'sling' ? (
            <>
              {[0, 1, 2].map((i) => (
                <Ring key={i} size={0.37} w={0.06} p={[0, 1, 0.11 * i]} c={rope} />
              ))}
            </>
          ) : kind === 'note' ? (
            <Block p={[0, 0.75, 0]} d={[0.76, 0.04, 0.69]} c="#f5e4bb" r={[0.32, 0, 0]} />
          ) : (
            <>
              <Block p={[0, 0.86, 0]} d={[0.71, 0.51, 0.36]} c={metal} />
              <Block p={[0, 0.99, 0.2]} d={[0.56, 0.08, 0.04]} c={gold} />
              <Rod p={[-0.27, 1.34, 0]} h={0.69} w={0.019} c={metal} />
              {[0, 1, 2, 3].map((i) => (
                <Block key={i} p={[-0.21 + 0.14 * i, 0.79, 0.2]} d={[0.059, 0.12, 0.04]} c="#9eacac" />
              ))}
            </>
          )}
        </>
      )
  }
}
function At({ point, kind, active = false }: { point: Point; kind: string; active?: boolean }) {
  const [x, z] = point
  const icon = useRef<T.Group>(null!)
  useFrame(({ clock }) => {
    if(icon.current)icon.current.visible=!g.travel
    if (icon.current)
      icon.current.position.y = (kind === 'fruit' ? 3.8 : 3.28) + Math.sin(clock.elapsedTime * 2.8) * 0.12
  })
  const grounded = kind !== 'dock' && kind !== 'tracks' && kind !== 'raft'
  return (
    <group position={[x, height(g.save.stage, x, z), z]}>
      {grounded && <ContactShadow size={kind === 'tablet' || kind === 'mural' || kind === 'well' ? 1.85 : 1.25} />}
      {!isCage(kind)&&<Carving kind={kind} />}
      {active && (
        <group ref={icon}>
          <pointLight color="#ffd670" intensity={5.5} distance={7} />
          <mesh rotation-z={Math.PI / 4}>
            <torusGeometry args={[0.25, 0.035, 5, 4]} />
            <meshBasicMaterial color="#ffd36c" toneMapped={false} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.11]} />
            <meshBasicMaterial color="#ffdd78" toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  )
}
export function Props() {
  useGame()
  const s = g.save,
    st = objective(),
    mIdx = muralIndexForStage(s.stage)
  const next = chapter().steps[s.step + 1]
  const fire = useRef<T.Group>(null!)
  const repair=repairFor(s.stage)
  useFrame(() => {
    if (fire.current) fire.current.scale.y = g.fire > 0.62 ? 1 : g.fire > 0.43 ? 0.19 : 0.035
  })
  return (
    <>
      <At point={shrine} kind="shrine" />
      {mIdx >= 0 && !s.murals.includes(mIdx) && <At point={mural(s.stage)} kind="mural" />}
      {st ? (
        <At key={s.step} point={waypoint()} kind={st.prop} active />
      ) : g.mode === 'play' ? (
        <At point={waypoint(s.step - 1)} kind="shrine" active />
      ) : null}
      {next && next.prop !== st?.prop && <At point={waypoint(s.step + 1)} kind={next.prop} />}
      {s.stage === 4 &&
        shoals.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.19, z]} scale={[1.3, 1, 1.3]} castShadow>
            <dodecahedronGeometry args={[1.18]} />
            <meshStandardMaterial color={stone} flatShading />
          </mesh>
        ))}
      {s.stage === 10 && (
        <group ref={fire} position={[0, height(10, 0, -55), -55]}>
          {Array.from({ length: 28 }, (_, i) => (
            <mesh key={i} position={[(i - 14) * 0.8, 0.76, Math.sin(i * 7) * 2]}>
              <coneGeometry args={[0.46, 1.8 + Math.cos(i), 5]} />
              <meshBasicMaterial color={i % 2 ? '#ff7b18' : '#ffbc38'} />
            </mesh>
          ))}
        </group>
      )}
      {repair&&<At point={restorationPoint(s.stage)} kind={s.evidence.includes(repair)?'root':'gear'}/>}
      {chapter().steps.map((item,i)=>isCage(item.prop)?<Enclosure key={i} index={i}/>:null)}
    </>
  )
}
