import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {roster,syncPeople} from '../public/after-the-rain/people.js'
import {buildTravel,carLocation,travelPlan} from '../public/after-the-rain/travelChoices.js'
import {activity,itinerary,commuteEnd} from '../public/after-the-rain/routines.js'
import {drivingPose} from '../public/after-the-rain/roadRoutes.js'
import {canDrive} from '../public/after-the-rain/sprawl.js'
import {restoreParking} from '../public/after-the-rain/parking.js'

const game=await loadGame('export {state,coords,restoreCity}')
const {state:s,coords}=game
const rebuild=city=>buildTravel(city,roster(city),coords)
const first=rebuild(s)
assert.ok(first.cars.size>0)
assert.equal(travelPlan(s),first)
const cars=new Map(s.vehicles.cars.map(c=>[c.id,c]))
const original=JSON.stringify(s.vehicles)
const money=s.cash
function verify(city,plan){
 const all=roster(city)
 for(const [id,legs] of plan.cars){
  const car=city.vehicles.cars.find(c=>c.id===id)
  assert.ok(!car.repairDays)
  assert.equal(carLocation(city,id,0).kind,'home')
  assert.equal(carLocation(city,id,1439).kind,'home')
  assert.equal(legs.at(-1).x,legs[0].fromX)
  assert.equal(legs.at(-1).z,legs[0].fromZ)
  for(const [i,t] of legs.entries()){
   const driver=all.get(t.driver)
   assert.ok(canDrive(city,driver)&&driver.members.includes(car.owner))
   assert.equal(driver.d,t.d)
   assert.equal(t.car,id)
   assert.ok(!i||legs[i-1].end<=t.start)
   assert.ok(t.end>t.start&&t.km>0&&t.fee>=0)
   assert.ok([t.fromX,t.fromZ,t.x,t.z].every(Number.isFinite))
   const minute=(t.start+t.end)/2
   const a=activity(city,driver,coords,minute)
   assert.equal(a.how,'drive')
   assert.equal(a.trip,t)
   const pose=drivingPose(t,a.u,city.region.grid)
   assert.ok(pose?.car===id&&Number.isFinite(pose.x+pose.z))
   assert.equal(carLocation(city,id,minute).kind,'drive')
   if(t.home){
    assert.equal(carLocation(city,id,t.end).kind,'home')
    continue
   }
   const stop=carLocation(city,id,t.end)
   assert.equal(stop.kind,'visitor')
   assert.equal(stop.parking,t.parking)
   assert.equal(t.parking.car,id)
   assert.equal(t.parking.end,legs[i+1].start)
   const spaces=plan.parking[t.d].parked(t.end)
   assert.equal(spaces.length,new Set(spaces.map(v=>v.site+'/'+v.bay)).size)
   assert.equal(spaces.filter(v=>v.car===id).length,1)
  }
  assert.ok(legs.at(-1).home)
 }
 for(const [id,choice] of plan.people){
  const p=all.get(id),steps=itinerary(city,p,coords)
  assert.ok(steps.every((k,i)=>!i||k.t>steps[i-1].t))
  if(choice.mode==='drive'){
   assert.ok(choice.trips.at(-1).home)
   assert.equal(choice.trips.at(-1).index+1,commuteEnd(steps),'Park at home before any separate evening outing')
   assert.equal(choice.shared,cars.get(choice.car).owner!==id)
  }
  if(choice.mode==='bike')assert.equal(steps[1].how,'bike')
 }
}
verify(s,first)
const signature=p=>[...p.cars].map(([id,legs])=>[id,legs.map(t=>[t.driver,t.start,t.end,t.x,t.z,t.fee])])
const copy=JSON.parse(JSON.stringify(s))
game.restoreCity(copy)
assert.deepEqual(signature(rebuild(copy)),signature(first),'Restoring a day must keep the trip plan')
assert.deepEqual(signature(rebuild(s)),signature(first))
assert.equal(s.cash,money)
assert.equal(JSON.stringify(s.vehicles),original)
// An adult can use the family car. Overlapping daily tours cannot both use it.
let shared=false
for(let day=0;day<12;day++){
 s.day=day
 const plan=travelPlan(s)
 if(plan.towns[0].shared){shared=true;verify(s,plan);break}
}
assert.ok(shared)
s.day=0
const car=cars.get(first.cars.keys().next().value)
car.repairDays=1
assert.ok(!rebuild(s).cars.has(car.id))
car.repairDays=0
const before=rebuild(s)
s.weather=4
const snow=travelPlan(s)
assert.notEqual(before,snow)
assert.notDeepEqual(signature(snow),signature(before))
s.weather=0
s.region.parking=restoreParking()
s.region.parking[0].hourly=8
const costly=rebuild(s)
assert.ok(costly.towns[0].drive<first.towns[0].drive)
assert.ok(costly.towns[0].fees>=0)
s.region.parking[0].hourly=0
s.region.parking[0].curb=2
const available=rebuild(s)
assert.ok(available.parking[0].summary().capacity>first.parking[0].summary().capacity)
assert.ok(available.towns[0].drive>first.towns[0].drive)
s.transit=2
syncPeople(s,coords)
const transit=travelPlan(s)
assert.ok(transit.towns[0].transit>first.towns[0].transit)
s.region.bikes.lanes=[{id:0,path:[[0,-100],[0,50]]}]
s.region.bikes.docks=[{id:0,x:0,z:0},{id:0,x:0,z:50}]
assert.ok(rebuild(s).towns[0].bike>transit.towns[0].bike)
console.log('Daily transportation decisions, household sharing, trip timing, parking, weather, repairs and restore passed')
