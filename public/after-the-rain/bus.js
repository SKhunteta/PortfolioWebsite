import {networkRoads} from './streetGrid.js'
import {workZone} from './rail.js'
// Distances in street metres. Map and vehicle playback share a single centreline.
export const inks=['#ffc66b','#65dfc6','#ef8876','#acacff','#75c8f6','#dca0cb']
export const roadsFor=(id,grid)=>networkRoads(id,grid?.[id])
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const project=([x,z],[a,b,c,d])=>[clamp(x,Math.min(a,c),Math.max(a,c)),clamp(z,Math.min(b,d),Math.max(b,d))]
const on=(pt,r)=>dist(pt,project(pt,r))<.001
function simplify(path,p){
 const n=path.length,last=path[n-1],prior=path[n-2]
 if(last&&dist(last,p)<.1)return
 if(prior&&[0,1].some(i=>prior[i]===last[i]&&last[i]===p[i])){
  path.pop()
  if(dist(prior,p)<.1)return
 }
 path.push(p)
}
// Switch streets at their shared junction. Hysteresis filters hand tremor.
export function sketch(id,stroke,grid){
 const roads=roadsFor(id,grid),path=[]
 let current
 for(const pt of stroke){
  const score=r=>dist(pt,project(pt,r))-(r===current?3:0)
  let best=roads.reduce((a,b)=>score(a)<=score(b)?a:b)
  // A quick swipe can yield just the two junctions. Break ties in
  // favor of the street connecting them rather than a parallel street.
  if(path.length&&best!==current){
   const shared=roads.find(r=>on(path.at(-1),r)&&score(r)<=score(best))
   if(shared)best=shared
  }
  if(score(best)>14)continue
  const p=project(pt,best).map(Math.round)
  if(current&&best!==current){
   let cross=current[0]===current[2]?[current[0],best[1]]:[best[0],current[1]]
   if(!on(cross,current)||!on(cross,best))continue
   simplify(path,cross)
  }
  current=best
  simplify(path,p)
 }
 if(path.length>2&&dist(path[0],path.at(-1))<=6&&on(path[0],current))path[path.length-1]=path[0]
 return path
}
export const lengthOf=path=>path.reduce((n,p,i)=>i?n+dist(p,path[i-1]):n,0)
export function locate(path,s){
 let x=0,z=0,angle=0
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[c,d]=path[i],n=dist(path[i-1],path[i])
  if(s<=n||i===path.length-1){
   angle=Math.atan2(c-a,d-b)
   let k=clamp(s/n,0,1)
   x=a+(c-a)*k;z=b+(d-b)*k;break
  }
  s-=n
 }
 return {x,z,angle}
}
export function closest(path,p){
 let s=0,best={gap:Infinity}
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],q=project(p,[...a,...b]),gap=dist(p,q)
  if(gap<best.gap)best={s:Math.round(s+dist(a,q)),gap}
  s+=dist(a,b)
 }
 return best
}
// Every vertex sits on a street and each leg follows a single street.
export function onStreets(id,path,grid){
 const roads=roadsFor(id,grid)
 return Array.isArray(path)&&path.every((p,i)=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&roads.some(r=>on(p,r)&&(!i||on(path[i-1],r)))&&(!i||dist(p,path[i-1])>=1))
}
export function snapToStreet(id,pt,grid){
 const best=roadsFor(id,grid).map(r=>project(pt,r)).reduce((a,b)=>dist(pt,a)<=dist(pt,b)?a:b)
 return {at:best.map(Math.round),gap:dist(pt,best)}
}
export function valid(line,grid){
 const {id,path,stops,slot}=line||{}
 if(![0,2,3,4,5].includes(id)||!Number.isInteger(slot)||!inks[slot]||!Array.isArray(path)||path.length<2||path.length>40)return false
 if(!onStreets(id,path,grid))return false
 const n=lengthOf(path)
 return n>=20&&n<=1200&&Array.isArray(stops)&&stops.length>=2&&stops.length<=24&&stops[0]===0&&stops.at(-1)===n&&stops.every((v,i)=>Number.isInteger(v)&&(!i||v-stops[i-1]>=10))
}
export function restored(lines,grid){
 const out=[]
 if(Array.isArray(lines))for(const item of lines.slice(0,30)){
  if(!valid(item,grid)||out.some(l=>l.id===item.id&&l.slot===item.slot))continue
  let {id,slot,path,stops}=item
  out.push({id,slot,path,stops,start:Number.isFinite(item.start)?item.start:0})
 }
 return out
}
export const cost=line=>Math.ceil(lengthOf(line.path)*.19+line.stops.length*7+22)
export const routeName=l=>'B'+(l.slot+1)
export const looped=l=>dist(l.path[0],l.path.at(-1))===0
export const stopsOf=l=>looped(l)?l.stops.slice(0,-1):l.stops
export function coverage(lines,id){
 const cells=new Set()
 for(const l of lines)if(id==null||id===l.id)for(const s of stopsOf(l)){
  const {x,z}=locate(l.path,s)
  cells.add(l.id+':'+Math.round(x/28)+':'+Math.round(z/28))
 }
 return Math.min(16,Math.round(cells.size*1.5))
}
export function curb(l,s,width){
 const q=locate(l.path,s),side=Math.cos(q.angle),perp=-Math.sin(q.angle)
 let offset=-((Math.abs(side)>.5?(l.id?5:width):l.id?4.5:5)+.68)
 if(!l.id&&(q.z<=-99||q.z>=49||q.x>=154)&&
   (q.z+perp*offset>51||q.z+perp*offset< -101||q.x+side*offset>161))offset=-offset
 return {x:q.x+side*offset,z:q.z+perp*offset,angle:q.angle+(offset>0?0:Math.PI)}
}
// Measure only the portion of a leg that uses Main Street beside the job site.
// A crossing street or a route on East Road keeps its normal running time.
function affectedMetres(path,from,to){
 let distance=0,affected=0
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],length=dist(a,b)
  if(a[0]===0&&b[0]===0){
   const dir=Math.sign(b[1]-a[1])
   const u=distance+dir*(workZone.north-a[1]),v=distance+dir*(workZone.south-a[1])
   const lo=Math.max(distance,Math.min(u,v),Math.min(from,to))
   const hi=Math.min(distance+length,Math.max(u,v),Math.max(from,to))
   affected+=Math.max(0,hi-lo)
  }
  distance+=length
 }
 return affected
}
const normal=new WeakMap(),roadworks=new WeakMap()
function schedule(l,works){
 const cache=works?roadworks:normal
 if(cache.has(l))return cache.get(l)
 const stops=l.stops,loop=looped(l),times=[]
 let total=0
 const add=(from,to,hold=false)=>{
  // Temporary running allowance of one extra second per six metres.
  const duration=1.2+Math.abs(to-from)/7+(works?affectedMetres(l.path,from,to)/6:0)
  // Every third circuit the driver gives a runner three extra seconds
  // at the origin. Keep this in service time, including off-camera.
  const dwell=hold?6:3
  times.push({from,to,start:total,duration,dwell})
  total+=duration+dwell
 }
 for(let lap=0;lap<3;lap++){
  for(let i=1;i<stops.length;i++)add(stops[i-1],stops[i],lap===2&&i===1)
  if(!loop)for(let i=stops.length-1;i;i--)add(stops[i],stops[i-1])
 }
 const data={times,total,loop}
 cache.set(l,data);return data
}
export function busDelay(l){
 return Math.round(schedule(l,true).total/3)-Math.round(schedule(l,false).total/3)
}
function legAt(l,seconds,{total,times}){
 const elapsed=((seconds-l.start+2.45)%total+total)%total
 const index=times.findIndex(v=>elapsed<v.start+v.duration+v.dwell)
 return {index:Math.max(index,0),elapsed}
}
// Keep the bus and any player aboard at the same point in the same leg when
// the speed restriction changes. The adjusted start time already persists.
export function retimeBus(l,seconds,works){
 const before=schedule(l,!works),after=schedule(l,works)
 if(before.total===after.total)return
 const {index,elapsed}=legAt(l,seconds,before)
 const prior=before.times[index],next=after.times[index]
 const travel=elapsed-prior.start-prior.dwell
 const offset=next.start+next.dwell+(travel<=0?travel:travel*next.duration/prior.duration)
 l.start=seconds+2.45-offset
}
export function busAt(l,seconds,width=5,works=false){
 const plan=schedule(l,works),{times,total,loop}=plan,n=l.stops.at(-1)
 const {index,elapsed}=legAt(l,seconds,plan)
 const {from,to,start,duration,dwell}=times[index]
 const u=clamp((elapsed-start-dwell)/duration,0,1),forward=to>from
 const ease=u<.2?u*u/.32:u>.8?1-(1-u)**2/.32:(u-.1)/.8
 const s=from+(to-from)*ease
 const at=v=>locate(l.path,loop?(v+n)%n:v)
 const p=at(s-4),q=at(s+4),mid=at(s)
 let angle=Math.atan2(q.x-p.x,q.z-p.z)+(forward?0:Math.PI)
 let offset=-1.95-(Math.min(width,5)-5)*.35
 // Complete the turn before a passenger approaches the doors.
 if(!loop&&(from===0||from===n))angle-=Math.PI*(1-clamp((elapsed-start)/2.45,0,1))
 return {x:(p.x+2*mid.x+q.x)/4+Math.cos(angle)*offset,z:(p.z+2*mid.z+q.z)/4-Math.sin(angle)*offset,angle,
  stopped:elapsed-start<dwell,stop:from,next:to,remaining:Math.ceil(start+dwell+duration-elapsed),
  runner:dwell>3&&elapsed-start>=2.45&&elapsed-start<dwell?elapsed-start-2.45:null,period:Math.round(total/3)}
}
