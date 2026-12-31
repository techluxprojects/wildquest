import { useMemo, useEffect, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Rig, type Motion, type Species } from './sculpt'
import { explorer } from './explorer'
import { animal } from './fauna'

export type { Motion, Species } from './sculpt'
type Control = { motion: MutableRefObject<Motion> }

export function Hero({ motion }: Control) {
  return <Actor kind="maya" motion={motion} />
}
export function Creature({ kind, motion }: Control & { kind: Species }) {
  return <Actor kind={kind} motion={motion} />
}
function Actor({ kind, motion }: Control & { kind: Species | 'maya' }) {
  const actor = useMemo(() => {
    const rig = new Rig()
    const animate =
      kind === 'maya' || kind === 'leena' || kind === 'rourke' || kind === 'guard'
        ? explorer(rig.root, kind)
        : animal(rig.root, kind)
    const mesh = rig.bind()
    animate(motion.current, 0)
    return { mesh, animate }
  }, [kind, motion])
  useFrame((_, dt) => actor.animate(motion.current, Math.min(dt, 0.1)))
  useEffect(
    () => () => {
      actor.mesh.skeleton.dispose()
      actor.mesh.geometry.dispose()
      actor.mesh.material.dispose()
    },
    [actor],
  )
  return <primitive object={actor.mesh} />
}
