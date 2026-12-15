// Build a small junction graph only for journeys actually shown on screen.
// Walk-only conversions split the drivable graph in networkRoads.
import {roadsFor,lengthOf,locate} from './bus.js'
const dist=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
const on=([x,z],[l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b
const clamp=(v,l,r)=>Math.max(l,Math.min(r,v))
const project=([x,z],[l,t,r,b])=>[clamp(Math.round(x),l,r),clamp(Math.round(z),t,b)]
const nearest=(roads,p)=>roads.map(r=>project(p,r)).reduce((a,b)=>dist(p,a)<=dist(p,b)?a:b)
const cache=new WeakMap()
export function drivingPath(trip,grid){
 const {d,fromX,fromZ,x,z}=trip,roads=roadsFor(d,grid)
 if(!roads.length)return []
 const start=nearest(roads,[fromX,fromZ]),finish=nearest(roads,[x,z])
 const vertices=new Map()
 function vertex(p){
  const key=p.join(',')
  if(!vertices.has(key))vertices.set(key,{p,links:[],cost:Infinity})
  return vertices.get(key)
 }
 const a=vertex(start),b=vertex(finish)
 for(const r of roads){
  vertex(r.slice(0,2));vertex(r.slice(2))
  if(r[0]!==r[2])continue
  for(const s of roads){
   const p=[r[0],s[1]]
   if(on(p,r)&&on(p,s))vertex(p)
  }
 }
 for(const r of roads){
  const points=[...vertices.values()].filter(v=>on(v.p,r)).sort((u,v)=>u.p[0]-v.p[0]||u.p[1]-v.p[1])
  for(let i=1;i<points.length;i++){
   points[i-1].links.push(points[i]);points[i].links.push(points[i-1])
  }
 }
 a.cost=0
 const pending=new Set([a])
 while(pending.size){
  let v
  for(const next of pending)if(!v||next.cost<v.cost)v=next
  if(v===b)break
  pending.delete(v)
  for(const next of v.links){
   const cost=v.cost+dist(v.p,next.p)
   if(cost<next.cost){
    next.via=v;next.cost=cost;pending.add(next)
   }
  }
 }
 if(!Number.isFinite(b.cost))return []
 const path=[]
 for(let v=b;v;v=v.via)path.unshift(v.p)
 // A parking search passes the destination and doubles back on the street.
 // Never draw a straight shortcut through an intervening building.
 if(trip.search>0||a===b){
  const passing=b.links.filter(v=>v!==b.via).sort((u,v)=>dist(v.p,b.p)-dist(u.p,b.p))[0]||b.via
  if(passing)path.push(passing.p,b.p)
 }
 return path
}
export function drivingPose(trip,u,grid){
 let route=cache.get(trip)
 if(!route||route.edits!==grid?.[trip.d]){
  const path=drivingPath(trip,grid)
  route={path,length:lengthOf(path),edits:grid?.[trip.d]}
  cache.set(trip,route)
 }
 if(!route.length)return null
 const at=clamp(u,0,1)*route.length
 const p=locate(route.path,at),before=locate(route.path,Math.max(0,at-3)),after=locate(route.path,Math.min(route.length,at+3))
 const a=Math.hypot(after.x-before.x,after.z-before.z)>.01?Math.atan2(after.x-before.x,after.z-before.z):p.angle
 const section=route.edits?.find(r=>r[5]&&r[4]==='road'&&on([p.x,p.z],r))
 const offset=section?section[5][1]/4:trip.d?2.15:2.22
 // Ease corners so the body turns through the junction.
 return {x:(before.x+2*p.x+after.x)/4-Math.cos(a)*offset,z:(before.z+2*p.z+after.z)/4+Math.sin(a)*offset,a,walk:0,car:trip.car}
}
