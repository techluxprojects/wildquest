import type { Point } from './campaign'
import { chapter, game, waypoint } from './story'

export const isCage=(prop:string)=>prop==='cub'||prop.startsWith('cage_')
export function openFor(index:number){
  const s=game.save
  if(index>=s.step)return -1
  return index===s.step-1?game.time-game.eventAt:99
}
// Gates slide sideways. Widen the collision opening along with the animation.
export function resolveEnclosures(x:number,z:number):Point {
  const s=game.save
  const radius=.29
  const push=(cx:number,cz:number,w:number,d:number)=>{
    const dx=x-cx,dz=z-cz,px=w+radius-Math.abs(dx),pz=d+radius-Math.abs(dz)
    if(px<=0||pz<=0)return
    if(px<pz)x+=Math.sign(dx||1)*px
    else z+=Math.sign(dz||1)*pz
  }
  chapter().steps.forEach((st,i)=>{
    if(!isCage(st.prop))return
    const [px,pz]=waypoint(i)
    if(Math.abs(z-pz)>2)return
    const t=openFor(i)
    const gap=doorTravel(t)
    for(const side of [-1,1]){
      push(px+side*1.31,pz,.077,1.21)
      // Keep the rear closed until the animal has cleared the front.
      push(px+side*gap,pz+side*1.21,1.31,.052)
    }
  })
  return [x,z]
}
export function doorTravel(t:number){
  const f=Math.min(1,Math.max(0,(t-.12)/.74))
  return f*f*(3-2*f)*2.74
}
