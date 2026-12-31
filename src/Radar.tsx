import { useEffect, useRef } from 'react'
import { game as g, objective, waypoint, dist } from './story'
import { repairFor, restorationPoint, shrine, mural, muralIndexForStage, shoals, type Point } from './campaign'
import { rng, trail, obstacles, height } from './terrain'

const size = 8,
  w = 48 * size,
  h = 114 * size
function background(stage: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!,
    seed = rng(487)
  const bases = [
    '#998351',
    '#395a3b',
    '#30423f',
    '#365949',
    '#3e6445',
    '#7c7569',
    '#354256',
    '#60583c',
    '#7b8da1',
    '#353b42',
    '#625740',
    '#36505f',
  ]
  ctx.fillStyle = bases[stage] ?? bases[0]
  ctx.fillRect(0, 0, w, h)
  ctx.scale(size, size)
  ctx.translate(24, 101)
  for (let z = -101; z < 13; z++)
    for (let x = -24; x < 24; x++) {
      const y = height(stage, x, z)
      ctx.fillStyle = 'rgba(243,230,147,' + (0.04 + 0.055 * Math.sin(y * 2) + seed() * 0.06) + ')'
      if (
        (stage === 0 && y < 0.28) ||
        (stage === 3 && y < 0.05) ||
        (stage === 4 && z <= -11 && z >= -50 && Math.abs(x) < 14) ||
        (stage === 11 && Math.abs(x) > 17)
      )
        ctx.fillStyle = seed() > 0.35 ? '#34686c' : '#3b6b6a'
      ctx.fillRect(x, z, 1, 1)
    }
  ctx.lineWidth = 1.55
  ctx.strokeStyle = 'rgba(237,211,152,.55)'
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let z = 8; z >= -92; z--) ctx.lineTo(trail(stage, z), z)
  ctx.stroke()
  for (const o of obstacles(stage)) {
    ctx.fillStyle = o.kind === 'rock' ? '#b2ae8b77' : '#0e302a90'
    ctx.beginPath()
    ctx.arc(o.x, o.z, o.r * 1.8, 0, Math.PI * 2)
    ctx.fill()
  }
  if (stage === 4)
    for (const [x, z] of shoals) {
      ctx.fillStyle = '#7c795a'
      ctx.beginPath()
      ctx.arc(x, z, 1.45, 0, Math.PI * 2)
      ctx.fill()
    }
  return c
}
export function Radar({ large = false }: { large?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null!)
  const stage = g.save.stage
  useEffect(() => {
    const map = background(stage),
      ctx = canvas.current.getContext('2d')!
    const scale = large ? 4 : 3.6
    const paint = () => {
      const s = g.save,
        [x, z] = s.pos,
        angle = large ? 0 : g.yaw
      ctx.setTransform(2, 0, 0, 2, 0, 0)
      ctx.clearRect(0, 0, 220, 480)
      ctx.save()
      ctx.translate(110, large ? 240 : 110)
      if (!large) {
        ctx.beginPath()
        ctx.arc(0, 0, 94, 0, Math.PI * 2)
        ctx.clip()
      }
      ctx.fillStyle = '#193c36'
      ctx.fillRect(-110, -240, 220, 480)
      ctx.rotate(angle)
      ctx.scale(scale, scale)
      ctx.translate(large ? 0 : -x, large ? 44 : -z)
      ctx.drawImage(map, -24, -101, 48, 114)
      if (large) {
        ctx.fillStyle = '#081a1dcc'
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 19; j++) {
            if (
              !s.seen.some((cell) => Math.abs((cell % 8) - i) <= 1 && Math.abs(Math.floor(cell / 8) - j) <= 1)
            )
              ctx.fillRect(i * 6 - 24, j * 6 - 100, 6, 6)
          }
      }
      const pin = (at: Point, color: string, shape = 'diamond') => {
        const d = dist(at)
        if (!large && d > 23 && color !== '#ffda79') return
        const f = large ? 1 : Math.min(1, 22.5 / (d || 1))
        ctx.save()
        ctx.translate(x + (at[0] - x) * f, z + (at[1] - z) * f)
        ctx.rotate(-angle)
        ctx.scale(1 / scale, 1 / scale)
        ctx.lineWidth = 1.8
        ctx.strokeStyle = '#152c27'
        ctx.fillStyle = color
        ctx.beginPath()
        if (shape === 'danger') ctx.arc(0, 0, 4.3, 0, Math.PI * 2)
        else if (shape === 'shrine') {
          ctx.moveTo(0, -8)
          ctx.lineTo(-7, 6)
          ctx.lineTo(7, 6)
          ctx.closePath()
        } else {
          ctx.moveTo(0, -8)
          ctx.lineTo(7, 0)
          ctx.lineTo(0, 8)
          ctx.lineTo(-7, 0)
          ctx.closePath()
        }
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      }
      const mIdx = muralIndexForStage(stage)
      const repair=repairFor(stage)
      if(repair&&!s.evidence.includes(repair))pin(restorationPoint(stage),'#58c8ff')
      pin(shrine, '#72f4d2', 'shrine')
      if (mIdx >= 0 && !s.murals.includes(mIdx)) pin(mural(stage), '#df92fd')
      for (const e of g.enemies) if (e.state !== 'gone' && dist(e.at) < 23) pin(e.at, '#ff604f', 'danger')
      pin(waypoint(objective() ? s.step : s.step - 1), '#ffda79')
      ctx.translate(x, z)
      ctx.rotate(-g.yaw)
      ctx.scale(1 / scale, 1 / scale)
      ctx.beginPath()
      ctx.moveTo(0, -11)
      ctx.lineTo(8, 9)
      ctx.lineTo(0, 5)
      ctx.lineTo(-8, 9)
      ctx.closePath()
      ctx.fillStyle = '#fff'
      ctx.strokeStyle = '#142019'
      ctx.lineWidth = 2
      ctx.fill()
      ctx.stroke()
      ctx.restore()
      if (!large) {
        ctx.translate(110, 110)
        ctx.strokeStyle = '#d4b878'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(0, 0, 94, 0, Math.PI * 2)
        ctx.stroke()
        ctx.save()
        ctx.rotate(angle)
        ctx.translate(0, -82)
        ctx.rotate(-angle)
        ctx.fillStyle = '#fff'
        ctx.font = 'bold 13px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('N', 0, 4)
        ctx.restore()
        const arc = (v: number, start: number, c: string) => {
          ctx.beginPath()
          ctx.arc(0, 0, 101, start, start + (3 * v) / 100)
          ctx.lineWidth = 7
          ctx.strokeStyle = c
          ctx.stroke()
        }
        for (const start of [1.64, 4.78]) arc(100, start, '#061917dd')
        arc(s.hp, 1.64, '#83dda4')
        arc(s.stamina, 4.78, '#ffc662')
      }
    }
    paint()
    const timer = setInterval(paint, 65)
    return () => clearInterval(timer)
  }, [stage, large])
  return (
    <canvas className={large ? 'mapLarge' : 'radar'} ref={canvas} width="440" height={large ? 960 : 440} />
  )
}
