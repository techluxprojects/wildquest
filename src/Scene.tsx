import { Canvas } from '@react-three/fiber'
import * as T from 'three'
import { Player } from './Player'
import { World } from './World'
import { Props } from './Props'
import { Moments } from './Moments'
import { game, useGame } from './story'
import { settings } from './sound'

const exposures = [1.08, 0.98, 1.06, 0.96, 1.06, 1.06, 1.12, 1.04, 1.06, 1.08, 1.02, 1.14]

export default function Scene() {
  useGame()
  const s = game.save,
    q = settings.quality
  return (
    <Canvas
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: T.ACESFilmicToneMapping,
        toneMappingExposure: exposures[s.stage] ?? 1.04,
        outputColorSpace: T.SRGBColorSpace,
      }}
      shadows={q > 0 ? 'soft' : false}
      dpr={[0.85, 1.1, 1.35, 1.75][q]}
      camera={{ fov: 56, near: 0.075, far: 260 }}
    >
      <group key={game.session}>
        <World stage={s.stage} quality={q} jammed={s.stage === 11 && s.step >= 2} />
        <Player />
        <Props />
        <Moments />
      </group>
    </Canvas>
  )
}
