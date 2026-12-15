import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

const g=await loadGame(`
 export function enterTownFixture(d){
  town=d
  build()
 }
 export function sampleTraffic(j,time,line){
  roadTrip=j;t=time;state.region.serviceTime=time
  state.region.lines=line?[line]:[]
  moveActors(0)
  return moving.filter(([mesh])=>actors.cars.includes(mesh)||mesh===actors.fleet.buses[0].bus)
   .map(([,x,,z])=>[x,z])
 }
 // Follow the actual EV around bends and across the district change.
 export function scenicClearance(from,to,open){
  state.region.lines=[]
  roadTrip=null
  if(town!==from)enterTownFixture(from)
  travelTo=to
  boardRegion(false,from===5||to===5?'drive':'')
  const j=roadTrip
  if(j.boarding){journeyStep(3);action('enterCar')}
  if(j.coast)j.auto=true
  j.road={open,factor:1}
  j.fast=3
  let clearance=Infinity
  for(let n=0;n<3000&&roadTrip;n++){
   t+=.1
   journeyStep(.1)
   if(!roadTrip)break
   riverActors(j,(mesh,x,y,z)=>{
    if(!actors.cars.includes(mesh))return
    const dx=x-pos.x,dz=z-pos.z
    if(abs(dx*sin(j.spin)+dz*cos(j.spin))<6)
     clearance=min(clearance,abs(dx*cos(j.spin)-dz*sin(j.spin)))
   })
  }
  return {clearance,arrived:!roadTrip&&town===to}
 }
 export {pos}
`)
const main={id:0,slot:0,path:[[0,-100],[0,50]],stops:[0,75,150],start:0}
const trip={dir:1,origin:-40,dest:62,z:-25}
g.pos.set(-2.65,1.256,-25)
const visible=(j,l)=>g.sampleTraffic(j,12.5,l)
const overlaps=([x,z])=>Math.hypot(x-g.pos.x,z-g.pos.z)<2
assert(visible(null,main).some(overlaps))
assert(!visible(trip,main).some(overlaps),'EV passes through a local bus at the middle stop')
assert.equal(visible(trip,{...main,path:[[51,-100],[51,50]]}).length,1)
assert(visible({...trip,train:true},main).some(overlaps))
assert(visible({...trip,river:true,walk:true,s:0},main).some(overlaps))

g.enterTownFixture(4)
for(const dir of [-1,1]){
 const northSouth={dir,origin:dir>0?12:534,dest:dir>0?534:12,z:54.5}
 g.pos.set(-dir*2.65,1.256,54.5)
 // Westbound Route 9 crosses Main at z=54.5.
 const time=(232+632-348-g.pos.x)/10.6
 const near=([x,z])=>Math.hypot(x-g.pos.x,z-g.pos.z)<3
 assert(g.sampleTraffic(null,time).some(near))
 assert(!g.sampleTraffic(northSouth,time).some(near),'Route 9 crosses the occupied EV lane')
 const west={dir,west:true,origin:-108,dest:-236,z:-145}
 g.pos.set(-145,1.321,57-2.75*dir)
 const bridge={id:4,slot:0,path:[[-210,57],[105,57]],stops:[0,315],start:0}
 assert(!g.sampleTraffic(west,10,bridge).some(([x,z])=>Math.abs(z-g.pos.z)<2.4))
}
for(const [from,to] of [[0,4],[4,0],[0,5],[5,0]])for(const open of [false,true]){
 const {clearance,arrived}=g.scenicClearance(from,to,open)
 assert(arrived)
 assert(Number.isFinite(clearance)&&clearance>2.3,`Route ${from} to ${to}, open=${open}, clearance=${clearance}`)
}
console.log('EV clearances at bus stops, Stillwater, Mill River and Coast Road passed')
