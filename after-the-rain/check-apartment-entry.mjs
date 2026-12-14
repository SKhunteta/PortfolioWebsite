import assert from 'node:assert/strict'
import {Ray,Vector3} from '../public/after-the-rain/three.js'
import {apartmentBays,envelope,pickApartment} from '../public/after-the-rain/apartmentEntry.js'
import {apartment} from '../public/after-the-rain/apartment.js'
import {makePlan} from '../public/after-the-rain/architecture.js'
import {preset} from '../public/after-the-rain/plots.js'

const site={id:0,x:19,z:-15,angle:-Math.PI/2}
const plot={...preset(1),x:36,z:-48,w:17,d:14,bays:5,set:1,h:6,offices:1}
function tap(p,site,level,side,bay,blocked=false){
 const unit=apartmentBays(p,site,level,side)[bay]
 const {a,x,z}=envelope(p,site,side)
 const point=(u,y,v)=>new Vector3(x+u*Math.cos(a)+v*Math.sin(a),y,z+v*Math.cos(a)-u*Math.sin(a))
 const y=4.2+(site?0:.074)+3.18*(level-1)+1.6
 const center=point(unit.u,y,unit.v)
 const eye=point(unit.u,y-.2,unit.v+3)
 const ray=new Ray(eye,center.clone().sub(eye).normalize())
 const data=new Float32Array(80)
 const mesh=(offset,v,texture)=>{
  const vertex=(i,h)=>[...point(unit.u+i,y+h,v).toArray(),0,0]
  const TL=vertex(-.6,1),TR=vertex(.6,1),BR=vertex(.6,-1),BL=vertex(-.6,-1)
  data.set([...TL,...TR,...BR,255,255,255,2,texture,...BR,...BL,...TL,255,255,255,2,texture],offset)
  return {p:offset*4,n:2,cx:center.x,cy:y,cz:center.z,rad:3}
 }
 const world=[{...mesh(0,unit.v+.05,7),site:0,plot:0}]
 if(blocked)world.push(mesh(40,unit.v+1,3))
 return pickApartment(ray,world,data.buffer,[7],[],[p],site?[site]:null)
}
for(const address of [site,null])for(let r=0;r<4;r++)for(let side=0;side<4;side++){
 const p={...plot,r}
 const bays=apartmentBays(p,address,3,side)
 for(const [i,unit] of bays.entries()){
  const hit=tap(p,address,3,side,i)
  assert.deepEqual([hit.index,hit.level,hit.side,hit.bay],[0,3,side,i])
  const room=apartment(p,address,3,side,2,unit)
  const [x,z]=room.world(0,room.Z),frame=envelope(p,address,side)
  assert.ok(Math.abs((x-frame.x)*Math.sin(frame.a)+(z-frame.z)*Math.cos(frame.a)-unit.v)<1e-5)
 }
 assert.equal(tap(p,address,1,side,0),null)
 assert.equal(tap(p,address,3,side,0,true),null)
}
const custom={...plot,plan:makePlan(plot)}
custom.plan.cells[32][0]=2
const bays=apartmentBays(custom,site,4,0)
assert.ok(bays[2].v<bays[1].v)
assert.equal(tap(custom,site,4,0,2).bay,2)
console.log('Window picking, regional rotations, setbacks, office exclusions and occlusion passed')
