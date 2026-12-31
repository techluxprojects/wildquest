import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Creature, type Species } from './Actors'
import { chapter, game as g, restMotion, useGame, waypoint } from './story'
import { height, trail } from './terrain'
import type { Point } from './campaign'


import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {grip,motions,routesFor,stoneSources,supports,type V3,type Route} from './traversal'

const wood='#805037',gold='#cb9548',steel='#444e53',ropeColor='#c29665'
const up=new T.Vector3(0,1,0)
function p(v:V3,y:number):V3{return [v[0],v[1]+y,v[2]]}
function orient(m:T.Mesh,start:T.Vector3,end:T.Vector3){
  m.position.copy(start).lerp(end,.5)
  m.scale.y=end.distanceTo(start)
  m.quaternion.setFromUnitVectors(up,end.sub(start).normalize())
}
function GrappleLine(){
  const rope=useRef<T.Mesh>(null!),wheel=useRef<T.Mesh>(null!)
  const a=useMemo(()=>new T.Vector3(),[]),b=useMemo(()=>new T.Vector3(),[])
  useFrame(()=>{
    const m=rope.current,t=g.travel&&motions.get(g.travel)
    m.visible=false
    wheel.current.visible=false
    if(!t?.pin||t.route.style==='car')return
    const [x,y,z]=t.pos
    m.visible=true
    a.set(x,y+grip,z)
    if(t.route.style==='climb')a.y-=.23
    b.set(...t.pin)
    if(t.route.style==='zip'){
      wheel.current.visible=true;wheel.current.position.copy(b)
      wheel.current.rotation.set(0,t.route.yaw+Math.PI/2,t.progress*28)
    }
    orient(m,a,b)
  })
  return <>
    <mesh ref={rope} castShadow><cylinderGeometry args={[.031,.031,1,8]}/><meshStandardMaterial color={ropeColor}/></mesh>
    <mesh ref={wheel} castShadow><torusGeometry args={[.145,.05,8,16]}/><meshStandardMaterial color={gold} metalness={.6}/></mesh>
  </>
}

// All stationary structure surfaces are batched into a single vertex-colored draw.
function structures(stage:number){
  const pieces:T.BufferGeometry[]=[]
  function add(geo:T.BufferGeometry,c:string){
    const shape=geo.index?geo.toNonIndexed():geo
    const rgb=new T.Color(c),a=new Float32Array(shape.attributes.position.count*3)
    for(let i=0;i<a.length;i+=3)rgb.toArray(a,i)
    shape.setAttribute('color',new T.BufferAttribute(a,3))
    shape.deleteAttribute('uv')
    pieces.push(shape)
  }
  function beam(a:V3,b:V3,w:number,c:string){
    const start=new T.Vector3(...a),end=new T.Vector3(...b)
    const center=start.clone().lerp(end,.5)
    const body=new T.CylinderGeometry(w,w,start.distanceTo(end),8)
    body.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,end.sub(start).normalize())).translate(...center.toArray())
    add(body,c)
  }
  function stone(a:V3,scale:V3,c:string,i=0){
    const geo=new T.DodecahedronGeometry(1,0)
    geo.rotateY(i*.62).scale(...scale).translate(...a)
    add(geo,c)
  }
  for(const r of routesFor(stage)){
    for(const pole of supports(r)){
      const high=pole.center[1]+.5
      for(const sign of [-1,1]){
        const side=sign*pole.w
        const base=p(r.floor(pole.f,side),-.25),top=r.at(pole.f,high,side)
        const color=stage>=10?steel:wood
        beam(base,top,.225,color)
        beam(p(top,-1.45),r.at(pole.f,high,side*.58),.12,color)
        for(const offset of [.22,.45,1.55])beam(p(top,-offset),p(top,-offset+.09),.252,gold)
        stone(base,[.48,.78,.48],'#665e4d')
      }
      beam(r.at(pole.f,high,-pole.w-.4),r.at(pole.f,high,pole.w+.4),.245,wood)
      const ring=new T.TorusGeometry(.31,.067,8,24)
      ring.rotateY(r.yaw).translate(...pole.center)
      add(ring,gold)
      beam(p(pole.center,.26),p(pole.center,.65),.092,steel)
    }
    if(r.style==='zip'){
      for(let i=0;i<24;i++)beam(r.cable(i/24),r.cable((i+1)/24),.046,steel)
    }
    if(r.style==='climb'||r.style==='rappel'){
      for(const side of [-.71,.71]){
        for(let i=0;i<6;i++){
          beam(p(r.floor(i/6,side),.8),p(r.floor((i+1)/6,side),.8),.033,ropeColor)
          if(i%2===0)beam(p(r.floor(i/6,side),-.17),p(r.floor(i/6,side),.94),.068,wood)
        }
        beam(p(r.floor(1,side),-.22),p(r.floor(1,side),1.09),.1,steel)
      }
      for(let i=0;i<=12;i++){
        const f=i/12
        beam(p(r.floor(f,-.65),.04),p(r.floor(f,.65),.04),.065,i%3?wood:gold)
      }
      if(r.style==='climb'){
        beam(p(r.floor(1,-.72),.95),p(r.anchor,.02),.08,steel)
        beam(p(r.floor(1,.72),.95),p(r.anchor,.02),.08,steel)
        add(new T.TorusGeometry(.18,.04,6,16).rotateY(r.yaw).translate(...r.anchor),gold)
      }
    }
  }
  if(stage===5){
    const top=height(5,-3.1,-41)+3.65
    for(const x of [-4.55,-1.65]){
      for(const z of [-32,-38,-44,-51]){
        beam([x,height(5,x,z)-.2,z],[x,top,z],.115,wood)
        beam([x,top-1.1,z],[x,top-.1,z+(z===-51?1:-1)],.087,wood)
      }
      beam([x,top-.23,-32],[x,top-.23,-51],.16,steel)
    }
    for(let i=0;i<=35;i++){
      const z=-32-i*19/35
      beam([-4.8,top-.14,z],[-1.45,top-.14,z],.28,i%2?wood:'#926948')
    }
  }
  for(const [i,h] of stoneSources(stage).entries()){
    const cy=height(stage,h.x,h.z)+h.y-h.scale*.81
    const x=h.x+h.side*1.55
    stone([x,cy-h.y*.58,h.z],[2.45,h.y*.66,2.3],i%2?'#6d655c':'#605c54',i)
    stone([x,cy-.58,h.z],[2.6,.8,1.67],'#807569',i+.2)
    stone([x+h.side*1.36,cy+.47,h.z],[1.12,1.75,1.46],'#756d63',i+.7)
  }
  if(!pieces.length)return null
  const result=mergeGeometries(pieces)
  for(const p of pieces)p.dispose()
  return result
}
function CableCar({route:r}:{route:Route}){
  const lift=useRef<T.Group>(null!),rod=useRef<T.Mesh>(null!),top=useRef<T.Group>(null!)
  useFrame(()=>{
    const flight=g.travel&&motions.get(g.travel)
    const t=flight?.route.style==='car'?flight.progress:g.save.step===chapter().steps.length?1:0
    const cable=r.cable(t),[x,,z]=cable
    const y=flight?.route.style==='car'&&flight.phase==='slide'?flight.pos[1]:(t===1?r.last[1]:r.first[1])+.09
    lift.current.position.set(x,y,z)
    top.current.position.set(...cable)
    orient(rod.current,new T.Vector3(x,y+2.4,z),new T.Vector3(...cable))
  })
  return <>
    <group ref={lift}>
      <mesh position-y={-.1} castShadow><boxGeometry args={[2.7,.22,2.6]}/><meshStandardMaterial color={steel}/></mesh>
      <mesh position-y={2.46} castShadow><boxGeometry args={[2.75,.21,2.72]}/><meshStandardMaterial color="#a83c23"/></mesh>
      {[-1,1].map(d=><group key={d}>
        <mesh position={[1.22*d,.36,0]} castShadow><boxGeometry args={[.1,.72,2.52]}/><meshStandardMaterial color="#a83c23"/></mesh>
        <mesh position={[1.22*d,.82,0]}><boxGeometry args={[.12,.09,2.52]}/><meshStandardMaterial color={gold}/></mesh>
        {[-1,1].map(s=><mesh key={s} position={[1.22*d,1.22,s*1.19]}><cylinderGeometry args={[.07,.07,2.46,8]}/><meshStandardMaterial color={steel}/></mesh>)}
      </group>)}
    </group>
    <mesh ref={rod}><cylinderGeometry args={[.11,.14,1,8]}/><meshStandardMaterial color={steel}/></mesh>
    <group ref={top}>
      <mesh><boxGeometry args={[4.7,.19,.26]}/><meshStandardMaterial color={steel}/></mesh>
      {[-2.2,2.2].map(x=><mesh key={x} position-x={x} rotation-y={Math.PI/2}><torusGeometry args={[.24,.068,8,16]}/><meshStandardMaterial color={gold}/></mesh>)}
    </group>
  </>
}
function FallingStone({index:i,source:h}:{index:number,source:ReturnType<typeof stoneSources>[number]}){
  const stone=useRef<T.Mesh>(null!),warning=useRef<T.Mesh>(null!),dust=useRef<T.Points>(null!)
  const table=useMemo(()=>new Float32Array(Array.from({length:36},(_,j)=>Math.sin(j*12.41+i)*.83)),[i])
  useFrame(()=>{
    const a=g.hazards[i],stage=g.save.stage,base=height(stage,h.x,h.z)
    const m=stone.current
    m.position.set(a?.x??h.x,base+(a?.y??h.y),a?.z??h.z)
    m.rotation.set(a?.rotX??i,0,a?.rotZ??i*.7)
    const show=a?.phase==='warn'&&a.timer<1.35
    warning.current.visible=show
    dust.current.visible=show||a?.phase==='rest'&&a.timer>0
    if(show){
      const x=trail(stage,h.z)
      warning.current.position.set(x,height(stage,x,h.z)+.148,h.z)
      warning.current.scale.setScalar(1+Math.sin(g.time*12)*.1)
    }
    if(dust.current.visible){
      const f=show?(1.35-a.timer)/1.35:1-a.timer/.68
      dust.current.position.copy(m.position)
      dust.current.position.y+=show?-.75-f*2:f*.64
      dust.current.scale.setScalar(.4+f*1.4)
      ;(dust.current.material as T.PointsMaterial).opacity=.67*(1-f)
    }
  })
  return <>
    <mesh ref={stone} scale={h.scale} castShadow receiveShadow>
      <dodecahedronGeometry args={[1]}/><meshStandardMaterial color="#8e7f6c" flatShading roughness={1}/>
    </mesh>
    <mesh ref={warning} rotation-x={-Math.PI/2}>
      <ringGeometry args={[.8,1,20]}/><meshBasicMaterial color="#fd8b26" transparent opacity={.86} side={T.DoubleSide}/>
    </mesh>
    <points ref={dust}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[table,3]}/></bufferGeometry>
      <pointsMaterial color="#e9d0af" size={.19} transparent depthWrite={false}/>
    </points>
  </>
}
function RouteStructures({stage}:{stage:number}){
  const geometry=useMemo(()=>structures(stage),[stage])
  const sources=useMemo(()=>stoneSources(stage),[stage])
  const car=routesFor(stage).find(r=>r.style==='car')
  return <>
    {geometry&&<mesh geometry={geometry} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.79}/></mesh>}
    {car&&<CableCar route={car}/>}
    {sources.map((source,index)=><FallingStone key={index} source={source} index={index}/>)}
  </>
}
function Visitor({ kind, point, delay = 0 }: { kind: Species; point: Point; delay?: number }) {
  const ref = useRef<T.Group>(null!),
    motion = useRef(restMotion())
  useFrame(() => {
    const t = Math.max(0, g.time - g.eventAt + g.sceneTime - delay)
    const m = motion.current,
      fly = kind === 'eagle',
      group = ref.current
    const pace = fly ? 3 : kind === 'rourke' ? 4 : 1.55
    const x = point[0] - (fly ? 1.7 : 1) * t * pace * 0.45,
      z = point[1] - pace * t
    group.visible = t < 7
    group.position.set(x, height(g.save.stage, x, z) + (fly ? 3 + 1.5 * t : 0), z)
    group.rotation.y = 0.42
    m.speed = pace
    m.time = t
    m.action = 'move'
  })
  return (
    <group ref={ref}>
      <Creature kind={kind} motion={motion} />
    </group>
  )
}
function Echo({ index }: { index: number }) {
  const st = chapter().steps[index],
    s = g.save
  const pos = waypoint(index),
    [x, z] = pos,
    kind = st.prop
  const group = useRef<T.Group>(null!),
    spark = useRef<T.InstancedMesh>(null!),
    prop = useRef<T.Group>(null!)
  const burning = (kind === 'thorns' && st.tool === 2) || kind === 'fire'
  const cut = ['net', 'rope', 'thorns', 'crate'].includes(kind)
  const blast = s.stage === 11 && index === 3
  const ending = index === chapter().steps.length - 1
  const color = blast
    ? '#9af7ff'
    : burning
      ? '#ff8b25'
      : kind === 'sky'
        ? '#74e2ff'
        : kind === 'root'
          ? '#9efc65'
          : '#ffdc8c'
  const y = height(s.stage, x, z)
  useFrame(() => {
    const t = Math.max(0, g.time - g.eventAt + g.sceneTime)
    group.current.visible = t < (ending ? 10 : 3.5)
    if (!group.current.visible) return
    const obj = new T.Object3D()
    const dur = burning ? 2.7 : blast ? 2 : 1.25
    for (let i = 0; i < 28; i++) {
      const f = (t - i * 0.008) / dur
      const angle = i * 2.4
      const r = (0.2 + f) * (blast ? 6 : burning ? 0.87 : 1.4)
      obj.position.set(
        x + Math.sin(angle) * r,
        y + (blast ? 0.2 : 1) + Math.sin(f * Math.PI) * (1 + (i % 4) * 0.34) + f * (burning ? 1.75 : 0),
        z + Math.cos(angle) * r,
      )
      obj.rotation.set(i, f * 4, angle)
      obj.scale.setScalar(f >= 0 && f < 1 ? (0.04 + 0.025 * (i % 3)) * Math.sin(f * Math.PI) : 0)
      if (burning) obj.scale.y *= 3
      spark.current.setMatrixAt(i, obj.matrix.compose(obj.position, obj.quaternion, obj.scale))
    }
    spark.current.instanceMatrix.needsUpdate = true
    if (prop.current) {
      const f = Math.min(1, t / 0.85)
      prop.current.rotation.x = -f * f * 1.4
      prop.current.position.y = y - f ** 3 * 1.2
      prop.current.visible = f < 1
    }
  })
  return (
    <group ref={group}>
      <instancedMesh ref={spark} args={[undefined, undefined, 28]} frustumCulled={false}>
        <octahedronGeometry />
        <meshBasicMaterial color={color} toneMapped={false} />
      </instancedMesh>
      {cut && (
        <group ref={prop} position={[x, y, z]}>
          {[-1, 1].map((i) => (
            <mesh key={i} position={[i * 0.63, 1.21, 0.34]} rotation-z={i * 0.23}>
              <cylinderGeometry args={[0.055, 0.055, 2.5, 6]} />
              <meshStandardMaterial color="#d4ad67" />
            </mesh>
          ))}
          {kind === 'crate' && (
            <mesh position-y={1.07}>
              <boxGeometry args={[1.5, 1.5, 1.4]} />
              <meshStandardMaterial color="#8c5636" />
            </mesh>
          )}
        </group>
      )}
      {ending && s.stage === 0 && (
        <>
          <Visitor kind="eagle" point={pos} />
          <Visitor kind="eagle" point={[x + 2, z + 1]} delay={0.25} />
        </>
      )}
      {ending && s.stage === 9 && <Visitor kind="rourke" point={[x - 0.7, z]} />}
    </group>
  )
}
export function Moments() {
  useGame()
  const s = g.save
  return (
    <>
      <GrappleLine />
      <RouteStructures stage={s.stage}/>
      {s.step > 0 && g.eventAt >= 0 && g.mode !== 'credits' && g.mode !== 'finale' && (
        <Echo key={s.step} index={s.step - 1} />
      )}
    </>
  )
}
