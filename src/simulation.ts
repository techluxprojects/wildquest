import {
  game as g,
  dist,
  notify,
  complete,
  objective,
  waypoint,
  interact,
  setMode,
  reveal,
  persist,
  emit,
  near,
  useItem,
  skip,
  type Enemy,
} from './story'
import {resolveEnclosures} from './cages'
import {canCast, motions, routeFor, Traverse, stoneSources, underRoof, posts} from './traversal'
import { muralIndexForStage, shoals, type Point, mural } from './campaign'
import { height, obstacles, trail } from './terrain'
import { effect, settings, tension } from './sound'

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
function spatialPan(at: Point) {
  const dx = at[0] - g.save.pos[0],
    dz = at[1] - g.save.pos[1]
  const rightX = Math.cos(g.yaw),
    rightZ = -Math.sin(g.yaw)
  return clamp((dx * rightX + dz * rightZ) / 10, -1, 1)
}
const held = (key: string) => Number(g.keys.has(key))
export const faces = (at: Point, angle = g.yaw) => {
  const [x, z] = g.save.pos
  return ((x - at[0]) * Math.sin(angle) + (z - at[1]) * Math.cos(angle)) / Math.max(0.01, dist(at))
}
function hit(damage: number) {
  if (g.immune > 0 || g.dodge > 0 || g.travel || g.save.hp === 0) return
  const mult = settings.difficulty === 'story' ? 0.6 : settings.difficulty === 'expedition' ? 1.35 : 1
  g.save.hp = Math.max(0, g.save.hp - Math.round(damage * mult))
  g.damage = 0.35
  g.immune = 1.25
  if (!g.save.hp) setMode('dead')
}
function retreat(e: Enemy, t = 2) {
  e.state = 'retreat'
  e.timer = t
}
function defeat(e: Enemy) {
  if (e.kind === 'jaguar' || e.kind === 'rourke') return
  const i = g.enemies.indexOf(e)
  if (!g.save.defeated.includes(i)) g.save.defeated.push(i)
  retreat(e, 2)
}
function attack() {
  if (g.mode !== 'play' || g.attack > 0 || g.travel) return
  const s = g.save,
    t = s.tool
  if (t === 0) return notify('Look for a knife at the wreck.')
  if (t === 4) return interact()
  if (t === 3 && !s.bag.stones) return notify('Press R to gather sling stones.')
  g.attack = t === 5 ? 0.63 : 0.48
  g.angle = g.yaw
  effect('whoosh', t === 5 ? 0.79 : 1.2)
  const range = t === 3 ? 21 : t === 5 ? 4.5 : t === 2 ? 5 : 3.2
  const enemies = g.enemies
    .filter((e) => e.state !== 'gone' && dist(e.at) < range && (t !== 3 || faces(e.at) > 0.93))
    .sort((a, b) => dist(a.at) - dist(b.at))
  if (t === 3) {
    s.bag.stones--
    const fruit =
      objective()?.mode === 'shot' &&
      dist(waypoint()) <= 13 &&
      (faces(waypoint()) > 0.66 || dist(waypoint()) < 2.6)
    const point: Point = fruit
      ? waypoint()
      : (enemies[0]?.at ?? [s.pos[0] - Math.sin(g.yaw) * 16, s.pos[1] - Math.cos(g.yaw) * 16])
    g.shot = { from: [...s.pos], to: [...point], t: 0 }
    g.lure = point
    g.lureEnd = g.time + 4
    if (fruit) {
      complete()
      return
    }
  }
  const e = enemies[0]
  if (e) {
    if (e.kind === 'jaguar' && t === 5 && e.state === 'warn') {
      survived(e)
      return
    }
    if (e.kind === 'rourke' || e.kind === 'jaguar') return
    if (--e.hp <= 0 || (t === 2 && (e.kind === 'wolf' || e.kind === 'spider'))) defeat(e)
    else retreat(e, 1.1)
  } else if (near() === 'goal' && objective().tool === t) interact()
}
function survived(e: Enemy) {
  if (objective()?.mode !== 'pounce') return
  retreat(e, 1.7)
  if (++g.save.pounces >= 2) {
    g.save.defeated.push(g.enemies.indexOf(e))
    complete()
  } else notify('One more pounce. Dodge when Shadow flashes red.')
}
function tickEnemy(e: Enemy, i: number, dt: number) {
  const s = g.save,
    d = dist(e.at),
    kind = e.kind
  if (e.state === 'gone') return false
  const boss = kind === 'rourke',
    cat = kind === 'jaguar',
    guard = kind === 'guard'
  if (cat && objective()?.mode !== 'pounce' && e.state !== 'retreat') return false
  if (boss && s.step >= 5) {
    e.state = 'gone'
    return false
  }
  if (boss) {
    if (s.step < 2 || s.step >= 4) return false
  }
  if (guard && s.step >= 3 && d > 14) return false
  e.timer -= dt
  const go = (target: Point, speed: number) => {
    const a = Math.atan2(e.at[0] - target[0], e.at[1] - target[1])
    e.angle = a
    e.at[0] -= Math.sin(a) * speed * dt
    e.at[1] -= Math.cos(a) * speed * dt
  }
  if (e.state === 'retreat') {
    if (e.timer > 0) go(s.pos, -3.2)
    else e.state = s.defeated.includes(i) ? 'gone' : 'patrol'
    return false
  }
  if (e.state === 'attack') {
    if (!boss) go(s.pos, Math.min(d * 6, 13))
    if (e.timer <= 0) {
      const missed = (d > 2.6 && !boss) || g.dodge > 0
      if (!missed) hit(cat ? 19 : boss ? 14 : 12)
      if (cat && missed) survived(e)
      else retreat(e, boss ? 2.7 : 1.4)
    }
    return true
  }
  if (e.state === 'warn') {
    if (e.timer <= 0) {
      e.state = 'attack'
      e.timer = 0.25
    }
    return true
  }
  const distracted = guard && g.lure && g.time < g.lureEnd
  const sight = guard
    ? g.crouch
      ? 2.1
      : faces(e.at, e.angle) < -0.56
        ? 13
        : 5
    : cat
      ? 15
      : kind === 'snake'
        ? 5
        : 11
  if (distracted) {
    go(g.lure!, Math.min(dist(e.at, g.lure!), 3.2))
    return false
  }
  if ((d < sight || (e.state === 'hunt' && d < sight + 5) || boss) && dist(e.home) < (boss ? 80 : 24)) {
    if (s.tool === 2 && (kind === 'wolf' || kind === 'spider') && d < 3.5) {
      retreat(e)
      return false
    }
    e.state = 'hunt'
    if (
      d < (boss ? 46 : cat ? 5.3 : 3.4) &&
      !g.enemies.some((other) => other.state === 'warn' || other.state === 'attack')
    ) {
      e.state = 'warn'
      e.timer = cat ? 1.05 : boss ? 1.45 : 0.76
      effect(cat ? 'jaguar' : kind === 'wolf' ? 'wolf' : 'whoosh', 0.84, spatialPan(e.at), d)
    } else if (!boss && d > 2.1) go(s.pos, kind === 'croc' ? 6 : cat ? 5.7 : 3.6)
    return true
  }
  e.state = 'patrol'
  const p: Point = [
    e.home[0] + Math.sin(g.time * 0.83 + i) * 2.6,
    e.home[1] + Math.cos(g.time * 0.64 + i) * 1.6,
  ]
  go(p, Math.min(1.6, dist(p, e.at) * 3))
  return false
}
function dangers(dt: number) {
  const s = g.save,
    [x, z] = s.pos
  let danger = false
  g.enemies.forEach((e, i) => {
    if (tickEnemy(e, i, dt)) danger = true
  })
  tension(danger)
  if (s.stage === 10) {
    g.fire = (g.time % 3) / 3
    if (g.fire > 0.62 && g.jump < 0.65 && z < -51 && z > -59 && Math.abs(x) < 12) hit(22)
  }

  const hasRockfall =
    (s.stage === 0 && s.step === 3 && z < -32 && z > -52) ||
    (s.stage === 5 && s.step === 2 && !s.barrierDeployed) ||
    (s.stage === 6 && s.step === 6)
  if(hasRockfall&&!g.hazards.length){
    g.hazards=stoneSources(s.stage).map((h,i)=>({
      x:h.x,y:h.y,z:h.z,homeX:h.x,homeY:h.y,homeZ:h.z,
      vx:0,vy:0,vz:0,rotX:i,rotZ:i*.7,phase:'warn',
      timer:1.5+i*.54,scale:h.scale,
    }))
    notify(s.stage===5?'Loose rock! Take cover under the timber roof on the left.':'Loose rock above! Watch the warning circles.')
    const stone=g.hazards[0]
    effect('rumble',1,spatialPan([stone.x,stone.z]),dist([stone.x,stone.z]))
  }
  // Unsupported rocks fall only once. A barrier stops further releases,
  // while airborne stones continue their descent to floor or timber roof.
  for(const h of g.hazards){
    const origin=height(s.stage,h.homeX,h.homeZ)
    const side=Math.sign(h.homeX-trail(s.stage,h.homeZ))||1
    if(h.phase==='warn'){
      if(!hasRockfall)continue
      h.timer-=dt
      if(h.timer<.82)h.x=h.homeX+Math.sin(g.time*42+h.z)*.055
      if(h.timer<=0){
        h.phase='fall';h.vy=-.6;h.vx=-side*4.8;h.vz=.23*Math.cos(h.z)
        effect('rumble',1,spatialPan([h.x,h.z]),dist([h.x,h.z]))
      }
    }else if(h.phase==='fall'){
      const count=Math.ceil(dt*120)
      for(let i=0;i<count&&h.phase==='fall';i++){
        const t=dt/count
        h.vy-=9.81*t
        h.x+=h.vx*t;h.y+=h.vy*t;h.z+=h.vz*t
        h.rotX+=h.vz*t/h.scale
        h.rotZ-=h.vx*t/h.scale
        const floorY=height(s.stage,h.x,h.z)
        const roofY=height(5,-3.1,-41)+3.65
        const surface=underRoof(s.stage,h.x,h.z)&&origin+h.y>roofY-.3?roofY:floorY
        const delta=origin+h.y-height(s.stage,x,z)-g.jump
        if(!underRoof(s.stage,x,z)&&delta<1.76+h.scale&&delta>-h.scale&&
          Math.hypot(h.x-x,h.z-z)<.38+h.scale)hit(s.stage===0?10:15)
        if(origin+h.y<=surface+h.scale*.82){
          h.y=surface-origin+h.scale*.82
          if(Math.abs(h.vy)>2.5){
            h.vy*=-.29;h.vx*=.64;h.vz*=.7
            effect('impact',1,spatialPan([h.x,h.z]),dist([h.x,h.z]))
          }else{
            h.vy=h.vx=h.vz=0;h.phase='rest';h.timer=.68
          }
        }
      }
    }else h.timer=Math.max(0,h.timer-dt)
  }
  if (s.stage === 11 && s.step < 2 && Math.abs(z + 14) < 1.7 && g.jump < 0.5) hit(10)
}
export function tick(dt: number) {
  if (g.mode !== 'play') return
  const s = g.save,
    m = g.motion
  g.time += dt
  s.elapsed += dt
  for (const k of ['lock', 'immune', 'damage', 'dodge', 'attack', 'action'] as const)
    g[k] = Math.max(0, g[k] - dt)
  if (g.shot && (g.shot.t += dt * 3.5) > 1) g.shot = null
  if (settings.survival) {
    s.hunger = Math.max(0, s.hunger - dt * 0.36)
    s.thirst = Math.max(0, s.thirst - dt * 0.54)
    if (!s.hunger || !s.thirst) hit(2)
  }
  g.yaw += (held('ArrowLeft') - held('ArrowRight')) * dt * 2
  g.pitch = clamp(g.pitch + (held('ArrowDown') - held('ArrowUp')) * dt, -0.12, 1.05)
  const raft = objective()?.mode === 'raft'
  const dx = held('KeyD') - held('KeyA'),
    dz = held('KeyS') - held('KeyW')
  const running = !!(held('ShiftLeft') || held('ShiftRight')) && !g.crouch && s.stamina > 1 && !!(dx || dz)
  const moving = !!(dx || dz) || g.dodge > 0
  const active = !!g.travel
  g.speed = moving ? (g.dodge > 0 ? 8.8 : g.crouch ? 1.85 : running ? 7 : 3.75) : 0
  s.stamina = clamp(s.stamina + dt * (running ? -11.5 : g.travel ? 0 : 12), 0, 100)
  if (g.travel) {
    const t = g.travel

    let motion=motions.get(t)
    if(!motion){
      const route=routeFor(s.stage,objective().z,t.kind)
      if(!canCast(route,t.start)){
        g.travel=null
        s.stamina=Math.min(100,s.stamina+18)
        notify('Line obstructed. Stand beside the marked rope and try again.')
        return
      }
      motion=new Traverse(t,route)
      motions.set(t,motion)
      if(route.style==='swing')notify('W or S changes swing speed. Space releases early.',2.2)
    }
    const phase=motion.phase
    // The solver is authoritative for both the character and the drawn line.
    motion.advance(dt, -dz, held('Space')===1)
    const [mx,my,mz]=motion.pos
    g.speed=motion.phase==='approach'?4.4:0
    g.angle=motion.phase==='approach'?
      Math.atan2(t.start[0]-motion.route.first[0],t.start[1]-motion.route.first[2]):motion.route.yaw
    s.pos=[mx,mz]
    t.t=motion.progress
    g.jump=Math.max(0,my-height(s.stage,mx,mz))
    if(phase!==motion.phase&&motion.pin)effect('metal',1,0,6)
    if(motion.phase==='done'){
      g.travel=null;g.jump=0
      effect('step',.78)
      if(motion.missed)notify('Recovered at the near ledge. Wait until the upswing to release.')
      else complete()
    }
  } else if (raft) {
    const p = s.pos
    p[0] = clamp(p[0] + dx * dt * 6, -7, 7)
    p[1] -= dt * (4 - dz * 1.8)
    g.angle = -dx * 0.26
    if (shoals.some((a) => dist(a) < 1.85)) hit(16)
    if (p[1] <= -49) {
      effect('splash')
      complete()
    }
  } else {
    if (g.jump > 0 || g.vy > 0) {
      g.jump = Math.max(0, g.jump + g.vy * dt)
      g.vy -= dt * 18
      if (!g.jump) {
        g.vy = 0
        effect(s.stage === 2 ? 'splash' : 'step')
      }
    }
    if (moving) {
      const a = dx || dz ? Math.atan2(-dx, -dz) + g.yaw : g.yaw + Math.PI
      let x = s.pos[0] - Math.sin(a) * g.speed * dt,
        z = s.pos[1] - Math.cos(a) * g.speed * dt
      for (const o of obstacles(s.stage)) {
        const d = Math.hypot(x - o.x, z - o.z),
          r = o.r + 0.36
        if (d < r && d > 0.0001) {
          x = o.x + ((x - o.x) * r) / d
          z = o.z + ((z - o.z) * r) / d
        }
      }
      for(const o of posts(s.stage)){
        const d=Math.hypot(x-o.x,z-o.z)
        if(d>0&&d<o.r+.32){
          x=o.x+(x-o.x)*(o.r+.32)/d
          z=o.z+(z-o.z)*(o.r+.32)/d
        }
      }
      ;[x,z]=resolveEnclosures(x,z)
      s.pos = [clamp(x, -23, 23), clamp(z, -100, 12)]
      if (!g.aim && g.attack === 0)
        g.angle += Math.atan2(Math.sin(a - g.angle), Math.cos(a - g.angle)) * Math.min(1, dt * 14)
      if (!g.jump && g.time > g.stepTime) {
        g.stepTime = g.time + (running ? 0.26 : 0.4)
        effect(
          s.stage === 3 || (s.stage === 4 && z < -10 && z > -50) ? 'splash' : 'step',
          0.87 + Math.random() * 0.25,
        )
      }
    }
  }
  if (g.aim && !g.travel) g.angle = g.yaw
  if (g.mode === 'play') dangers(dt)
  if (g.mode !== 'play') return
  if (s.rescues.includes('pico')) {
    const mIdx = muralIndexForStage(s.stage)
    const d = dist(mural(s.stage))
    if (mIdx >= 0 && !s.murals.includes(mIdx) && d < 12 && !g.focus) {
      notify('Pico is pointing toward a hidden carving.')
      g.focus = true
    }
  }
  reveal(s)
  if (g.time - g.lastSave > 12 && !g.travel) persist()
  const flight=g.travel&&motions.get(g.travel)
  const action = active
    ? !flight || flight.route.style==='car'&&flight.phase!=='approach' ? 'idle' :
       flight.phase==='approach' ? 'move' :
       flight.phase==='flight' ? 'jump' :
       flight.phase==='land' ? 'move' :
       flight.route.style==='climb' ? 'climb' : 'grapple'
    : g.dodge > 0
      ? 'dodge'
      : g.attack > 0
        ? 'attack'
        : g.damage > 0
          ? 'hurt'
          : g.action > 0
            ? 'use'
            : g.jump > 0
              ? 'jump'
              : g.crouch
                ? 'crouch'
                : g.aim
                  ? 'aim'
                  : moving && !raft
                    ? 'move'
                    : 'idle'
  if (action !== m.action) {
    m.time = 0
    m.action = action
  }
  m.tool = s.tool
  m.speed = raft ? 0 : g.speed
  m.time += dt
}
export function input(canvas: HTMLCanvasElement) {
  function key(e: KeyboardEvent) {
    if (g.mode === 'menu') return
    const k = e.code
    if (k === 'Tab' || k === 'Space' || k.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    if (g.mode === 'intro' || g.mode === 'finale') {
      if (['Space', 'Escape', 'Enter'].includes(k)) skip()
      return
    }
    if (g.mode === 'pause' || g.mode === 'journal' || g.mode === 'map' || g.mode === 'puzzle') {
      if (k === 'Escape' || (g.mode === 'journal' && k === 'Tab') || (g.mode === 'map' && k === 'KeyM'))
        setMode('play')
      return
    }
    if (g.mode !== 'play') return
    g.keys.add(k)
    const s = g.save
    if (k === 'Escape' || k === 'KeyP') {
      setMode('pause')
      return
    }
    if (k === 'Tab') return setMode('journal')
    if (k === 'KeyM') return setMode('map')
    if (g.travel) return
    if (k === 'KeyC') g.crouch = !g.crouch
    if (k === 'KeyE') interact()
    if (k === 'KeyH') useItem('heal')
    if (k === 'KeyR' && s.unlocked >= 3) useItem('stones')
    if (k === 'KeyF') attack()
    if (k === 'Space' && !g.jump && objective()?.mode !== 'raft') {
      if (near() === 'goal' && objective()?.mode === 'climb') interact()
      else if (s.stamina > 5) {
        g.vy = 6.9
        s.stamina -= 5
      }
    }
    if (k === 'KeyQ' && !g.dodge && s.stamina >= 13) {
      g.dodge = 0.59
      s.stamina -= 13
    }
    if (/^Digit[1-5]$/.test(k)) {
      const tool = +k.slice(-1)
      if (s.unlocked >= tool) s.tool = tool
      else notify('Find this tool farther along the trail.')
    }
    emit()
  }
  const up = (e: KeyboardEvent) => g.keys.delete(e.code)
  const blur = () => {
    g.keys.clear()
    if (g.mode === 'play') {
      if (!g.travel) persist()
      setMode('pause')
    }
  }
  const mouse = (e: MouseEvent) => {
    if (g.mode !== 'play' || (!document.pointerLockElement && !(e.buttons & 2))) return
    g.yaw -= e.movementX * 0.0028 * settings.sensitivity
    g.pitch = clamp(g.pitch + e.movementY * 0.0025 * settings.sensitivity, -0.12, 1.05)
  }
  const wheel = (e: WheelEvent) => {
    if (g.mode === 'play') g.zoom = clamp(g.zoom + e.deltaY * 0.005, 2.6, 10)
  }
  const button = (e: MouseEvent) => {
    if (g.mode !== 'play') return
    if (e.button === 2) g.aim = true
    if (e.button === 0) {
      if (!document.pointerLockElement)
        try {
          canvas.requestPointerLock()?.catch(() => {})
        } catch {}
      attack()
    }
  }
  const release = (e: MouseEvent) => {
    if (e.button === 2) g.aim = false
  }
  const lockChange = () => {
    if (g.mode === 'play' && !document.pointerLockElement) setMode('pause')
  }
  const prevent = (e: Event) => e.preventDefault()
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  window.addEventListener('mousemove', mouse)
  window.addEventListener('mouseup', release)
  canvas.addEventListener('wheel', wheel)
  canvas.addEventListener('mousedown', button)
  canvas.addEventListener('contextmenu', prevent)
  document.addEventListener('pointerlockchange', lockChange)
  return () => {
    window.removeEventListener('keydown', key)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', blur)
    window.removeEventListener('mousemove', mouse)
    window.removeEventListener('mouseup', release)
    canvas.removeEventListener('wheel', wheel)
    canvas.removeEventListener('mousedown', button)
    canvas.removeEventListener('contextmenu', prevent)
    document.removeEventListener('pointerlockchange', lockChange)
  }
}
