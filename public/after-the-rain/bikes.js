import {roadsFor,onStreets,snapToStreet,lengthOf,locate,closest,sketch} from './bus.js'
// Painted bike lanes and docked bike share. Lanes follow the same street
// centrelines as the bus planner and are drawn at the curb on both sides.
// Money is in thousands, like the rest of the treasury.
const {hypot,min,max,round,ceil,sin,cos,PI}=Math
export const towns=[0,2,3,4,5]
export const limits={lanes:8,docks:10,spacing:24,reach:40}
export const laneInk='#5fd28a',dockInk='#f4c95d'
export const newBikes=()=>({lanes:[],docks:[],rides:0})
export {sketch}
export const laneLength=l=>lengthOf(l.path)
// The path is still a continuous ride. For infrastructure accounting, merge
// intervals along each street, regardless of direction, turns or retracing.
function paintedMetres(lanes){
 const streets=new Map()
 for(const {id,path} of lanes)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i]
  const key=id+(x===u?'x'+x:'z'+z)
  const a=x===u?z:x,b=x===u?v:u
  if(!streets.has(key))streets.set(key,[])
  streets.get(key).push([min(a,b),max(a,b)])
 }
 let metres=0
 for(const spans of streets.values()){
  let end=-Infinity
  for(const [start,stop] of spans.sort((a,b)=>a[0]-b[0])){
   metres+=max(0,stop-max(start,end))
   end=max(end,stop)
  }
 }
 return metres
}
const paintCost=metres=>metres?ceil(metres*.08+6):0
export const laneCost=l=>paintCost(paintedMetres([l]))
// Credit only the old lane's exclusive length when editing. Shared stretches
// remain in use on the other routes and cannot pay for a second extension.
export function laneQuote(b,lane,editing=null){
 const other=lanesIn(b,lane.id).filter(l=>l!==editing)
 const base=paintedMetres(other)
 const metres=paintedMetres([...other,lane])-base
 const old=editing?paintedMetres([...other,editing])-base:0
 return {metres,cost:max(0,paintCost(metres)-paintCost(old))}
}
export const dockCost=14
export function laneValid(l,grid){
 if(!l||!towns.includes(l.id)||!Array.isArray(l.path)||l.path.length<2||l.path.length>40)return false
 if(!onStreets(l.id,l.path,grid))return false
 const n=laneLength(l)
 return n>=20&&n<=1200
}
export function dockValid(d,grid){
 if(!d||!towns.includes(d.id)||!Number.isInteger(d.x)||!Number.isInteger(d.z))return false
 const {at,gap}=snapToStreet(d.id,[d.x,d.z],grid)
 return gap<.01&&at[0]===d.x&&at[1]===d.z
}
// Docks snap to the nearest street centreline and keep their distance apart.
export function placeDock(bikes,id,pt,grid){
 const {at,gap}=snapToStreet(id,pt,grid)
 if(gap>14)return {error:'Tap closer to a street.'}
 const [x,z]=at,here=bikes.docks.filter(d=>d.id===id)
 if(here.length>=limits.docks)return {error:'This town has the most docks it can maintain.'}
 if(here.some(d=>hypot(d.x-x,d.z-z)<limits.spacing))return {error:'Keep docks at least '+limits.spacing+' m apart.'}
 return {dock:{id,x,z}}
}
export function restoreBikes(b,grid){
 const out=newBikes()
 if(!b||typeof b!=='object')return out
 if(Array.isArray(b.lanes))for(const l of b.lanes.slice(0,40)){
  if(!laneValid(l,grid)||out.lanes.filter(v=>v.id===l.id).length>=limits.lanes)continue
  // Older saves may contain the same street traced several times.
  if(!laneQuote(out,l).metres)continue
  out.lanes.push({id:l.id,path:l.path.map(p=>[p[0],p[1]])})
 }
 if(Array.isArray(b.docks))for(const d of b.docks.slice(0,60)){
  if(!dockValid(d,grid))continue
  const here=out.docks.filter(v=>v.id===d.id)
  if(here.length>=limits.docks||here.some(v=>hypot(v.x-d.x,v.z-d.z)<limits.spacing))continue
  out.docks.push({id:d.id,x:d.x,z:d.z})
 }
 if(Number.isInteger(b.rides)&&b.rides>=0)out.rides=min(b.rides,1e7)
 return out
}
const lanesIn=(b,id)=>b.lanes.filter(l=>l.id===id)
const docksIn=(b,id)=>b.docks.filter(d=>d.id===id)
// A dock "connects" when it sits on a painted lane. Unconnected docks still
// lend bikes, but fewer people will ride from them in mixed traffic.
export const onLane=(b,d)=>lanesIn(b,d.id).some(l=>closest(l.path,[d.x,d.z]).gap<=1)
export function network(b,id){
 const lanes=lanesIn(b,id),docks=docksIn(b,id)
 const metres=paintedMetres(lanes)
 const linked=docks.filter(d=>onLane(b,d)).length
 return {lanes:lanes.length,metres,docks:docks.length,linked}
}
// Percentage points taken off trips by car in a town.
export function bikeShift(b,id){
 if(!b)return 0
 const n=network(b,id)
 if(!n.metres&&!n.docks)return 0
 return min(12,round(n.metres/140+n.docks*.5+n.linked*.9))
}
// Points added to the city's transit score across all towns.
export function bikeAccess(b){
 if(!b)return 0
 return min(10,round(towns.reduce((v,id)=>v+min(4,bikeShift(b,id)*.4),0)))
}
export function upkeep(b){
 if(!b)return 0
 const metres=paintedMetres(b.lanes)
 return round((metres/450+b.docks.length*.4)*10)/10
}
// Households within reach of a dock, using the same occupied-home points as the bus map.
export function served(homes,b,id,extra=[]){
 const docks=[...docksIn(b,id),...extra]
 let total=0,covered=0
 for(const p of homes){
  total+=p.count
  if(docks.some(d=>hypot(d.x-p.x,d.z-p.z)<=limits.reach))covered+=p.count
 }
 return {total,covered}
}
// Fewer people ride in a downpour and late at night; commutes peak around
// 08:00 and 17:30. wet runs from 0 (dry) to 1 (heavy rain).
export function ridership(minute,wet){
 const h=((minute%1440)+1440)%1440/60
 const peak=Math.exp(-((h-8)**2)/1.4)+Math.exp(-((h-17.5)**2)/1.8)
 const day=h>5.5&&h<22.5?.45:.08
 return max(0,(day+peak*.75)*(1-.62*wet))
}
export function riderCount(b,id,minute,wet){
 const n=network(b,id)
 if(!n.metres)return 0
 return min(14,round((n.metres/55+n.linked*1.5)*ridership(minute,wet)))
}
// Riders ping-pong along a lane, keeping right. offsetFor gives the distance
// from the centreline to the middle of the painted lane for a street direction.
export function riderAt(lane,i,seconds,offsetFor){
 const n=laneLength(lane),speed=4.1+(i*.37)%1.3
 const u=((seconds*speed+i*97.3)%(2*n)+2*n)%(2*n)
 const forward=u<n,s=forward?u:2*n-u
 const q=locate(lane.path,min(n-.01,max(.01,s)))
 const angle=forward?q.angle:q.angle+PI,offset=offsetFor(Math.abs(sin(q.angle))<.5?'ns':'ew')
 return {x:q.x-cos(angle)*offset,z:q.z+sin(angle)*offset,angle,pedal:seconds*speed*1.9+i}
}
// Lane paint tiles: [x,z,angle] for each side of each leg, in whole tiles.
export const tile=6
export function paintSegments(lane,offsetFor){
 const out=[]
 for(let i=1;i<lane.path.length;i++){
  const [a,b]=lane.path[i-1],[c,d]=lane.path[i],len=hypot(c-a,d-b),angle=Math.atan2(c-a,d-b)
  const off=offsetFor(a===c?'ns':'ew')
  // Leave junction boxes clear so the paint stops at the crossing.
  for(let s=10;s+tile<=len-10;s+=tile){
   const m=s+tile/2,x=a+(c-a)*m/len,z=b+(d-b)*m/len
   for(const k of [-1,1])out.push([x+cos(angle)*off*k,z-sin(angle)*off*k,angle])
  }
 }
 return out
}
// Dock on the sidewalk beside its street point, parallel to the street.
export function dockPose(d,curbFor,grid){
 const ns=roadsFor(d.id,grid).some(([x,z,u,v])=>x===u&&x===d.x&&z<=d.z&&d.z<=v)
 const side=curbFor(ns?'ns':'ew')
 // Choose the side away from the edge of the map.
 const k=ns?(d.x>=150?-1:1):(d.z>=40?-1:1)
 return ns?{x:d.x+k*side,z:d.z,angle:0}:{x:d.x,z:d.z+k*side,angle:PI/2}
}
// Bike, rider and dock meshes, built with the game's primitive kit.
export function bikeKit({box,ball,pole,end}){
 const part=()=>end(0,0,0,0,false),dark=0x1d272b,frame=0x2f9b63,tyre=0x15191b,steel=0x9aa6a8
 function bike(colour=frame){
  for(const z of [-.52,.52]){
   pole(0,.34,z,.68,.05,tyre,0,PI/2)
   pole(0,.34,z,.18,.07,steel,0,PI/2)
  }
  box(0,.56,0,.05,.05,.92,colour)
  box(0,.46,-.14,.05,.42,.05,colour)
  box(0,.48,.42,.05,.38,.05,colour)
  box(0,.83,.47,.54,.04,.04,dark)
  box(0,.79,-.2,.13,.05,.26,dark)
  box(0,.7,.62,.22,.16,.22,0xd8d3c2)
  ball(0,.68,.71,.07,.07,.03,0xfff1c4,1)
  box(0,.48,-.62,.06,.06,.04,0xff3d2a,1)
 }
 bike();const parked=part()
 const coats=[0xc88124,0x215653,0x962f20,0x31536a,0x64704c,0xd5cbb4]
 const riders=coats.map((coat,i)=>{
  bike(i%2?frame:0x2b6f9e)
  // Torso leaning to the bars, helmet and rain shell.
  box(0,1.19,-.05,.38,.56,.26,coat)
  ball(0,1.55,.08,.22,.24,.24,[0xd2a683,0x956145,0xf5bb93,0x75432c][i%4])
  ball(0,1.66,.06,.27,.17,.3,i%3?0x283238:0xe8e3d6)
  for(const k of [-1,1])box(k*.18,1.08,.25,.07,.07,.48,coat)
  return part()
 })
 const legs=[0,1].map(()=>{box(0,-.22,0,.11,.48,.12,0x282831);return part()})
 // Dock: a low concrete plinth, a ticket post and six stands.
 box(0,.06,0,1.1,.12,7.2,0x8f9493)
 box(0,.7,-3.35,.34,1.3,.3,dark)
 box(0,1.1,-3.2,.26,.36,.02,0x7ff0b3,1)
 box(0,1.5,-3.35,.42,.18,.34,frame)
 for(let j=0;j<6;j++)box(0,.38,-2.4+j*1,.12,.62,.14,steel)
 const dock=part()
 // First-person handlebars for riding.
 box(0,0,0,.62,.035,.035,dark)
 for(const k of [-1,1])box(k*.28,0,-.02,.09,.06,.06,0x2a2f30)
 box(0,-.18,-.04,.04,.36,.04,frame)
 box(0,-.05,.04,.2,.13,.16,0xd8d3c2)
 const bars=part()
 // One painted tile, laid end to end along the lane.
 box(0,0,0,1.25,.012,tile-.25,0x3f9a66)
 const paint=part()
 box(0,0,0,.6,.013,.9,0xe8efe6)
 const symbol=part()
 return {parked,riders,legs,dock,bars,paint,symbol}
}
// Bikes waiting at a dock rise and fall with the commute.
export function docked(d,minute){
 const h=minute/60,away=Math.exp(-((h-8.5)**2)/2)+Math.exp(-((h-18)**2)/2)
 return max(1,min(6,round(5.4-away*3.6+((d.x*7+d.z*3)%3)-1)))
}
