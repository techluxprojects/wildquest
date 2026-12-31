import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Creature, type Species } from './Actors'
import { doorTravel,openFor } from './cages'
import { chapter, game, restMotion, waypoint } from './story'
import { height } from './terrain'
import { getContactShadowTexture } from './materials'

// Build the welded frame and each sliding panel in a few draw calls. Geometry
// and collision share center, half-width, depth and door travel.
function frame(panel:boolean,timber:boolean){
  const pieces:T.BufferGeometry[]=[]
  function part(g:T.BufferGeometry,color:string,x:number,y:number,z:number){
    const c=new T.Color(color)
    const rgb=new Float32Array(g.attributes.position.count*3)
    for(let k=0;k<rgb.length;k+=3)c.toArray(rgb,k)
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    pieces.push(g.translate(x,y,z))
  }
  const steel='#49555a', zinc='#87999b', rust='#955434', dark='#313a39', board='#906341'
  const beam=(x:number,y:number,z:number,w:number,h:number,d:number,c=steel)=>
    part(new T.BoxGeometry(w,h,d),c,x,y,z)
  const rivet=(x:number,y:number,z:number)=>part(new T.CylinderGeometry(.036,.036,.04,6).rotateX(1.57),zinc,x,y,z)
  if(panel){
    for(const x of [-1.26,1.26])beam(x,1.22,0,.105,2.19,.09)
    for(const y of [.18,.78,2.26]){
      beam(0,y,0,2.63,.087,.11,dark)
      for(const x of [-1.21,-.4,.4,1.21])rivet(x,y,.065)
    }
    for(let i=-6;i<=6;i++)beam(i*.185,1.22,0,.029,2.05,.03,i%4?zinc:rust)
    for(const x of [-1,1]){
      part(new T.CylinderGeometry(.083,.083,.09,10).rotateX(1.57),dark,x,2.34,.01)
      rivet(x,2.34,.072)
    }
    beam(.97,1.12,.06,.38,.09,.09,rust)
    beam(1.08,1.23,.06,.05,.23,.06,zinc)
  }else{
    beam(0,.045,0,2.78,.16,2.62,dark)
    beam(0,2.37,0,2.86,.14,2.74,steel)
    for(let i=-6;i<=6;i++){
      beam(i*.208,2.46,0,.064,.04,2.78,i%3?zinc:rust)
      beam(i*.202,.14,0,.193,.046,2.36,i%2?board:'#725038')
    }
    for(const side of [-1,1]){
      beam(0,2.38,side*1.33,2.89,.094,.09,dark)
      for(const z of [-1.19,1.19]){
        beam(side*1.31,1.22,z,.15,2.44,.16)
        for(const y of [.23,.68,1.94,2.31]){
          beam(side*1.31,y,z,.181,.108,.189,rust)
          rivet(side*1.31,y,z+.1)
        }
      }
      for(let i=-6;i<=6;i++)beam(side*1.31,1.24,i*.165,.035,2.2,.035,i%4?zinc:rust)
      for(let i=0;i<9;i++){
        beam(side*1.31,.28+i*.238,0,timber?.1:.024,timber?.16:.022,2.34,timber?board:steel)
      }
      // Diagonal steel wire mesh stays inside the frame.
      if(!timber)for(let i=-9;i<=9;i++)for(const tilt of [-1,1]){
        const d=i*.111
        const wire=new T.BoxGeometry(.018,(1.08-Math.abs(d))*2.8,.018)
        part(wire.rotateX(tilt*Math.PI/4),zinc,side*1.305,1.24+d,-d*tilt)
      }
    }
    part(new T.CylinderGeometry(.23,.16,.15,12),zinc,-.87,.238,.48)
    part(new T.CylinderGeometry(.21,.2,.01,12),'#488493',-.87,.316,.48)
    for(let i=0;i<38;i++){
      const straw=new T.BoxGeometry(.27,.013,.016)
      part(straw.rotateY(i*1.29),i%2?'#b39454':'#c79750',.45+Math.sin(i*14)*.43,.173+(i%3)*.006,Math.cos(i*5)*.85)
    }
  }
  const geometry=mergeGeometries(pieces)
  pieces.forEach(p=>p.dispose())
  return geometry
}
function Resident({kind,index,second=false}:{kind:Species,index:number,second?:boolean}){
  const actor=useRef<T.Group>(null!),motion=useRef(restMotion())
  const [x,z]=waypoint(index)
  const y=height(game.save.stage,x,z)
  useFrame(()=>{
    const t=openFor(index)
    const m=motion.current, obj=actor.current
    const f=Math.max(0,t-(second?1.43:.8)), flying=kind==='eagle'
    const d=Math.min(13,f*(flying?3.7:2.65))
    const dx= Math.max(0,d-2.18)*(second?-.88:.93)+(second?-.65:0)
    const dz= Math.min(d,3.65)+Math.max(0,d-3.65)*.39
    obj.visible=d<13
    const ground=height(game.save.stage,x+dx,z+dz)-y
    const lift=T.MathUtils.lerp(.17,ground,T.MathUtils.smoothstep(d,1.14,1.73))
    obj.position.set(dx,lift+(flying?Math.max(0,d-1.7)*.7:0),dz)
    obj.rotation.y=Math.PI+T.MathUtils.smoothstep(d,1.87,3.66)*(second?-1.08:1.08)
    m.action=f>0?'move':t>0?'warn':'idle'
    m.speed=f>0?3:0;m.time=game.time
  })
  return <group ref={actor} scale={second?.56:1}><Creature kind={kind} motion={motion}/></group>
}
function Reunion({index}:{index:number}){
  const obj=useRef<T.Group>(null!),motion=useRef(restMotion())
  const [x,z]=waypoint(index)
  useFrame(()=>{
    const t=openFor(index)
    const f=Math.max(0,t-2.1)
    const dx=2.4+f*2.12,dz=4+f
    obj.current.visible=t>=0&&t<6.5
    obj.current.position.set(dx,height(7,x+dx,z+dz)-height(7,x,z),dz)
    obj.current.rotation.y=f>0?-2.03:.57
    Object.assign(motion.current,{action:f>0?'move':'idle',speed:f>0?2.6:0,time:game.time})
  })
  return <group ref={obj}><Creature kind="jaguar" motion={motion}/></group>
}
export function Enclosure({index}:{index:number}){
  const [x,z]=waypoint(index),s=game.save
  const kind=chapter().steps[index].prop
  const steel=useMemo(()=>frame(false,kind==='cage_bird'),[kind])
  const door=useMemo(()=>frame(true,false),[])
  const front=useRef<T.Mesh>(null!),back=useRef<T.Mesh>(null!),lock=useRef<T.Group>(null!)
  const shadow=useMemo(()=>getContactShadowTexture(),[])
  useFrame(()=>{
    const t=openFor(index)
    front.current.position.x=doorTravel(t)
    back.current.position.x=-front.current.position.x
    lock.current.visible=t<.38
    lock.current.position.y=1.02-Math.max(t,0)**2*6
  })
  return <group position={[x,height(s.stage,x,z),z]}>
    <mesh rotation-x={-Math.PI/2} position-y={.045}><planeGeometry args={[5,4.7]}/><meshBasicMaterial transparent map={shadow} opacity={.86} depthWrite={false}/></mesh>
    <mesh geometry={steel} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.61} metalness={.36}/></mesh>
    <mesh ref={front} position-z={1.21} geometry={door} castShadow><meshStandardMaterial vertexColors roughness={.47} metalness={.56}/></mesh>
    <mesh ref={back} position-z={-1.21} geometry={door} rotation-y={Math.PI} castShadow><meshStandardMaterial vertexColors roughness={.49} metalness={.56}/></mesh>
    <group ref={lock} position={[1.08,1.02,1.36]}>
      <mesh position-y={.09}><torusGeometry args={[.071,.018,6,14]}/><meshStandardMaterial color="#d7d7c2"/></mesh>
      <mesh><boxGeometry args={[.19,.18,.095]}/><meshStandardMaterial color="#eab547" metalness={.4} roughness={.51}/></mesh>
      <mesh position-z={.056}><circleGeometry args={[.026,10]}/><meshBasicMaterial color="#171812"/></mesh>
    </group>
    <Resident index={index} kind={kind==='cub'?'cub':kind==='cage_deer'?'deer':kind==='cage_bird'?'eagle':'monkey'}/>
    {s.stage===9&&<Resident index={index} kind="eagle" second/>}
    {kind==='cub'&&<Reunion index={index}/>}
  </group>
}
