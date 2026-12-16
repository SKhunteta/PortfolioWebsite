import {siteX,siteZ} from './quay.js'
import {Vector3,Sphere} from './three.js'
import {upper} from './premises.js'
import {lotFrame} from './plots.js'
import {N,adjacent} from './architecture.js'
import {layerFrame,layerBay,moduleBounds} from './layerTransform.js'
import {moduleBlocks} from './modulePlots.js'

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

export function residentialLevels(p){
 const levels=[]
 for(let i=upper(p);i<p.h;i++){
  const l=p.plan?.layers?.[i]
  if(!l||l.kind==='rooms'||l.kind==='cottages')levels.push(i+1)
 }
 return levels
}

// Preserve the actual center line and outward normal of every selectable
// window. On a curved wall, adjacent windows have different view directions.
function layerBays(p,l,side){
 const frame=layerFrame(p,l),entries=[]
 let frontOnly=false
 const add=(pane,corner)=>{
  const a=frame.a+side*PI/2,x=pane.x-frame.x,z=pane.z-frame.z
  entries.push({pane,corner,u:cos(a)*x-sin(a)*z,v:sin(a)*x+cos(a)*z})
 }
 if(l.kind==='rooms'){
  for(let i=0;i<N*N;i++){
   if(!l.cells[i]||l.cells[adjacent(i,side)])continue
   add(layerBay(p,l,i,side,frame),!l.cells[adjacent(i,(side+1)%4)])
  }
 }else if(l.kind==='cottages'){
  const blocks=moduleBlocks(l,frame)
  frontOnly=blocks.every(b=>b.walk||!b.detail)
  for(const {u,v,nx,nz,w,d,detail,walk} of blocks){
   if(walk||!detail&&side!==0)continue
   const {front,back,face,width}=moduleBounds(w,d,true)
   const [dx,dz,length]=detail?[
    [width*.123,face,width*.56],[width/2+.018,(front+back)/2,(front-back)*.86],
    [0,back-.02,width*.76],[-width/2-.018,(front+back)/2,(front-back)*.86]
   ][side]:[0,d*.405,w*.74]
   const [x,z]=frame.point((u+nx/2-3)*frame.w/N+dx,(v+nz/2-3)*frame.d/N+dz)
   add({x,z,a:frame.a+side*PI/2,width:length},detail)
  }
 }
 entries.sort((a,b)=>a.u-b.u||b.v-a.v)
 if(entries.length){
  const seat=entries[max(0,entries.length-2)]
  seat.cat=true
  if(frontOnly)seat.frontOnly=true
 }
 return entries
}

function pickLayerWindow(p,site,level,index,point,angle){
 const {x,z,a}=envelope(p,site,0)
 const u=cos(a)*(point.x-x)-sin(a)*(point.z-z)
 const v=sin(a)*(point.x-x)+cos(a)*(point.z-z)
 let best=Infinity,hit=null
 for(let side=0;side<4;side++){
  for(const [bay,{pane}] of apartmentBays(p,site,level,side).entries()){
   const dx=u-pane.x,dz=v-pane.z
   const across=max(0,abs(dx*cos(pane.a)-dz*sin(pane.a))-pane.width/2)
   const depth=dx*sin(pane.a)+dz*cos(pane.a)
   const score=across**2+depth**2+2*(1-cos(a+pane.a-angle))
   if(score<best){
    best=score
    hit={index,p,level,side,bay}
   }
  }
 }
 return hit
}

// Each exposed window bay identifies a viewpoint, not a new housing lease.
// A custom floor may have two different depths in the same column.
export function apartmentBays(p,site,level,side){
 if(p.plan?.layers){
  const l=p.plan.layers[level-1]
  return l&&level>upper(p)?layerBays(p,l,side):[]
 }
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
export function pickFacade(ray,world,mem,panes,leaves,plots,coords,tolerance=0){
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),point=new Vector3(),sphere=new Sphere()
 let depth=Infinity,hit=null,surface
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
    // A cottage has a narrow vertical strip over the middle of its
    // front window. Keep the glass selectable on either side and on it.
    const layer=building?.plan?.layers?.[floor((point.y-4.2)/3.18)]
    if(layer?.kind==='cottages'&&abs(a.y-c.y)>1&&Math.hypot(a.x-b.x,a.z-b.z)<.065)continue
    if(building?.style===3&&!building.plan&&point.y>4.28&&point.y<4.2+3.18*building.h&&
      abs(a.y-c.y)>3&&Math.hypot(a.x-b.x,a.z-b.z)<.3)continue
   }
   depth=distance
   surface=mesh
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
   if(p.plan?.layers){
    hit=pickLayerWindow(p,site,level,index,point,angle)
    continue
   }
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
 if(hit||!tolerance||!surface||depth>55)return hit
 // A fingertip can land on the trim. Only consider edges of panes and
 // signs on this same building, preserving the wider wall for editing.
 const index=coords?surface.site:surface.plot
 if(index==null||surface.construction&&surface.count!==surface.n)return null
 const data=new Float32Array(mem,surface.p,20*(surface.count??surface.n))
 let best=tolerance*tolerance,target=null
 const edge=(u,v)=>{
  const gap=ray.distanceSqToSegment(u,v,undefined,point)
  const distance=ray.origin.distanceToSquared(point)
  if(distance<.005||gap>=best*distance)return
  best=gap/distance
  // Step just inside the triangle so a shared edge cannot select the wall.
  target=point.clone().multiplyScalar(.997).addScaledVector(a,.001).addScaledVector(b,.001).addScaledVector(c,.001)
 }
 for(let j=0;j<data.length;j+=20){
  if(!surface.leases?.has(j/20)&&!(data[j+18]===2&&panes.includes(data[j+19])))continue
  a.fromArray(data,j);b.fromArray(data,j+5);c.fromArray(data,j+10)
  edge(a,b);edge(b,c);edge(c,a)
 }
 if(!target)return null
 // One exact check against the full scene keeps obstructions authoritative.
 const nearby=pickFacade(ray.clone().lookAt(target),world,mem,panes,leaves,plots,coords)
 return nearby?.index===index?nearby:null
}
