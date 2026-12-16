import {layerArea,layerFrame,layerPolygon,shapes} from './layerTransform.js'
import {validGround} from './layerGround.js'
import {validLink} from './buildingLinks.js'

// Upper floors use the same back-to-street row order as the classic desk.
// Zero is air. Values 1–16 encode all four finishes × four glazing styles.
const side=6,bays=side*side
export const layerKinds=['rooms','cottages','deck','greenhouse','shops','bridge','canopy']
export const layerShapes=Object.keys(shapes)
export const cellCode=(mat,glazing)=>1+mat*4+glazing
export const material=code=>(code-1)>>2
export const glass=code=>(code-1)&3
export const newLayer=(code=0)=>({
 cells:Array(bays).fill(code),angle:0,x:0,z:0,kind:'rooms',shape:'square',slope:0
})
export const layerCounts=plan=>plan.layers.map(l=>l.cells.filter(Boolean).length)

// All public floor numbers are one-based. Cell indices are zero-based.
export function floorCells(plan,level){
 if(plan.layers)return plan.layers[level-1]?.cells||Array(bays).fill(0)
 return plan.cells.map(([top,m,g,base])=>level>base&&level<=top?cellCode(m,g):0)
}

export function toLayers(plan){
 if(plan.layers)return structuredClone(plan)
 const count=Math.max(1,...plan.cells.map(c=>c[0]))
 return syncLayers({...plan,layers:Array.from({length:count},(_,i)=>({
  ...newLayer(),cells:floorCells(plan,i+1)
 }))})
}

// An envelope is retained for old plan readers. Never use it to count area
// or to decide whether a particular room, window or bridge actually exists.
function projectLayers(layers){
 const cells=Array.from({length:bays},()=>[0,0,0,0])
 layers.forEach((l,index)=>l.cells.forEach((code,i)=>{
  if(code)cells[i]=[index+1,material(code),glass(code),cells[i][0]?cells[i][3]:index]
 }))
 return cells
}
export function syncLayers(plan){
 plan.cells=projectLayers(plan.layers)
 return plan
}

// Inclusive 3D cut, independent of drag direction and limited to this parcel.
export function cutRange(plan,first,last,start,end=start){
 const x0=Math.min(start%side,end%side),x1=Math.max(start%side,end%side)
 const z0=Math.floor(Math.min(start,end)/side),z1=Math.floor(Math.max(start,end)/side)
 if(![first,last,start,end].every(Number.isInteger)||z0<0||z1>=side)return plan
 for(let n=Math.max(1,Math.min(first,last));n<=Math.min(plan.layers.length,Math.max(first,last));n++){
  for(let z=z0;z<=z1;z++)plan.layers[n-1].cells.fill(0,z*side+x0,z*side+x1+1)
 }
 return syncLayers(plan)
}

// Two convex bay footprints support one another only if their interiors
// overlap. Edge contact alone between consecutive floors isn't support.
function separated(a,b){
 for(let j=0;j<a.length;j++){
  const [x,z]=a[j],[u,v]=a[(j+1)%a.length]
  const dx=v-z,dz=x-u
  if(dx*dx+dz*dz<1e-14)continue
  let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity
  for(const [i,k] of a){
   const q=i*dx+k*dz
   low=Math.min(low,q);high=Math.max(high,q)
  }
  for(const [i,k] of b){
   const q=i*dx+k*dz
   left=Math.min(left,q);right=Math.max(right,q)
  }
  if(high<=left+1e-7||right<=low+1e-7)return true
 }
 return false
}
function footprint(p,l){
 const f=layerFrame(p,l)
 return l.cells.map((code,i)=>{
  if(!code)return null
  const polygon=layerPolygon(p,l,i,f)
  if(!polygon.length)return null
  const x=polygon.map(pt=>pt[0]),z=polygon.map(pt=>pt[1])
  return {polygon,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)}
 })
}
function overlap(a,b){
 return a.x0<b.x1&&b.x0<a.x1&&a.z0<b.z1&&b.z0<a.z1&&
  !separated(a.polygon,b.polygon)&&!separated(b.polygon,a.polygon)
}
// Face-sharing bays form a single mass. A bridge may project sideways
// or suspend a wing below it, provided the entire mass connects to the
// first slab. An open ground-floor colonnade can support that slab.
export function floatingCells(plan,p={w:17,d:14}){
 const root=new Uint16Array(plan.layers.length*bays)
 function find(i){
  while(root[i]!==i){
   root[i]=root[root[i]]
   i=root[i]
  }
  return i
 }
 function join(a,b){
  a=find(a);b=find(b)
  root[Math.max(a,b)]=Math.min(a,b)
 }
 let below
 for(const [j,l] of plan.layers.entries()){
  const base=j*bays,prior=plan.layers[j-1]
  // Untransformed cells align exactly. With offsets or turns the fit
  // scale also depends on the occupied footprint of each floor.
  const aligned=!j||((l.size??1)===(prior.size??1)&&!l.angle&&!prior.angle&&!l.x&&!prior.x&&!l.z&&!prior.z&&
   (l.kind==='rooms'?l.shape:'square')===(prior.kind==='rooms'?prior.shape:'square'))
  const current=aligned?null:footprint(p,l)
  if(!aligned&&!below)below=footprint(p,prior)
  for(let i=0;i<bays;i++){
   if(!l.cells[i])continue
   const id=base+i
   root[id]=id
   if(i%side&&l.cells[i-1])join(id,id-1)
   if(i>=side&&l.cells[i-side])join(id,id-side)
   if(j&&aligned&&prior.cells[i])join(id,id-bays)
  }
  // Test just enough polygon pairs to join distinct masses. Most floors
  // are connected horizontally, so a single overlap can support a slab.
  if(!aligned)for(let i=0;i<bays;i++){
   if(!current[i])continue
   for(let k=0;k<bays;k++){
    if(!below[k]||find(base+i)===find(base-bays+k))continue
    if(overlap(current[i],below[k]))join(base+i,base-bays+k)
   }
  }
  below=current
 }
 const floating=new Set()
 plan.layers.forEach((l,j)=>l.cells.forEach((code,i)=>{
  const id=j*bays+i
  if(code&&find(id)>=bays)floating.add(id)
 }))
 return floating
}
const between=(n,min,max)=>Number.isFinite(n)&&min<=n&&n<=max
const layerKeys=[...Object.keys(newLayer()),'size']
const planKeys=['layers','trim','cells','ground','link']
function validLayer(l){
 if(!l||!Array.isArray(l.cells)||l.cells.length!==bays||!l.cells.some(Boolean)||
   !layerKinds.includes(l.kind)||!layerShapes.includes(l.shape)||
   !between(l.x,-6,6)||!between(l.z,-6,6)||!between(l.angle,-360,360)||!between(l.slope,0,3)||
   ('size' in l&&!between(l.size,.5,1)))return false
 for(const code of l.cells)if(!Number.isInteger(code)||code<0||code>16)return false
 return Object.keys(l).every(key=>layerKeys.includes(key))
}
export function validLayers(plan,h,p){
 // A portable sketch may omit its original site. When a site is supplied,
 // validate it even on the fast path for unrotated, aligned floors.
 if(p!==undefined&&(!Number.isFinite(p?.w)||p.w<=0||!Number.isFinite(p?.d)||p.d<=0))return false
 if(!plan||!Array.isArray(plan.cells)||plan.cells.length!==bays||!Object.keys(plan).every(key=>planKeys.includes(key)))return false
 if(!Array.isArray(plan.layers)||plan.layers.length<1||plan.layers.length>24||plan.layers.length!==h)return false
 for(const l of plan.layers)if(!validLayer(l))return false
 if(plan.ground!==undefined&&!validGround(plan.ground))return false
 // A rebuilt neighbor may close a route, but its own landing must exist.
 if(plan.link!==undefined&&(!validLink(plan.link)||plan.link.level>h))return false
 const projected=projectLayers(plan.layers)
 return projected.every((cell,i)=>Array.isArray(plan.cells[i])&&plan.cells[i].length===4&&
  cell.every((v,k)=>v===plan.cells[i][k]))&&!floatingCells(plan,p).size
}

function turnGrid(values){
 return values.map((_,i)=>values[(side-1-i%side)*side+Math.floor(i/side)])
}
export function turnLayers(plan){
 const layers=plan.layers.map(l=>({...l,cells:turnGrid(l.cells),x:-l.z||0,z:l.x}))
 const next={...plan,layers}
 if(plan.ground)next.ground=turnGrid(plan.ground)
 if(plan.link)next.link={...plan.link}
 return syncLayers(next)
}

export function occupiedFloorArea(p,level){
 const l=p.plan.layers[level-1]
 return !l||l.kind==='deck'||l.kind==='canopy'?0:layerArea(p,l)
}
