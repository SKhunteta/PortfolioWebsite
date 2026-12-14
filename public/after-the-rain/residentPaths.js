// A one-metre walk grid, built lazily from the same collision test as the player.
// Cache by physical endpoints, not by lease or resident. Invalidate at rebuild.
const {round,hypot,atan2,max,cos,sin}=Math
const N=464,offset=144*N+240
const index=(x,z)=>offset+round(z)*N+round(x)
const point=k=>({x:k%N-240,z:Math.floor(k/N)-144})
export function walkGrid(blocked,edits=[]){
 const walks=edits.filter(r=>r[4]==='walk')
 const routes=new Map(),mask=new Int8Array(N*288)
 const queue=new Int32Array(mask.length),prev=new Int32Array(mask.length)
 function open(k){
  if(k<0||k>=mask.length||k%N===0)return false
  if(!mask[k]){
   const {x,z}=point(k)
   mask[k]=blocked(x,z)?-1:1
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
  const steps=max(1,Math.ceil(hypot(b.x-a.x,b.z-a.z)*2))
  for(let i=0;i<=steps;i++)if(blocked(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps))return false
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
   for(const j of [k+1,k-1,k+N,k-N])if(!prev[j]&&open(j)){prev[j]=k;queue[n++]=j}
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
 return (a,b=a,u=0,walking=true)=>{
  const key=[a.x,a.z,b.x,b.z,walking].join('/')
  if(!routes.has(key)){
   if(routes.size>320)routes.clear()
   routes.set(key,trace(nearest(a),nearest(b),walking))
  }
  const path=routes.get(key)
  if(!path.length)return null
  const along=path.at(-1).length*u
  const i=path.findIndex(p=>p.length>along)
  if(i<1)return {...path.at(-1),a:PI,walk:0}
  const p=path[i-1],q=path[i],angle=atan2(q.x-p.x,q.z-p.z)
  return {x:p.x+sin(angle)*(along-p.length),z:p.z+cos(angle)*(along-p.length),walk:1,a:angle,along}
 }
}
const PI=Math.PI
export function pose(a,p,grid){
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
