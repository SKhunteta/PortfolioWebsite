import {mercyHarbor,drawMercy} from './mercyHarbor.js'
import {blackBear,drawBear,animateBear} from './blackBear.js'
import {widowsInlet,drawWidow} from './widowsInlet.js'
import {waitingPassengers} from './airEconomy.js'
import {airportHotels} from './airportHotels.js'
import {airportSites,drawRemoteAirport,offAirport,airportCovered,remoteAirActors} from './remoteAirports.js'
import {shipPlaces,shipBounds,shipFloor,shipCovered,drawShip,shipActors} from './marineHighway.js'
import {airMovements,routesNorth,nowNorth,huntingDay,spruceRoute} from './northernRoutes.js'
import {dateOf} from './calendar.js'
import {dressWalker,walkLegs,childAt} from './streetlife.js'
import {venueActors} from './venue.js'

const {hypot,atan2,PI,abs,floor,sin,cos}=Math
export const villages={8:mercyHarbor,9:blackBear,10:widowsInlet}
const scenes={8:drawMercy,9:drawBear,10:drawWidow}
const deck=Object.entries(shipPlaces).map(([name,[x,z,yaw]])=>({name,x,z,yaw,kind:'deck'}))
const landing={name:'Marine Highway landing',kind:'ferry',x:-81,z:0,yaw:PI/2,story:'Baggage and foot passengers use the center lane. Mail, food and vehicles arrive here from Port Ellis. The Kittiwake sails to Spruce Narrows.'}
const places={}
for(const id of [8,9,10])places[id]=[landing,...airportSites(id),...villages[id].sites]
// Keep all previously saved walking destinations at their original indices.
places[9].push({...airportHotels[9],kind:'hotel',z:airportHotels[9].z-1,yaw:-.78,pitch:-.1})
export const northernSites=n=>n.trip?deck:places[n.at]
export const atSea=n=>!!routesNorth[n.trip?.id]?.sea
export const aloft=n=>n.trip&&!atSea(n)
export const floorNorth=(n,x,z)=>n.trip?shipFloor(x,z):villages[n.at].ground?.(x,z)??0
export function northBounds(n,x,z){
 if(n.trip)return shipBounds(x,z)
 if(z< -108)return offAirport(x,z,n.at)
 return x>194||z>108||x< -59&&(x< -98||abs(z)>4.6)
}
export function insideNorth(n,x,z){
 if(n.trip)return !atSea(n)||shipCovered(x,z)
 if(airportCovered(x,z,n.at))return true
 if(n.at===10)return abs(abs(x)-22)<6&&abs(abs(z)-13)<5
 return villages[n.at].sites.some(p=>abs(x-(p.cx??p.x))<(p.halfWidth??5)&&abs(z-(p.cz??p.center))<5)
}
export function closestNorth(n,pos){
 let index=-1,distance=12
 for(const [i,p] of northernSites(n).entries()){
  const d=hypot(pos.x-p.x,pos.z-p.z)
  if(d<distance){index=i;distance=d}
 }
 return index
}
function scenery(a){
 const {flat,tri,tree,rand,end}=a
 flat(0,-.7,0,4200,4200,0x2f5765,7)
 end().base=true
 for(let i=0;i<22;i++){
  const x=(i%2?1:-1)*(142+rand()*95),z=i*43-510,h=28+rand()*75
  for(let j=0;j<12;j++){
   const p=(k,r,y)=>[x+Math.sin(k*PI/6)*r,y,z+Math.cos(k*PI/6)*r]
   tri(p(j,86,-3),p(j+1,86,-3),[x,h,z],j%2?0x496057:0x455954)
   tri(p(j,28,h*.69),p(j+1,28,h*.69),[x,h+1,z],0xd3dcd9)
  }
  for(let j=0;j<23;j++)tree(x*.72+rand()*24-12,z+rand()*64,14+rand()*24,0)
  end()
 }
}
export function drawNorth(a,n){
 if(n.trip)return atSea(n)?drawShip(a,spruceRoute(routesNorth[n.trip.id])):scenery(a)
 const {box,flat,sign,pole,end,wood,facade,block}=a
 flat(-1260,-.7,0,2400,3000,0x2a5261,7)
 flat(530,-.05,0,1180,2000,a.snow?0xdde4de:0x657149,0,a.concrete,104,190)
 end().base=true
 box(-80,-.34,0,43,.73,10,0x896342,0,wood)
 for(let k of [-1,1])for(let x=-99;x<=-60;x+=5){
  pole(x,-.35,k*4.86,.33,3.4,0x47362d)
  box(x+2.4,.91,k*4.86,5,.1,.13,0xecc987)
 }
 facade(-62,0,-PI/2,()=>{
  for(const k of [-1,1]){
   box(k*4,2,0,.26,4,.26,0x1f4a49)
   block(-62,k*4,.13,.13)
  }
  box(0,3.6,0,8.4,1.08,.23,0x163839)
  sign(0,3.6,.13,8.1,.92,villages[n.at].name.toUpperCase(),'#163839','#ffe7b3',true)
 })
 end()
 scenes[n.at](a)
 drawRemoteAirport(a,n.at)
}
// The propeller plane follows the skerries rather than a straight line over land.
export function flightFrame(s){
 const j=s.north.trip,r=routesNorth[j.id],u=(nowNorth(s)-j.depart)/r.minutes
 const z=364-u*728,b=.18*sin(10*u)
 const x=13*cos(10*u),y=30+43*sin(PI*u)
 return [x,y,z,PI-b]
}
export function townEvent(s,p){
 const d=dateOf(s.day).getUTCDay(),h=s.minute/60
 if(p.kind==='church')return !d&&h>=9&&h<12?'Sunday service':!d&&h>=12&&h<14?'Community potluck':''
 if(p.kind==='bar'||p.kind==='airportBar')return h>=18||h<1?d===6?'Saturday karaoke':'Evening crowd':''
 if(p.kind==='school')return d>0&&d<6&&h>=8&&h<15?'School in session':d===5&&h>=18&&h<21&&s.north.at===9?'Basketball night':''
 if(p.kind==='store'&&s.north.towns[s.north.at]?.stock===0)return 'Waiting on groceries'
 if(p.kind==='food'&&huntingDay(s.day))return 'Autumn food drive'
 return ''
}
export function actorsNorth(a,s){
 const {pos,actors,push,t,blocked}=a,n=s.north,id=n.at
 if(atSea(n))return shipActors(a,s)
 if(aloft(n)){
  const r=routesNorth[n.trip.id],kit=r.to===10||r.from===10?actors.bush:actors.ellis,p=flightFrame(s)
  push(kit.plane,...p);push(kit.rotors[floor(t*27)%8],...p)
  return
 }
 const data=villages[id],lines=data.paths||data.walks
 if(id===9)animateBear(a,s)
 remoteAirActors({...a,flight:airMovements(id,nowNorth(s))},id)
 const hour=s.minute/60,late=hour<6||hour>=23
 const person=(i,x,z,b,walk=false,child=false)=>{
  const d=hypot(pos.x-x,pos.z-z)
  if(d>68||d<.58||blocked(x,z))return
  const y=.074+floorNorth(n,x,z),v=t*5.4+i
  if(child)return childAt(actors.residents,push,33+i%4,x,y,z,b,0,0)
  const p=actors.people[i%33]
  dressWalker(p,i%33,s.minute,a.wet>.31,d<20,push,x,y,z,b,insideNorth(n,x,z))
  walkLegs(p,d<20,push,x,y,z,b,v,walk)
 }
 if(id===9&&pos.z< -57)waitingPassengers(s,id,person)
 for(let i=0;i<(late?3:id===10?12:36);i++){
  if(huntingDay(s.day)&&hour<15&&i%4===2)continue
  const [x,z,X,Z]=lines[i%lines.length],len=hypot(X-x,Z-z)
  const u=((t*(.88+i%4*.09)+i*57)% (2*len))/len,k=1-abs(u-1)
  person(i,x+(X-x)*k,z+(Z-z)*k,atan2(X-x,Z-z)+(u>1?PI:0),true)
 }
 for(const [j,p] of data.sites.entries()){
  const event=townEvent(s,p)
  if(!event||hypot(pos.x-p.x,pos.z-p.z)>58)continue
  for(let i=0;i<5;i++){
   const b=i*2*PI/5
   person(7*j+i,p.x+sin(b)*1.42,p.z+cos(b)*1.42,b+PI,false,p.kind==='school')
  }
 }
 for(const v of data.venues||[])venueActors(v,s.minute,s.day,t,pos,actors,push,false)
 if(id===10&&hour>=8&&hour<17)person(4,-20.6,-11,0)
 const berthed=nowNorth(s)-n.towns[id].last
 if(berthed>=0&&berthed<90&&n.towns[id].freight){
  for(let i=0;i<6;i++)person(i,-63-2*i,i%2?2:-2,-PI/2)
  push(actors.ferry,-125,-.7,0,PI/2)
 }
}
