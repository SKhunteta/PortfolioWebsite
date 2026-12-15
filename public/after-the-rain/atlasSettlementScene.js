import * as T from './three.js'
import {settlementBuildings} from './atlasSettlementModel.js'

// All structures join Longwater's existing tile batches. Dispose textured
// signs through the same path as the trailhead boards when this tile leaves.
export function villageScene(p,y,group,box,near,winter){
 const n=p.village.population
 function sign(x,h,z,w,title,line){
  if(!near)return
  const c=document.createElement('canvas')
  c.width=768;c.height=192
  const ctx=c.getContext('2d')
  ctx.fillStyle=n?'#153d3b':'#504339';ctx.fillRect(0,0,768,192)
  ctx.strokeStyle=ctx.fillStyle='#ffebbc';ctx.lineWidth=4;ctx.strokeRect(7,7,754,178)
  ctx.textAlign='center';ctx.font='62px Georgia';ctx.fillText(title,384,line?92:115,716)
  if(line){ctx.font='32px Arial';ctx.fillText(line,384,149,716)}
  const texture=new T.CanvasTexture(c)
  texture.colorSpace=T.SRGBColorSpace
  const board=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:texture}))
  board.position.set(p.x+x,y+h,p.z+z)
  board.userData.sign=true
  group.add(board)
 }
 const wood=0x725342,trim=n?0xf2dfbd:0x91826f
 box(0,.035,0,5,.12,48,0x8d8274)
 for(const b of settlementBuildings(p)){
  const x=b.x-p.x,z=b.z-p.z,h=b.h
  box(x,h/2-.38,z,b.w,h+.76,b.d,b.color)
  for(const side of [-1,1]){
   box(x+1.94*side,h+.78,z,4.5,.35,7.2,winter?0xe4edf1:0x394c4a,-side*.44)
   if(!near)continue
   for(const floor of h>4?[1.7,4.7]:[1.7]){
    box(x+2*side,floor,z+3.05,1.75,1.65,.17,trim)
    box(x+2*side,floor,z+3.15,1.48,1.38,.07,n?0xffcc81:wood)
    box(x+2*side,floor,z+3.22,.09,1.4,.05,trim)
    if(!n)box(x+2*side,floor,z+3.26,2,.26,.07,wood,side*.51)
   }
   box(x+3.42*side,h/2,z+3.03,.18,h,.2,trim)
   const wall=x-3.5*side
   for(const dz of [-1.25,1.25]){
    box(wall,1.95,z+dz,.15,1.65,1.9,trim)
    box(wall-.1*side,1.95,z+dz,.12,1.4,1.65,n?0xd8a869:wood)
    box(wall-.18*side,1.95,z+dz,.08,1.4,.12,trim)
    box(wall-.18*side,2.17,z+dz,.08,.1,1.65,trim)
    box(wall-.12*side,1.1,z+dz,.5,.19,2,wood)
   }
   box(wall,h-.15,z,.25,.3,6.95,trim)
  }
  if(!near)continue
  box(x+2.2,h+1.1,z-1.4,.65,2.8,.85,0x523931)
  box(x,1.3,z+3.1,1.45,2.6,.16,trim)
  box(x,1.24,z+3.19,1.18,2.44,.11,0x26433e)
  box(x+.42,1.18,z+3.26,.1,.1,.1,0xd6aa5e)
  box(x,.12,z+4.2,7.3,.24,2.1,wood)
  box(x/2,.055,z+4.2,8.6,.12,1.75,0xb09571)
  if(b.label){
   box(x,2.72,z+3.76,6.6,.19,1.9,b.label==='School'?0x343c44:0xbc6c34)
   sign(x,3.38,z+3.24,4,b.label)
  }
 }
 if(!near)return
 for(const dx of [2.48,5.22])box(dx,1.02,15,.15,2.04,.15,wood)
 box(3.85,1.65,15,3.31,.96,.15,wood)
 sign(3.85,1.65,15.1,3.2,p.name,n?'POP. '+n+'    •    EST. DAY '+p.village.founded:'FORMER SETTLEMENT')
 for(const z of [-13,-2,9]){
  box(-2.68,1.6,z,.16,3.2,.16,wood)
  box(-2.68,3.3,z,.35,.42,.35,n?0xffcf78:wood)
  box(-2.68,3.58,z,.53,.12,.53,0x263537)
 }
}

// One instanced batch for the nearest village. The settlement census, time
// of day and route along the common lane determine how many walkers appear.
export function villageWalkers(scene,cube,material){
 const mesh=new T.InstancedMesh(cube,material,8*10)
 mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const t=new T.Object3D(),tint=new T.Color()
 function part(x,y,z,w,h,d,color,pitch=0){
  t.position.set(x,y,z);t.scale.set(w,h,d);t.rotation.x=pitch;t.updateMatrix()
  mesh.setMatrixAt(mesh.count,t.matrix)
  mesh.setColorAt(mesh.count++,tint.set(color))
 }
 function draw(p,y,time,hour){
  mesh.visible=!!p&&hour>=360&&hour<1320
  if(!mesh.visible)return
  mesh.position.set(p.x,y+.1,p.z);mesh.count=0
  const count=Math.min(8,Math.ceil(p.village.population/4))
  for(let i=0;i<count;i++){
   const t=(time*(1.1+i*.05)+i*17)%80,dir=t<40?1:-1
   const x=dir*(.78+i%3*.45),z=20-Math.abs(40-t)
   const gait=Math.sin(t*5)*.39,coat=[0xdf9b29,0x41687e,0x8e4339,0x678666][i%4]
   part(x,1.07,z,.48,.7,.34,coat)
   part(x,1.53,z,.32,.36,.33,[0xb97852,0x895b44,0xe8b789][i%3])
   part(x,1.74,z,.39,.17,.43,coat)
   part(x,1.48,z-dir*.19,.37,.37,.15,coat)
   for(const side of [-1,1]){
    part(x+side*.12,.42,z+gait*side*.37,.18,.76,.21,0x283a46,side*-gait)
    part(x+side*.12,.1,z+gait*side*.74+dir*.055,.19,.18,.33,0x312926)
    part(x+side*.3,1.07,z-gait*side*.3,.15,.68,.22,coat,side*gait)
   }
  }
  mesh.instanceMatrix.needsUpdate=true
  mesh.instanceColor.needsUpdate=true
 }
 return {draw,dispose:()=>mesh.dispose()}
}

// Perspective projection for the existing 480 × 280 software terrain view.
// Clip crossing faces at the eye so buildings stay solid while walking by.
export function paintVillage(g,town,p,yaw,base,horizon){
 const sin=Math.sin(yaw),cos=Math.cos(yaw)
 const depth=a=>(a.x-p.x)*sin-(a.z-p.z)*cos
 function face(color,points){
  const vs=points.map(([x,y,z])=>[(x-p.x)*cos+(z-p.z)*sin,base-y,(x-p.x)*sin-(z-p.z)*cos])
  if(vs.every(q=>q[2]<.2))return
  g.beginPath()
  const project=([x,y,d])=>g.lineTo(240+x*310/d,horizon+y*310/d)
  let prev=vs.at(-1)
  for(const v of vs){
   if((v[2]<.2)!==(prev[2]<.2)){
    const t=(.2-prev[2])/(v[2]-prev[2])
    project([prev[0]+t*(v[0]-prev[0]),prev[1]+t*(v[1]-prev[1]),.2])
   }
   if(v[2]>=.2)project(v)
   prev=v
  }
  g.fillStyle=color;g.fill()
 }
 const {x:u,z:v}=town
 face('#978575',[[u-2.5,.1,v-24],[u+2.5,.1,v-24],[u+2.5,.1,v+24],[u-2.5,.1,v+24]])
 const buildings=settlementBuildings(town).sort((a,b)=>depth(b)-depth(a))
 for(const b of buildings){
  const {x,z,w,d,h}=b
  if(depth(b)<-5)continue
  const window=town.village.population?'#ffd898':'#514635'
  for(const side of [1,-1]){
   const l=x-w/2,r=x+w/2,a=z-d/2,c=z+d/2
   const edge=z+side*d/2,wall=x+side*w/2
   if((p.z-edge)*side>0){
    face(b.color,[[l,-1,edge],[r,-1,edge],[r,h,edge],[x,h+1.6,edge],[l,h,edge]])
    face('#3e3833',[[x-.6,0,edge],[x+.6,0,edge],[x+.6,2.4,edge],[x-.6,2.4,edge]])
    for(const i of [x-2,x+2])face(window,[[i-.7,1,edge],[i+.7,1,edge],[i+.7,2.4,edge],[i-.7,2.4,edge]])
   }
   if((p.x-wall)*side>0){
    face(b.color,[[wall,-1,a],[wall,-1,c],[wall,h,c],[wall,h,a]])
    face('#08151534',[[wall,-1,a],[wall,-1,c],[wall,h,c],[wall,h,a]])
    for(const i of [z-1.3,z+1.3])face(window,[[wall,1,i-.75],[wall,1,i+.75],[wall,2.4,i+.75],[wall,2.4,i-.75]])
   }
   if((p.x-wall)*side>0||base>h)face('#36484a',[[wall,h,a],[x,h+1.6,a],[x,h+1.6,c],[wall,h,c]])
  }
 }
}
