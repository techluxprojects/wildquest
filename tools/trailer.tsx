// Offline R3F director. Renders each frame on a fixed clock, independent of capture speed.
import React, { useLayoutEffect, useRef } from 'react'
import { createRoot, useFrame, advance, extend } from '@react-three/fiber'
import * as THREE from 'three'
import { Group, PerspectiveCamera, PCFSoftShadowMap } from 'three'
import '@fontsource/cinzel/latin-700.css'
import '@fontsource/barlow/latin-600.css'
import { World } from '../src/World'
import { Creature, Hero, type Motion, type Species } from '../src/Actors'
import { height } from '../src/terrain'

extend(THREE)
declare global {
  interface Window {
    capture: (time: number) => Promise<string>
    ready: boolean
  }
}

const cuts = [0, 4, 7.625, 10, 13.75, 16.75, 19, 21.5, 25.5, 28.5, 35]
const worlds = [0, 0, 1, 10, 3, 7, 6, 11, 11, 7]
const cast = [
  [],
  ['maya'],
  ['wolf', 'wolf', 'wolf'],
  ['rourke'],
  ['maya', 'monkey'],
  ['jaguar'],
  ['maya'],
  ['maya'],
  ['maya'],
  ['maya', 'monkey', 'eagle'],
] as const
const titles: [number, number, string][] = [
  [0.57, 2.56, 'Maya, turn back!'],
  [2.7, 4.46, 'The river is climbing.'],
  [4.49, 7.44, 'If you see my red pack, cut it loose.'],
  [10.16, 13.54, 'The doctor thinks I want her gold.'],
  [14, 16.73, 'Imagine owning the rain.'],
  [21.86, 25.2, 'All this way to fix a machine.'],
  [25.53, 28.37, 'What if it was meant to grow?'],
]
let time = 0
const unit = (n: number) => Math.min(1, Math.max(0, n))
const ease = (n: number) => unit(n) ** 2 * (3 - 2 * unit(n))
const { sin, cos, PI } = Math
function Cast({ index, kind, shot }: { index: number; kind: Species | 'maya'; shot: number }) {
  const actor = useRef<Group>(null!)
  const motion = useRef<Motion>({ action: 'idle', speed: 0, time: 0, tool: 0 })
  useFrame(() => {
    const t = time - cuts[shot],
      u = t / (cuts[shot + 1] - cuts[shot])
    const a = actor.current,
      m = motion.current,
      w = worlds[shot]
    const place = (
      x: number,
      z: number,
      yaw: number,
      speed = 0,
      tool = 0,
      action = speed ? 'move' : 'idle',
      rise = 0,
    ) => {
      a.position.set(x, height(w, x, z) + rise, z)
      a.rotation.y = yaw
      Object.assign(m, { action, speed, tool, time: t })
    }
    if (shot === 1) place(3, -1 - t * 2.4, 0, 2.4)
    if (shot === 2) place([0, -2, 2][index], -30 + 4 * t - index * 1.3, PI, 4, 0, u > 0.58 ? 'warn' : 'move')
    if (shot === 3) place(-1, -19, PI - 0.16)
    if (shot === 4) place(index ? 2 : 0, 5 - t * 4 + (index ? 1 : 0), 0, 4, index ? 0 : 2)
    if (shot === 5) place(0, -48 + 4 * t, PI, 4, 0, u > 0.5 ? 'warn' : 'move')
    if (shot === 6) place(1, -38 - t * 1.9, 0, 1.9, 2)
    if (shot === 7 || shot === 8) place(0, -85, 0, 0, 2)
    if (shot === 9) {
      if (index === 0) place(-18, -49, 1.08)
      if (index === 1) place(-18.2, -49.9, 1.1)
      if (index === 2) place(-28, -43 - t * 3.5, -0.3, 4, 0, 'move', 19)
    }
  }, -2)
  return (
    <group ref={actor}>
      {kind === 'maya' ? <Hero motion={motion} /> : <Creature kind={kind} motion={motion} />}
    </group>
  )
}
function Take({ shot, ready }: { shot: number; ready: () => void }) {
  const w = worlds[shot]
  useLayoutEffect(ready, [])
  useFrame(({ camera }) => {
    const t = time - cuts[shot],
      u = t / (cuts[shot + 1] - cuts[shot])
    const frame = (x: number, y: number, z: number, tx: number, ty: number, tz: number, fov = 40) => {
      camera.position.set(x, y, z)
      camera.lookAt(tx, ty, tz)
      ;(camera as PerspectiveCamera).fov = fov
      ;(camera as PerspectiveCamera).updateProjectionMatrix()
    }
    switch (shot) {
      case 0:
        frame(-5 + 6 * u, 10 - 6 * u, 10 - 8 * u, 8, 4, -14, 44)
        break
      case 1: {
        const z = -1 - t * 2.4,
          h = height(0, 3, z)
        frame(1 + 2 * u, h + 1.35 + 0.45 * u, z + 2.3 + u, 4.25, h + 1.3, z - 2, 41)
        break
      }
      case 2: {
        const z = -30 + t * 4,
          h = height(w, 0, z)
        frame(1.4 - u, h + 1.35 - .66 * u, z + 5.7 - 3.5 * u, 0, h + 0.76, z, 33)
        break
      }
      case 3: {
        const h = height(w, -1, -19)
        frame(-3 + 2.34 * u, h + 1.47, -15.7 - u, -0.75, h + 1.49, -19, 24)
        break
      }
      case 4: {
        const z = 5 - t * 4
        frame(7.6 - 4 * u, 4.2 - 2 * u, z + 6.4, 0, 1, z - 3, 50)
        break
      }
      case 5: {
        const z = -48 + t * 4,
          h = height(w, 0, z)
        frame(-2.28 + 2.25 * u, h + 0.63, z + 4.2 - 1.79 * u, 0, h + 0.81, z, 32)
        break
      }
      case 6: {
        const z = -38 - t * 1.9,
          h = height(w, 1, z)
        frame(3.1 + 1.7 * u, h + 1.36, z + 2.9 + u, 0, h + 1.67, z - 1, 44)
        break
      }
      case 7:
        frame(-6 + 5 * u, 3.1 + 0.1 * u, -74.5 - u * 6.7, 0, 4.9, -99, 54 - 7 * u)
        break
      case 8: {
        const h = height(w, 0, -85)
        frame(1.87 - 1.7 * u, h + 1.5, -87.27, 0, h + 1.57, -85, 23)
        break
      }
      case 9: {
        const h = height(w, -18, -49)
        frame(-15.2 + 5 * u, h + 2.3 + 4.2 * u, -47 + 2 * u, -20.2, h + 1.48, -50, 44)
        break
      }
    }
  }, -3)
  return (
    <>
      <World stage={w} quality={2} />
      {cast[shot].map((kind, i) => (
        <Cast key={i} index={i} shot={shot} kind={kind} />
      ))}
      {shot === 2 && <pointLight color="#ffc68f" position={[0, height(1, 0, -21) + 2.5, -18]} intensity={24} />}
      {shot === 3 && <pointLight color="#ffbc73" position={[-3, 5.4, -16]} intensity={14} />}
      {shot === 6 && <pointLight color="#ffb062" position={[3, 3, -41]} intensity={21} />}
      {(shot === 7 || shot === 8) && (
        <>
          <pointLight color="#ff9a45" position={[1.2, 3, -86]} intensity={7.2} />
          <pointLight color="#52efff" position={[0, 9, -95]} intensity={600} />
        </>
      )}
    </>
  )
}
const canvas = document.createElement('canvas'),
  output = document.createElement('canvas')
const width = 1280,
  h = 720
output.width = width
output.height = h
canvas.width = width
canvas.height = h
document.body.appendChild(output)
const ctx = output.getContext('2d', { alpha: false })!
const root = createRoot(canvas)
root.configure({
  size: { width, height: h, top: 0, left: 0 },
  frameloop: 'never',
  shadows: { type: PCFSoftShadowMap, enabled: true },
  dpr: 1,
  camera: { near: 0.06, far: 210 },
  gl: { antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' },
})
const vignette = ctx.createRadialGradient(640, 355, 140, 640, 355, 760)
vignette.addColorStop(0, '#03050600')
vignette.addColorStop(1, '#01070c8a')
function text(str: string, y: number, font: string, spacing: number, color: string) {
  ctx.font = font
  ctx.letterSpacing = spacing + 'px'
  ctx.textAlign = 'center'
  ctx.fillStyle = color
  ctx.shadowColor = 'black'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 2
  ctx.fillText(str, 640 + spacing / 2, y)
  ctx.shadowBlur = ctx.shadowOffsetY = 0
}
let current = -1
window.capture = async function (t: number) {
  time = t
  const shot = cuts.findLastIndex((n) => n <= t)
  if (current !== shot) {
    current = shot
    await new Promise<void>((ready) => root.render(<Take key={shot} shot={shot} ready={ready} />))
  }
  advance(t)
  ctx.drawImage(canvas, 0, 0)
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, h)
  ctx.fillStyle = '#020609'
  ctx.fillRect(0, 0, width, 54)
  ctx.fillRect(0, h - 54, width, 54)
  for (const [start, end, line] of titles)
    if (start <= t && t < end) {
      text(line, 625, '600 30px Barlow', 0.2, '#fff9ef')
    }
  if (t > 29.2) {
    const show = ease((t - 29.2) / 1.5)
    ctx.fillStyle = 'rgba(1,16,19,' + show * 0.68 + ')'
    ctx.fillRect(0, 54, width, h - 108)
    ctx.globalAlpha = show
    text('JUNGLE QUEST', 365, '700 94px Cinzel', 2 + (t - 29) * 1.1, '#fff2c2')
    text('THE HEART OF THE WILDERNESS', 435, '600 31px Barlow', 8.5, '#ecc271')
    ctx.globalAlpha = 1
  }
  ctx.fillStyle = 'rgba(0,0,0,' + Math.max(1 - ease(t / 0.62), ease(t - 34)) + ')'
  ctx.fillRect(0, 0, width, h)
  return output.toDataURL('image/jpeg', 0.954).split(',')[1]
}
Promise.all([document.fonts.load('700 94px Cinzel'), document.fonts.load('600 30px Barlow')]).then(
  () => (window.ready = true),
)
