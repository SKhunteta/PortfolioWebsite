import assert from 'node:assert/strict'
import {syncVehicles} from '../public/after-the-rain/vehicles.js'
import {canDrive} from '../public/after-the-rain/sprawl.js'
import {restoreParking} from '../public/after-the-rain/parking.js'
import {vehicleMeshes} from '../public/after-the-rain/carModels.js'
import {models,modelOf,ageCars,carBudget,carValue,driveCost,fitsBay,isAvailable,transportCost} from '../public/after-the-rain/ownership.js'

const s={day:0,weather:2,lots:[{style:6},{style:6,stack:true},{style:6,deck:true}],
 region:{auto:1,roads:1,humanEV:Array(6).fill(48),plots:Array.from({length:8},()=>[]),parking:restoreParking()}}
s.region.parking[0].curb=1
const people=new Map()
for(let id=1;id<130;id++){
 const h={id,pay:id===1?1200:11000,rent:id===1?1150:1500},members=[id*4,id*4+1]
 for(const n of members)people.set(n,{id:n,age:31,status:'housed',i:3,d:0,h,members})
}
syncVehicles(s,people)
const cars=s.vehicles.cars
assert.deepEqual(new Set(cars.map(c=>c.model)),new Set([0,1,2,3,4,5]))
for(const c of cars){
 if(c.model===4||c.owner===null)assert.ok(c.ev)
 if(c.owner!==null)assert.ok(canDrive(s,people.get(c.owner)))
 assert.ok(fitsBay(c,c.site===-3?'curb':c.site===1?'lift':'standard'))
 assert.ok(carValue(c)>0)
}
assert.ok(!cars.some(c=>c.owner===4||c.owner===5))
assert.equal(fitsBay({model:2},'lift'),false)
assert.equal(fitsBay({model:4},'underground'),false)
assert.equal(fitsBay({model:3},'curb'),false)
assert.ok(driveCost({ev:false,model:3},30)>driveCost({ev:false,model:0},30))
assert.equal(modelOf({model:1}).name,'Sedan')
const meshes=vehicleMeshes({box(){},pole(){},stampMesh(){},end:()=>({})})
for(const list of Object.values(meshes))assert.equal(list.length,models.length*2)

// A lease pays once for all its members. Monthly permit rates change
// immediately, including on non-driving days.
const owner=people.get(cars.find(c=>c.owner!==null).owner)
const start=carBudget(s,owner)
assert.equal(start.total,transportCost(s,owner.h))
assert.ok(start.total>0&&start.disposable===start.pay-start.rent-start.total)
s.region.parking[0].permit=100
const paid=carBudget(s,owner)
assert.equal(paid.total-start.total,100*paid.cars)
assert.deepEqual(paid,carBudget(s,people.get(owner.members[1])))

const ev=cars.find(c=>c.ev&&c.owner!==null),pod=cars.find(c=>c.owner===null)
const plan={cars:new Map([[ev.id,[{km:12.5,fee:2},{km:13,fee:0}]]])}
ev.wear=16000
ev.age=1824
const odometer=ev.km,market=carValue(ev),autoOdometer=pod.km
const storm=structuredClone(s)
storm.weather=3
ageCars(s,plan)
ageCars(s,plan)
ageCars(storm,plan)
assert.equal(ev.km,odometer+25.5)
assert.equal(ev.age,1825)
assert.ok(ev.visits>=2&&carValue(ev)<market)
assert.ok(!isAvailable(ev)&&ev.lastBill>0)
assert.ok(pod.km>autoOdometer)
assert.ok(storm.vehicles.cars.find(c=>c.id===ev.id).energy>ev.energy)
assert.ok(storm.vehicles.cars.find(c=>c.id===pod.id).km<pod.km)
const after=ev.km
while(ev.repairDays){
 s.day++
 ageCars(s,plan)
 assert.equal(ev.km,after)
}
assert.ok(isAvailable(ev))

// Reconciliation is idempotent and high-mileage retirement is irreversible.
s.day++
syncVehicles(s,people)
const copy=JSON.parse(JSON.stringify(s))
syncVehicles(copy,people)
assert.deepEqual(copy.vehicles,s.vehicles)
const old=s.vehicles.cars.find(c=>c.id===ev.id)
old.km=235001
const serial=s.vehicles.serial
syncVehicles(s,people)
const replacement=s.vehicles.cars.find(c=>c.owner===old.owner)
assert.ok(replacement.id>serial)
assert.equal(replacement.km,0)
assert.equal(replacement.age,0)
assert.equal(replacement.ev,old.ev)
assert.equal(replacement.repairDays,0)
assert.ok(!s.vehicles.cars.some(c=>c.id===old.id))
console.log('Household car costs, body types, bay limits, daily mileage, weather, repairs, depreciation, retirement and persistence passed')
