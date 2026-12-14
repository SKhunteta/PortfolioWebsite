import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {pipCar,traffic,spaces,syncVehicles,plate} from '../public/after-the-rain/vehicles.js'
import {garage} from '../public/after-the-rain/garages.js'
import {priceOf,preset,restore} from '../public/after-the-rain/plots.js'
import {roster,syncPeople} from '../public/after-the-rain/people.js'
import {setUse,station} from '../public/after-the-rain/fuel.js'

const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const game=await loadGame(`
 export {state,coords,survey,restoreCity,parseCity,save,saveKey,advanceDays,simulate,regionChange,editor,draft,price,submit,action,moveActors,moving,actors}
`)
const s=game.state
function verify(city){
 const ids=new Set([pipCar.id]),bays=new Set(),owners=new Set()
 for(const c of city.vehicles.cars){
  assert.ok(!ids.has(c.id)&&Number.isSafeInteger(c.id)&&c.id<=city.vehicles.serial)
  ids.add(c.id)
  const bay=[c.d,c.site,c.bay].join('/')
  assert.ok(!bays.has(bay),bay)
  bays.add(bay)
  assert.ok(c.bay>0&&c.site>=-1)
  const p=(c.d?city.region.plots[c.d]:city.lots)[c.site]
  if(p)assert.ok(c.bay<=spaces(p,c.d,c.site))
  else assert.equal(c.site,-1)
  if(c.owner===null)assert.ok(c.ev)
  else{
   const owner=roster(city).get(c.owner)
   assert.ok(!owners.has(c.owner)&&owner.age>=18&&owner.status==='housed'&&owner.d===c.d)
   if(p&&p.style!==6)assert.equal(owner.i,c.site)
   owners.add(c.owner)
  }
 }
 for(const d of [0,2,3,4,5]){
  const t=traffic(city,d)
  assert.ok(t.total>=t.cars.length)
  assert.equal(t.parked.length+t.driving.length+t.visits.size,t.cars.length)
  for(const c of t.active)if(t.visits.has(c.id)){
   const site=(d?city.region.plots[d]:city.lots)[t.visits.get(c.id)]
   assert.equal(station(site),c.ev?1:2)
  }
 }
}
function restoreGame(){
 assert.ok(game.save())
 const copy=game.parseCity(storage.get(game.saveKey))
 game.restoreCity(copy)
 verify(copy)
 assert.deepEqual(copy.vehicles,s.vehicles)
 return copy
}
verify(s)
assert.equal(plate(pipCar.id),'ATR-00001')
assert.equal(traffic(s,0).total,40)
assert.equal(spaces(s.lots[24],0,24),0)
const before=structuredClone(s.vehicles)
function renovate(kind,cost){
 const cash=s.cash
 game.editor(0)
 game.draft.garage=kind
 assert.equal(game.price().cost,cost)
 game.submit()
 assert.equal(s.cash,cash-cost)
 game.simulate(7)
 assert.equal(s.lots[0].garage,kind)
 assert.equal(game.survey().budget.garages,kind)
 assert.equal(traffic(s,0).total,40+garage(s.lots[0]).spaces)
 verify(s)
}
renovate(1,85)
assert.equal(s.vehicles.cars.filter(c=>!c.d&&c.site===0).length,4)
assert.equal(s.vehicles.cars[0].id,before.cars[0].id)
restoreGame()
renovate(2,240)
assert.equal(s.vehicles.cars.filter(c=>!c.d&&c.site===0).length,8)
restoreGame()
renovate(0,15)
assert.ok(!s.vehicles.cars.some(c=>!c.d&&c.site===0))
const apartment=preset(1)
for(const [kind,price] of [[1,85],[2,240]]){
 const building={...apartment,garage:kind}
 assert.equal(priceOf(building)-priceOf(apartment),price)
 assert.equal(restore([building])[0].garage,kind)
}
assert.equal(garage({...apartment,garage:'1'}).spaces,0)
const lot=preset(6)
for(const [type,n] of [[0,6],[3,12],[1,0],[2,0]]){
 setUse(lot,type)
 assert.equal(spaces(lot,2,0),n)
}
setUse(s.lots[2],1)
setUse(s.lots[19],2)
syncPeople(s,game.coords)
assert.equal(traffic(s,0).total,28)
assert.ok(!s.vehicles.cars.some(c=>!c.d&&c.site>=0))
for(const minute of [0,360,740,1067,1340]){
 s.minute=minute
 verify(s)
 game.moveActors(.016)
 const shown=game.moving.filter(([mesh])=>game.actors.cars.includes(mesh)).map(v=>v[5])
 assert.ok(shown.length>0)
 assert.equal(new Set(shown).size,shown.length)
 assert.ok(shown.every(id=>s.vehicles.cars.some(c=>c.id===id)))
}
for(const auto of [4,0,3,2,1]){
 game.regionChange('auto',auto)
 verify(s)
 if(auto===4)assert.ok(s.vehicles.cars.every(c=>c.owner===null&&c.ev))
 if(!auto)assert.ok(s.vehicles.cars.every(c=>c.owner!==null))
}
// Building charging infrastructure changes actual registered cars too.
// Existing vehicles keep their fuel. Replacements get fresh plates.
const initialEVs=traffic(s,0).drivers.filter(c=>c.ev).length
const issued=new Map(s.vehicles.cars.map(c=>[c.id,c.ev]))
game.advanceDays(40)
assert.ok(traffic(s,0).drivers.filter(c=>c.ev).length>initialEVs)
for(const c of s.vehicles.cars)if(issued.has(c.id))assert.equal(c.ev,issued.get(c.id))
const copy=restoreGame()
const prior=copy.vehicles.cars[0],people=roster(copy)
const tenant=people.get(prior.owner)
tenant.i=1
copy.lots[1].garage=1
syncVehicles(copy,people)
const relocated=copy.vehicles.cars.find(c=>c.id===prior.id)
assert.equal(relocated.owner,tenant.id)
assert.equal(relocated.site,1)
verify(copy)
people.get(prior.owner).status='away'
copy.vehicles.cars.push({...prior},null,{id:1,owner:null,ev:true,d:0})
syncVehicles(copy,people)
assert.ok(!copy.vehicles.cars.some(c=>c.owner===prior.owner||c.id===prior.id))
verify(copy)
delete copy.vehicles
game.restoreCity(copy)
verify(copy)
console.log('Vehicles passed · unique plates, adult owners, reserved spaces, traffic, station visits, garage budgets, retirement and save migration')
