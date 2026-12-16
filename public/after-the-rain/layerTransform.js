// All dimensions here are in local metres before translating the lot into town.
// Keep this module independent of the renderer so that housing, support, links
// and the camera all see exactly the same corners, including curved facades.
export const shapes={square:'Straight sides',curve:'Round',diagonal:'Chamfered'}
const N=6,stride=N+1
const {max,min,abs,cos,sin,PI,sqrt}=Math

// Warp shared grid vertices, not individual cells. This gives a continuous
// perimeter even when an inside bay has been cut out of a round floor.
const grids=Object.fromEntries(Object.keys(shapes).map(shape=>[shape,
 Array.from({length:stride**2},(_,i)=>{
  const x=(i%stride)*2/N-1,z=Math.floor(i/stride)*2/N-1
  if(shape==='curve')return [x*sqrt(1-z*z/2),z*sqrt(1-x*x/2)]
  if(shape==='diagonal'){
   // Each corner removes 1.5 bays on both adjoining sides.
   const cut=max(0,(abs(x)+abs(z)-1.5)/2)
   return [x-Math.sign(x)*cut,z-Math.sign(z)*cut]
  }
  return [x,z]
 })
]))
const gridOf=l=>grids[l.kind==='rooms'?l.shape:'square']||grids.square
const indices=i=>{const k=i+Math.floor(i/N);return [k,k+1,k+stride+1,k+stride]}

// Fit the occupied floor, not its empty margins. A narrow wing can move
// without shrinking until one of its corners reaches a lot boundary.
export function layerFrame(p,l){
 const angle=l.angle*PI/180,c=cos(angle),s=sin(angle)
 const w=p.w/2,d=p.d/2
 const x=max(-w*.7,min(w*.7,l.x)),z=max(-d*.7,min(d*.7,l.z))
 let scale=1
 const grid=gridOf(l)
 for(let k=0;k<grid.length;k++){
  const ix=k%stride,iz=Math.floor(k/stride),i=iz*N+ix
  if(!(iz<N&&(ix<N&&l.cells[i]||ix&&l.cells[i-1])||
       iz&&(ix<N&&l.cells[i-N]||ix&&l.cells[i-N-1])))continue
  const u=grid[k][0]*w,v=grid[k][1]*d
  const px=c*u+s*v,pz=c*v-s*u
  if(abs(px)>1e-8)scale=min(scale,(w-Math.sign(px)*x)/abs(px))
  if(abs(pz)>1e-8)scale=min(scale,(d-Math.sign(pz)*z)/abs(pz))
 }
 if(scale>1-1e-8)scale=1
 // Resize inside the fitted envelope so no drag can cross the parcel boundary.
 scale*=l.size??1
 return {x,z,a:angle,angle,scale,w:p.w*scale,d:p.d*scale,
  point:(u,v)=>[x+u*c+v*s,z+v*c-u*s]}
}

export function layerPolygon(p,l,i,frame=layerFrame(p,l)){
 if(i<0||i>=36||!l.cells[i])return []
 const grid=gridOf(l)
 return indices(i).map(k=>frame.point(grid[k][0]*frame.w/2,grid[k][1]*frame.d/2))
}

export function layerBay(p,l,i,side,frame=layerFrame(p,l)){
 const poly=layerPolygon(p,l,i,frame)
 if(!poly.length)return null
 // Traverse each side left to right as seen from outside.
 const [x,z]=poly[(3-side+4)%4],[u,v]=poly[(2-side+4)%4]
 return {x:(x+u)/2,z:(z+v)/2,a:Math.atan2(z-v,u-x),width:Math.hypot(u-x,v-z)}
}

const weights=new Map(Object.values(grids).map(grid=>[grid,Array.from({length:36},(_,i)=>{
 const [a,b,c,d]=indices(i).map(k=>grid[k])
 return ((c[0]-a[0])*(d[1]-b[1])-(c[1]-a[1])*(d[0]-b[0]))/8
})]))
export function layerArea(p,l){
 const {w,d}=layerFrame(p,l)
 const grid=gridOf(l)
 if(grid===grids.square)return w*d*l.cells.filter(Boolean).length/36
 return w*d*l.cells.reduce((area,v,i)=>v?area+weights.get(grid)[i]:area,0)
}

export function pointInLayer(l,p,x,z){
 const frame=layerFrame(p,l)
 for(let i=0;i<36;i++)if(l.cells[i]){
  const poly=layerPolygon(p,l,i,frame)
  if(poly.every(([u,v],j)=>{
   const [a,b]=poly[(j+1)%4]
   return (a-u)*(z-v)-(b-v)*(x-u)>=-1e-7
  }))return true
 }
 return false
}

// Shared by cottage rendering and apartment entry. A street-facing cottage
// sits farther back on its plot than a regular modular shop.
export function moduleBounds(w,d,house){
 const front=d/2-max(.12,min(house?1.03:.52,d*.29)),back=-d/2+min(.12,d*.2)
 return {front,back,face:front+.014,width:w*(house?.84:.95)}
}
