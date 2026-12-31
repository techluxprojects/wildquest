import { chapters } from './campaign'
import type { Point } from './campaign'
import { height, obstacles, trail } from './terrain'

export type V3 = [number, number, number]
type Travel = {start: Point; end: Point; t: number; kind: string}
type Style = 'swing' | 'zip' | 'car' | 'rappel' | 'climb'
const mix = (a:number,b:number,t:number) => a + (b-a)*t
const clamp = (x:number) => Math.max(0,Math.min(1,x))
const ease = (x:number) => clamp(x)**2 * (3-2*clamp(x))
export const grip = 1.97, lineLength = 7.2

/** Structural coordinates used by both the scene graph and the movement solver. */
export function routeFor(stage:number,z:number,kind:string) {
  const style:Style = kind==='climb' ? 'climb' : stage===8?'zip':stage===5?'car':stage===6?'rappel':'swing'
  const firstZ = stage===4 ? -62.7 : z
  const lastZ = style==='climb'?z-5:style==='car'?-95:style==='zip'?-97:firstZ-9
  const left = stage===4 ? -3 :style==='car'?0:trail(stage,firstZ)
  const right= stage===4 ? -3 :style==='car'?0:trail(stage,lastZ)
  const first:V3=[left,height(stage,left,firstZ),firstZ]
  const last:V3=[right,height(stage,right,lastZ),lastZ]
  const distance=Math.hypot(right-left,lastZ-firstZ)
  const ux=(right-left)/distance,uz=(lastZ-firstZ)/distance
  const yaw=Math.atan2(-ux,-uz)
  const at=(f:number,y:number,side=0):V3=>[mix(left,right,f)-uz*side,y,mix(firstZ,lastZ,f)+ux*side]
  const floor=(f:number,side=0):V3=>{
    const [x,,zz]=at(f,0,side)
    return [x,height(stage,x,zz),zz]
  }
  const anchor:V3=style==='swing'?
    at(.5,Math.max(first[1],last[1])+grip+lineLength+.43):
    style==='rappel'?at(0,first[1]+3.4):at(1,last[1]+2)
  const cable=(f:number):V3=>{
    if(style==='car'){
      const c=(-mix(firstZ,lastZ,f)-64)/32
      return at(f,mix(height(5,0,-64),height(5,0,-96),c)+9.1-4.8*c*(1-c))
    }
    return at(f,mix(first[1]+5.15,last[1]+2.43,f)-1.42*f*(1-f))
  }
  return {stage,z,style,first,last,anchor,at,floor,distance,ux,uz,yaw,cable}
}
export type Route = ReturnType<typeof routeFor>

/** The interaction prompt supplies assisted targeting. Cast into the physical
 * anchor socket, testing for range, terrain and intervening upright props. */
export function canCast(r:Route,start:Point) {
  if(Math.hypot(start[0]-r.first[0],start[1]-r.first[2])>6)return false
  const target=r.style==='zip'||r.style==='car'?r.cable(0):r.anchor
  const h0=height(r.stage,...start)+grip
  if(Math.hypot(target[0]-start[0],target[1]-h0,target[2]-start[1])>16)return false
  const blockers=obstacles(r.stage)
  for(let i=0;i<=24;i++){
    const f=i/24,x=mix(start[0],target[0],f),z=mix(start[1],target[2],f),y=mix(h0,target[1],f)
    const ground=height(r.stage,x,z)
    if(y<ground+.18||blockers.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.02&&y<ground+(o.kind==='rock'?o.r*2:8)))return false
  }
  return true
}

export class Traverse {
  readonly route:Route
  readonly approach:number
  angle:number
  angularVelocity=.52
  velocity=0
  vertical=0
  along=0
  y=0
  clock=0
  reserve=0
  progress=0
  missed=false
  phase:'approach'|'lift'|'swing'|'flight'|'slide'|'land'|'done'='approach'
  pos:V3
  pin:V3|null=null
  constructor(readonly initial:Travel,r:Route){
    this.route=r
    this.approach=Math.max(.16,Math.hypot(initial.start[0]-r.first[0],initial.start[1]-r.first[2])/5.2)
    this.pos=[initial.start[0],height(r.stage,...initial.start),initial.start[1]]
    this.angle=-Math.asin(r.distance/(2*lineLength))
  }
  advance(dt:number,pump:number,release:boolean){
    // Carry the remainder between frames. Every integration uses the same dt.
    this.reserve+=Math.min(dt,.1)
    while(this.reserve>=1/120&&this.phase!=='done'){
      this.step(1/120,pump,release)
      this.reserve-=1/120
    }
  }
  private step(dt:number,pump:number,release:boolean){
    const r=this.route
    this.clock+=dt
    if(this.phase==='approach'){
      const f=ease(this.clock/this.approach)
      const x=mix(this.initial.start[0],r.first[0],f),z=mix(this.initial.start[1],r.first[2],f)
      this.pos=[x,height(r.stage,x,z),z]
      if(f>=1){
        this.clock=0
        this.phase=r.style==='swing'||r.style==='zip'?'lift':'slide'
      }
      return
    }
    if(this.phase==='lift'){
      const f=ease(this.clock/.42)
      this.pin=r.style==='swing'?r.anchor:r.cable(0)
      const y=this.pin[1]-grip-(r.style==='zip'?.4:lineLength*Math.cos(this.angle))
      this.pos=r.at(0,mix(r.first[1],y,f))
      if(f>=1){
        this.phase=r.style==='swing'?'swing':'slide'
        this.clock=0
        this.velocity=3.1
      }
      return
    }
    if(this.phase==='swing'){
      // One rigid, massless rope with a damped pendulum at the harness.
      const drive=pump>0?1.7:pump<0?-.85:0
      this.angularVelocity+=dt*((-9.81*Math.sin(this.angle)+drive)/lineLength-.075*this.angularVelocity)
      this.angle+=this.angularVelocity*dt
      this.along=r.distance*.5+lineLength*Math.sin(this.angle)
      this.y=r.anchor[1]-grip-lineLength*Math.cos(this.angle)
      this.pos=r.at(this.along/r.distance,this.y)
      if(this.angle>=.217||(release&&this.angle>-.30)){
        this.pin=null
        this.velocity=this.angularVelocity*lineLength*Math.cos(this.angle)
        this.vertical=this.angularVelocity*lineLength*Math.sin(this.angle)
        this.phase='flight'
      }
      return
    }
    if(this.phase==='flight'){
      this.vertical-=9.81*dt
      this.along+=this.velocity*dt
      this.y+=this.vertical*dt
      const f=this.along/r.distance
      const base=r.floor(f)[1]
      this.pos=r.at(f,Math.max(this.y,base))
      if(this.y<=base){
        // Land on the receiving deck or scramble back to the near lip.
        this.missed=f<.68
        this.phase='land';this.clock=0
      }
      return
    }
    if(this.phase==='land'){
      const end=this.missed?0:1
      const f=mix(this.along/r.distance,Math.max(this.missed?0:this.along/r.distance,end),ease(this.clock/(this.missed?.95:.44)))
      this.pos=r.floor(f)
      if(Math.abs(f-end)<.002||(!this.missed&&f>=1))this.phase='done'
      return
    }
    if(r.style==='zip'){
      // The tangent of the quadratic sag changes the gravitational component.
      const slope=(r.first[1]+5.15-r.last[1]-2.43+1.42*(1-2*this.progress))/r.distance
      this.velocity+=dt*(9.81*slope/Math.hypot(1,slope)-this.velocity*.07)
      this.progress=clamp(this.progress+dt*this.velocity/r.distance)
      this.pin=r.cable(this.progress)
      this.pos=r.at(this.progress,this.pin[1]-grip-.4)
    } else if(r.style==='car'){
      this.progress=ease(this.clock/2.7)
      const f=this.progress
      this.pin=r.cable(f)
      this.pos=r.at(f,mix(r.first[1],r.last[1],f)+Math.sin(f*Math.PI)*2.05+.09)
    } else {
      this.progress=ease(this.clock/(r.style==='climb'?1.75:2.23))
      const f=this.progress
      this.pos=r.floor(f)
      this.pos[1]+=Math.sin(f*Math.PI)*(r.style==='climb'?.1:.28)
      this.pin=r.anchor
    }
    if(this.progress>=1){this.pin=null;this.pos=r.last;this.phase='done'}
  }
}
export const motions=new WeakMap<Travel,Traverse>()
const routes = new Map<number,Route[]>()
export function routesFor(stage:number){
  const cached=routes.get(stage)
  if(cached)return cached
  const list=chapters[stage].steps.filter(step=>step.mode==='grapple'||step.mode==='climb').map(step=>routeFor(stage,step.z,step.mode!))
  routes.set(stage,list)
  return list
}
export const underRoof=(stage:number,x:number,z:number)=>stage===5&&x<-1.6&&x>-4.6&&z<-32&&z>-51
export function stoneSources(stage:number){
  if(![0,5,6].includes(stage))return []
  return Array.from({length:stage===0?4:8},(_,i)=>{
    const z=(stage===0?-38:stage===5?-35:-72)-i*2.2
    const side=stage===0?-1:stage===5?1:i%2?1:-1
    const x=trail(stage,z)+side*7.6
    const y=7.8+(i%3)*.6+height(stage,trail(stage,z),z)-height(stage,x,z)
    return {x,y,z,side,scale:.54+.13*(i%3)}
  })
}
export function supports(r:Route){
  if(r.style==='swing')return [{center:r.anchor,f:.5,w:r.stage===4?3.8:4.9}]
  if(r.style==='rappel')return [{center:r.anchor,f:0,w:2.6}]
  if(r.style==='zip')return [0,1].map(f=>({center:r.cable(f),f,w:2.9}))
  return []
}
const collision=new Map<number,{x:number,z:number,r:number}[]>()
export function posts(stage:number){
  const cached=collision.get(stage)
  if(cached)return cached
  const list=routesFor(stage).flatMap(route=>supports(route).flatMap(p=>[-1,1].map(sign=>{
    const [x,,z]=route.floor(p.f,sign*p.w)
    return {x,z,r:.24}
  })))
  for(const h of stoneSources(stage))list.push({x:h.x+h.side*.95,z:h.z,r:1.44})
  collision.set(stage,list)
  return list
}
