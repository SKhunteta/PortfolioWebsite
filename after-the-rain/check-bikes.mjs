import assert from 'node:assert/strict'
import {sketch,laneValid,laneCost,laneQuote,placeDock,restoreBikes,newBikes,network,bikeShift,bikeAccess,upkeep,served,ridership,riderCount,riderAt,paintSegments,dockPose,docked,limits} from '../public/after-the-rain/bikes.js'
import {normalizeRegion,network as railNetwork,carShare} from '../public/after-the-rain/region.js'

// Lanes snap to street centrelines exactly like bus routes.
const path=sketch(0,[[-50,-51],[-25,-48],[-1,-51],[1,-23],[1,0],[46,0]])
assert.deepEqual(path,[[-50,-50],[0,-50],[0,0],[46,0]])
const lane={id:0,path}
assert.ok(laneValid(lane))
assert.equal(laneCost(lane),18)
assert.ok(!laneValid({id:0,path:[[0,0],[5,0]]}),'lanes need 20 m')
assert.ok(!laneValid({id:1,path}),'North Basin shares the Alderton plan')
assert.ok(!laneValid({id:0,path:[[3,3],[40,3]]}),'lanes stay on streets')
for(const id of [2,3,4,5]){
 const p=sketch(id,[[-53,-21],[-2,-22],[0,-10],[0,50],[1,57],[88,58]])
 assert.ok(laneValid({id,path:p}))
}

// Docks snap to the street and keep their spacing and per-town limit.
const b=newBikes()
b.lanes.push(lane)
const first=placeDock(b,0,[3,-30])
assert.deepEqual(first.dock,{id:0,x:0,z:-30})
b.docks.push(first.dock)
assert.match(placeDock(b,0,[1,-20]).error,/apart/)
assert.match(placeDock(b,0,[25,-25]).error,/closer/)
const second=placeDock(b,0,[51,-80]).dock
assert.deepEqual(second,{id:0,x:51,z:-80})
b.docks.push(second)
const full=newBikes()
for(let i=0;i<limits.docks;i++)full.docks.push({id:2,x:0,z:-100+i*limits.spacing})
assert.match(placeDock(full,2,[156,0]).error,/most docks/)

// Network effects: lanes and linked docks take trips out of cars.
assert.deepEqual(network(b,0),{lanes:1,metres:146,docks:2,linked:1})
assert.equal(bikeShift(newBikes(),0),0)
assert.ok(bikeShift(b,0)>0)
assert.equal(bikeShift(b,2),0,'other towns are unaffected')
assert.ok(bikeShift(b,0)<=12&&bikeAccess(b)<=10)
assert.ok(upkeep(b)>0&&upkeep(newBikes())===0)
const homes=[{x:4,z:-30,count:5},{x:120,z:-80,count:7}]
assert.deepEqual(served(homes,b,0),{total:12,covered:5})

// Duplicate, reversed, retraced and overlapping streets earn one benefit.
const cross=(a,b)=>({id:0,path:[[a,-50],[b,-50]]})
const whole=cross(-56,155),reverse=cross(155,-56)
const single={...newBikes(),lanes:[whole]}
const repeated={...newBikes(),lanes:Array.from({length:8},(_,i)=>i%2?whole:reverse)}
assert.equal(network(repeated,0).metres,211)
assert.equal(bikeShift(repeated,0),2)
assert.equal(bikeAccess(repeated),bikeAccess(single))
assert.equal(upkeep(repeated),upkeep(single))
assert.equal(riderCount(repeated,0,480,0),riderCount(single,0,480,0))
assert.deepEqual(laneQuote(single,reverse),{metres:0,cost:0})
assert.deepEqual(laneQuote(single,cross(-20,100)),{metres:0,cost:0})
assert.deepEqual(restoreBikes(JSON.parse(JSON.stringify(repeated))),{...single,lanes:[reverse]})
const left=cross(-50,50),right=cross(100,0)
const shared={lanes:[left,right],docks:[{id:0,x:25,z:-50}],rides:3}
assert.deepEqual(network(shared,0),{metres:150,lanes:2,docks:1,linked:1})
assert.deepEqual(restoreBikes(shared),shared)
assert.deepEqual(laneQuote({...shared,lanes:[left]},right),{metres:50,cost:10})
assert.deepEqual(laneQuote(shared,cross(-25,90)),{metres:0,cost:0})
assert.deepEqual(laneQuote(shared,cross(150,0),right),{metres:100,cost:4})
assert.deepEqual(laneQuote(shared,cross(150,50),right),{metres:100,cost:4})
const backtrack={id:0,path:[[-50,-50],[50,-50],[0,-50],[0,0]]}
assert.equal(laneCost(backtrack),18)
assert.deepEqual(laneQuote(shared,backtrack),{metres:50,cost:10})
const vertical=id=>({id,path:[[0,-100],[0,50]]})
const separate={...newBikes(),lanes:[vertical(0),vertical(2)]}
assert.equal(upkeep(separate),.7)
assert.deepEqual(restoreBikes(separate),separate)
assert.equal(network({...single,lanes:[whole,vertical(0)]},0).metres,361)

// Riders: fewer in rain and at night; motion is continuous and on the lane.
assert.ok(ridership(8*60,0)>ridership(8*60,1))
assert.ok(ridership(8*60,0)>ridership(3*60,0))
assert.ok(riderCount(b,0,8*60,0)>riderCount(b,0,8*60,1))
assert.equal(riderCount(b,2,8*60,0),0)
let prev
for(let n=0;n<2000;n++){
 const q=riderAt(lane,3,n*.05,()=>3.6)
 assert.ok([q.x,q.z,q.angle].every(Number.isFinite))
 if(prev)assert.ok(Math.hypot(prev.x-q.x,prev.z-q.z)<8,'riders cannot jump')
 // Every rider stays within the street, never on the centreline.
 const g=Math.min(...[[-50,0,-50,'ew'],[0,-50,0,'ns'],[0,46,0,'ew']].map(([a,b2,c,dir])=>dir==='ew'?(q.x>=Math.min(a,b2)-4&&q.x<=Math.max(a,b2)+4?Math.abs(q.z-c):99):(q.z>=-54&&q.z<=4?Math.abs(q.x-c):99)))
 assert.ok(g<=3.7,'rider '+n+' strayed '+g)
 prev=q
}
const tiles=paintSegments(lane,()=>3.6)
assert.ok(tiles.length>0&&tiles.length%2===0)
assert.ok(tiles.every(([x,z])=>Number.isFinite(x)&&Number.isFinite(z)))
const pose=dockPose({id:0,x:0,z:-30},()=>7)
assert.deepEqual([pose.x,pose.z,pose.angle],[7,-30,0])
for(let m=0;m<1440;m+=30){const n=docked(first.dock,m);assert.ok(n>=1&&n<=6)}

// Saves: round trip, migration from older cities and rejection of bad data.
const city={transit:0};normalizeRegion(city)
assert.deepEqual(city.region.bikes,newBikes(),'older cities start with no bike network')
const was=carShare(city,railNetwork(city.region),5,[])
city.region.bikes=b
assert.ok(carShare(city,railNetwork(city.region),5,[])<was)
const load=JSON.parse(JSON.stringify(city));normalizeRegion(load)
assert.deepEqual(load.region.bikes,{lanes:[lane],docks:[first.dock,second],rides:0})
const junk=restoreBikes({lanes:[null,{id:0,path:[[1,2],[9,9]]},lane],docks:[{id:0,x:3,z:3},first.dock,first.dock,{id:9,x:0,z:0}],rides:-4})
assert.deepEqual(junk,{lanes:[lane],docks:[first.dock],rides:0})
console.log('Bike lanes, docks, network effects, riders, paint and save migration passed')
