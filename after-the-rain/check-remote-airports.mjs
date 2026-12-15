import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {airMovements,nextNorth,portsNorth,routesNorth} from '../public/after-the-rain/northernRoutes.js'
import {drawRemoteAirport,airportSites,airportCovered,offAirport,remoteAirActors,remoteAirPose,remoteAirKit} from '../public/after-the-rain/remoteAirports.js'

const finite=(...a)=>assert.ok(a.flat().every(Number.isFinite))
const kit={
 box:finite,quad:finite,pole:finite,tri:finite,table:finite,lamp:finite,tree:finite,flat:finite,
 end:()=>({}),sign:()=>{},facade:(x,z,y,f)=>{finite(x,z,y);f()},stampMesh:()=>{},
 wood:1,concrete:2,asphalt:3
}
const {actors}=await loadGame('export {actors}')
const bush=remoteAirKit(kit)
assert.equal(bush.rotors.length,8)
for(const {id,name} of portsNorth){
 const walls=[]
 drawRemoteAirport({...kit,block:(...a)=>{finite(a);walls.push(a)}},id)
 const clear=(x,z)=>!offAirport(x,z,id)&&!walls.some(([u,v,w,h])=>Math.abs(x-u)<w+.24&&Math.abs(z-v)<h+.24)
 const q=[[0,-108]],seen=new Set()
 for(const [x,z] of q){
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=x+i,b=z+j,key=a+','+b
   if(b>=-108||seen.has(key)||!clear(a,b)||!clear(x+i/2,z+j/2))continue
   seen.add(key);q.push([a,b])
  }
 }
 const [gate,...sites]=airportSites(id)
 assert.equal(gate.kind,'airport')
 assert.ok(gate.name.startsWith(name))
 for(const s of [gate,...sites]){
  assert.ok(seen.has(s.x+','+s.z),s.name)
  assert.ok(airportCovered(s.x,s.z,id))
 }
 assert.ok(!clear(0,gate.z-10))
 assert.ok(!airportCovered(0,-113,id))
 const flight=routesNorth.find(r=>r.to===id&&!r.sea)
 const {arrive}=nextNorth(flight,0),depart=nextNorth(routesNorth.find(r=>r.from===id&&!r.sea),0).depart
 for(const [at,sign,phase] of [[arrive,-1,'landing'],[depart,1,'airborne']]){
  let prev
  for(let j=0;j<=(id===9?140:280);j++){
   const f=airMovements(id,at+sign*j*.05)
   const pose=remoteAirPose(id,f)
   finite(pose)
   if(j)assert.ok(Math.abs(f[phase]-j*.05)<1e-6)
   assert.ok(pose[1]>=0)
   if(prev)assert.ok(Math.hypot(...pose.slice(0,3).map((p,k)=>p-prev[k]))<13,'Taxi jump at '+name)
   prev=pose
  }
 }
 for(const now of [arrive-6,arrive+5,depart-4,depart+4]){
  const meshes=new Set()
  const push=(item,...p)=>{assert.ok(item);finite(...p);meshes.add(item)}
  remoteAirActors({pos:{...gate,y:1.7},actors:{...actors,bush},flight:airMovements(id,now),minute:now%1440,t:9,push},id)
  assert.ok(meshes.has(id===10?bush.plane:actors.ellis.plane))
  assert.ok(meshes.has(actors.work.scan)||meshes.has(actors.work.bags))
  if(now===arrive+5)assert.ok(meshes.has(actors.ellis.bags[0]))
 }
}
const route=routesNorth.find(r=>r.to===10&&!r.sea)
const {depart}=nextNorth(route,0)
const flight=airMovements(9,depart-5)
assert.equal(flight.departureTown,10)
const stand=[]
remoteAirActors({pos:{...airportSites(9)[0],y:1.7},actors:{...actors,bush},flight,
 minute:(depart-5)%1440,t:6,push:(mesh,x)=>{if(x===0)stand.push(mesh)}},9)
assert.ok(stand.includes(bush.plane))
let cancellation
for(let d=0;d<120&&!cancellation;d++)cancellation=nextNorth(route,d*1440).missed
assert.ok(cancellation)
assert.equal(remoteAirPose(10,airMovements(10,cancellation.arrive)),undefined)
console.log('Three Longwater terminals, walking routes, gate coverage, scheduled flights, crew and baggage passed')
