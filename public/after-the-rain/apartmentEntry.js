import {siteX,siteZ} from './quay.js'
import {Vector3,Sphere} from './three.js'
import {upper} from './premises.js'
import {lotFrame} from './plots.js'
import {N,adjacent} from './architecture.js'

const {cos,sin,PI,abs,round,max,min,floor}=Math

// All apartment coordinates refer to the rendered envelope, including the
// setback in Alderton and the scaled, rotated footprint of regional plots.
export function envelope(p,site,side){
 let a=site?site.angle:p.r*PI/2
 let w=p.w,d=p.d,x,z,bays=p.bays||6
 if(site){
  x=siteX(site,p);z=siteZ(site,p)
 }else{
  const frame=lotFrame(p)
  w=frame.width*frame.scaleX;d=frame.depth*frame.scaleZ
  x=p.x-sin(a)*frame.center*frame.scaleZ
  z=p.z-cos(a)*frame.center*frame.scaleZ
  bays=min(7,max(3,round(frame.width/3)))
 }
 if(side%2)[w,d]=[d,w]
 a+=side*PI/2
 return {a,x,z,w,d,bays:side%2?max(3,bays-1):bays}
}

// Each exposed window bay identifies a viewpoint, not a new housing lease.
// A custom floor may have two different depths in the same column.
export function apartmentBays(p,site,level,side){
 const {w,d,bays}=envelope(p,site,side)
 if(!p.plan)return Array.from({length:bays},(_,i)=>({
  u:w*((i+.5)/bays-.5),v:d/2,corner:i===bays-1,cat:i===bays-2
 }))
 const open=i=>{
  const cell=p.plan.cells[i]
  return !cell||cell[0]<level||cell[3]>=level
 }
 const entries=[]
 for(let i=0;i<N*N;i++){
  if(open(i)||!open(adjacent(i,side)))continue
  let x=i%N,z=floor(i/N)
  for(let j=0;j<side;j++)[x,z]=[N-1-z,x]
  entries.push({u:w*((x+.5)/N-.5),v:d*((z+1)/N-.5),corner:open(adjacent(i,(side+1)%4))})
 }
 entries.sort((a,b)=>a.u-b.u||b.v-a.v)
 if(entries.length)entries[max(0,entries.length-2)].cat=true
 return entries
}

// Read the closest painted surface on tap. Use the full mesh even if a
// simplified version was drawn, so roofs and setbacks still occlude glazing.
export function pickFacade(ray,world,mem,panes,leaves,plots,coords){
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),point=new Vector3(),sphere=new Sphere()
 let depth=Infinity,hit=null
 for(const mesh of world){
  sphere.center.set(mesh.cx,mesh.cy,mesh.cz);sphere.radius=mesh.rad
  if(!ray.intersectsSphere(sphere)||ray.origin.distanceTo(sphere.center)-mesh.rad>depth)continue
  const data=new Float32Array(mem,mesh.p,20*(mesh.count??mesh.n))
  const index=coords?mesh.site:mesh.plot
  for(let j=0;j<data.length;j+=20){
   const texture=data[j+19]
   if(leaves.includes(texture))continue
   a.fromArray(data,j);b.fromArray(data,j+5);c.fromArray(data,j+10)
   if(!ray.intersectTriangle(a,b,c,false,point))continue
   const distance=ray.origin.distanceTo(point)
   if(distance<=.07||distance>=depth)continue
   const glass=data[j+18]===2&&panes.includes(texture)
   // Thin glazing bars can cover the middle of a tappable window.
   if(index!=null&&!glass){
    if(mesh.seats?.some(s=>abs(point.y-s.y-.835)<1.17&&Math.hypot(point.x-s.x,point.z-s.z)<.06))continue
    const building=plots[index]
    if(building?.style===3&&!building.plan&&point.y>4.28&&point.y<4.2+3.18*building.h&&
      abs(a.y-c.y)>3&&Math.hypot(a.x-b.x,a.z-b.z)<.3)continue
   }
   depth=distance
   hit=null
   if(index==null||mesh.construction&&mesh.count!==mesh.n)continue
   const lease=mesh.leases?.get(j/20)
   if(lease!=null){hit={index,lease};continue}
   if(!glass)continue
   const p=plots[index],site=coords?.[index]
   if(!p||p.style>=4)continue
   const level=1+floor((point.y-4.2-(site?0:.074))/3.18)
   if(level<=upper(p)||level>p.h)continue
   // The first edge of either wall triangle runs along the facade.
   let angle=Math.atan2(a.z-b.z,b.x-a.x)
   if(sin(angle)*ray.direction.x+cos(angle)*ray.direction.z>0)angle+=PI
   const side=(round((angle-(site?site.angle:p.r*PI/2))*2/PI)+8)%4
   const {x,z,a:rotation}=envelope(p,site,side)
   const u=cos(rotation)*(point.x-x)-sin(rotation)*(point.z-z)
   const v=sin(rotation)*(point.x-x)+cos(rotation)*(point.z-z)
   const bays=apartmentBays(p,site,level,side)
   const score=e=>(e.u-u)**2+(e.v-v)**2
   if(bays.length){
    const bay=bays.reduce((best,e,i)=>score(e)<score(bays[best])?i:best,0)
    hit={index,p,level,side,bay}
   }
  }
 }
 return hit
}
