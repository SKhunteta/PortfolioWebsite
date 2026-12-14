import {cityLimits} from './quay.js'

// A one-metre walk grid, built lazily from the same collision test as the player.
// Cache by physical endpoints, not by lease or resident. Invalidate at rebuild.
const {round,hypot,atan2,max,cos,sin}=Math
// Include every district, from West Fork to the outer lanes of Alderton.
// Keep a sentinel column at the west edge to avoid wrapping between rows.
const west=240,N=cityLimits.east+west+4,north=-cityLimits.north+4,south=cityLimits.south+4,offset=north*N+west
const index=(x,z)=>offset+round(z)*N+round(x)
const point=k=>({x:k%N-west,z:Math.floor(k/N)-north})
export function walkGrid(blocked,edits=[],walls=[]){
 const walks=edits.filter(r=>r[4]==='walk')
 const routes=new Map(),mask=new Int8Array(N*(north+south))
 const queue=new Int32Array(mask.length),prev=new Int32Array(mask.length)
 // A counter or pane can fit between two free metre marks. Flag the
 // east/south edges it crosses once, before looking up individual trips.
 const edges=new Uint8Array(mask.length)
 // With explicit fixtures, rasterize once. Keep the player boundary test
 // for water, town limits and the airport's public areas.
 const boundary=walls.length?(x,z)=>blocked(x,z,[]):blocked
 for(const [x,z,w,d] of walls){
  const l=x-w-.24,r=x+w+.24,t=z-d-.24,b=z+d+.24
  for(let j=max(-north,Math.ceil(t));j<=Math.min(south-1,b);j++)
   for(let i=max(1-west,Math.ceil(l));i<=Math.min(N-west-1,r);i++)mask[index(i,j)]=-1
  if(Math.ceil(l)>r)for(let j=Math.ceil(t);j<=b;j++)edges[index(Math.floor(l),j)]|=1
  if(Math.ceil(t)>b)for(let i=Math.ceil(l);i<=r;i++)edges[index(i,Math.floor(t))]|=2
 }
 function open(k){
  if(k<0||k>=mask.length||k%N===0)return false
  if(!mask[k]){
   const {x,z}=point(k)
   mask[k]=boundary(x,z)?-1:1
  }
  return mask[k]===1
 }
 function nearest({x,z}){
  const base=index(x,z)
  if(open(base))return base
  for(let r=1;r<=14;r++)for(let i=-r;i<=r;i++){
   for(const k of [base+i*N+r,base+i*N-r,base+i+r*N,base+i-r*N])if(open(k))return k
  }
 }
 function line(a,b){
  // Clip the proposed shortcut against each padded fixture. Sampling alone
  // misses the corners of long shelves and check-in desks.
  if(walls.length){
   const dx=b.x-a.x,dz=b.z-a.z
   for(const [x,z,w,d] of walls){
    const u=x-a.x,v=z-a.z,r=w+.24,h=d+.24
    if(!dx&&Math.abs(u)>=r||!dz&&Math.abs(v)>=h)continue
    const lo=dx?(u-Math.sign(dx)*r)/dx:0,hi=dx?(u+Math.sign(dx)*r)/dx:1
    const top=dz?(v-Math.sign(dz)*h)/dz:0,bottom=dz?(v+Math.sign(dz)*h)/dz:1
    if(max(0,lo,top)<Math.min(1,hi,bottom))return false
   }
  }
  const steps=max(1,Math.ceil(hypot(b.x-a.x,b.z-a.z)*2))
  for(let i=0;i<=steps;i++)if(boundary(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false
  return true
 }
 // Prefer a public walking link when both approaches are clear and the
 // detour is small. Keep the collision-tested route for longer trips.
 function preferWalk(path){
  const a=path[0],b=path.at(-1)
  const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
  const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
  let best=path,score=path.reduce((n,p,i)=>i?n+distance(p,path[i-1]):0,0)
  for(const [x,z,u,v] of walks){
   const project=p=>({x:clamp(p.x,x,u),z:clamp(p.z,z,v)})
   const first=project(a),last=project(b)
   const along=distance(first,last)
   const value=distance(a,first)+distance(b,last)+along*.84
   if(along<5||value>=score||!line(a,first)||!line(first,last)||!line(last,b))continue
   score=value
   best=[a,first,last,b].filter((p,i,list)=>!i||distance(p,list[i-1])>0)
  }
  return best
 }
 function trace(a,b,walking){
  if(!a||!b)return []
  prev.fill(0);queue[0]=a;prev[a]=-1
  let n=1
  for(let i=0;i<n&&!prev[b];i++){
   const k=queue[i]
   for(const j of [k+1,k-1,k+N,k-N])if(!prev[j]&&open(j)){
    if(edges[Math.min(k,j)]&(Math.abs(j-k)===1?1:2))continue
    prev[j]=k;queue[n++]=j
   }
  }
  if(!prev[b])return [point(a)]
  const raw=[]
  for(let k=b;k!==-1;k=prev[k])raw.push(point(k))
  let path=[raw.pop()]
  while(raw.length){
   let i=raw.length-1
   while(i>0&&line(path.at(-1),raw[i-1]))i--
   path.push(raw[i]);raw.length=i
  }
  if(walking&&walks.length&&path.length>1)path=preferWalk(path)
  for(let i=0;i<path.length;i++){
   const p=path[i],q=path[i-1]
   p.length=i?q.length+hypot(p.x-q.x,p.z-q.z):0
  }
  return path
 }
 function route(a,b,walking=true){
  const key=[a.x,a.z,b.x,b.z,walking].join('/')
  if(!routes.has(key)){
   if(routes.size>320)routes.clear()
   routes.set(key,trace(nearest(a),nearest(b),walking))
  }
  return routes.get(key)
 }
 function sample(a,b=a,u=0,walking=true){
  const path=route(a,b,walking)
  if(!path.length)return null
  const along=path.at(-1).length*u
  const i=path.findIndex(p=>p.length>along)
  if(i<1)return {...path.at(-1),a:PI,walk:0}
  const p=path[i-1],q=path[i],angle=atan2(q.x-p.x,q.z-p.z)
  const f=(along-p.length)/(q.length-p.length)
  return {x:p.x+(q.x-p.x)*f,z:p.z+(q.z-p.z)*f,walk:1,a:angle,along}
 }
 // Also expose the collision-tested polyline for continuous walking loops.
 return Object.assign(sample,{route})
}
const PI=Math.PI
export function pose(a,p,grid){
 if(a.how==='train'){
  // The city line leaves north via North Basin. The valley platforms
  // face south. Switch districts at the midpoint of the journey.
  const out=a.u<.5,frac=out?a.u*2:2-a.u*2
  return {x:-11,z:12+(a.d?82:-158)*frac**2,a:out===!!a.d?0:PI,walk:0,train:true}
 }
 if(a.how==='boat'){
  const out=a.u<.5,frac=out?a.u*2:2-a.u*2
  const x=(a.d?-83:-101)-22-243*frac**1.55,z=a.d?0:-41
  return {x,z,a:out?-PI/2:PI/2,walk:0,boat:true}
 }
 const q=a.how==='walk'||a.how==='bus'?grid(a.to,a.next.to,a.u,a.how==='walk'):grid(a.to)
 if(!q)return null
 if(a.how==='bus')q.shuttle=true
 if(!q.walk){
  const angle=p.id*2.4
  const pt=grid({x:q.x+1.12*cos(angle),z:q.z+1.12*sin(angle)})
  if(pt){q.x=pt.x;q.z=pt.z}
  q.a=angle
 }
 return q
}
