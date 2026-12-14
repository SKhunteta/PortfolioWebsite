import assert from 'node:assert/strict'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {develop,toggleZone,zoningPanel} from '../public/after-the-rain/development.js'
import {handover,renew,initHousing,asking} from '../public/after-the-rain/housing.js'
import {initPeople} from '../public/after-the-rain/people.js'
import {initEconomy,markets} from '../public/after-the-rain/economy.js'
import {preset,units} from '../public/after-the-rain/plots.js'
import {restoreParking} from '../public/after-the-rain/parking.js'
import {canDrive,accessAt,canReachJob,sprawlDemand,socialReach,townAccess,sprawlPanel} from '../public/after-the-rain/sprawl.js'

function city(){
 const s={region:newRegion(),trust:70,lots:[],day:0,cash:500}
 s.region.demand=420
 s.region.auto=0
 initHousing(s,[],2042)
 return s
}
function run(s,days){
 for(let j=0;j<days;j++){
  s.day++
  develop(s,2042,(d,i,p)=>handover(s,[],2042,d,i,p.customName,'insert'))
  renew(s,[],2042,(d,i)=>s.region.plots[d][i].customName)
 }
}
const s=city(),r=s.region,d=2
const permits=()=>zoningPanel(s,d,(id,title)=>id+' '+title)
r.highways[1]=-5
assert.doesNotMatch(permits(),/Detached house/)
r.highways[1]=90
assert.match(permits(),/Detached house/)
assert.match(permits(),/Two storefronts/)
toggleZone(s,'zone-compact-2')
assert.doesNotMatch(permits(),/Detached house/)
const compact=structuredClone(s)
toggleZone(s,'zone-compact-2')
run(s,260)
run(compact,260)
assert.equal(compact.region.plots[d].length,0)
assert.deepEqual(r.plots[d].map(p=>p.style),[7,8])
assert.equal(r.plots[d][1].layout,1)
assert.equal(s.cash,500)
assert.ok(sprawlDemand(r,d)>0)
assert.equal(sprawlDemand(r,4),0)
assert.equal(s.housing.areas[d].sites[0].leases.length,1)
const copy=structuredClone(s)
normalizeRegion(copy)
initHousing(copy,[],2042)
assert.deepEqual(copy.region.plots[d].map(p=>p.style),[7,8])
assert.equal(copy.region.plots[d][1].layout,1)
assert.equal(copy.region.life[d].privateSite,r.life[d].privateSite)
// Check the finite number of shoppers and that each frontage only gets
// a share. Retiring the road leaves the building, but the passersby go away.
Object.assign(copy,{minute:720,jobs:[],transit:0,weather:2})
initPeople(copy,[])
initEconomy(copy)
const shop=copy.region.plots[d][1]
shop.tenants=[{k:4,staff:[],jobs:2},{k:30,staff:[],jobs:1}]
const market=()=>markets(copy,[])[d].busy
const first=market()
assert.equal(first.length,2)
assert.equal(first.reduce((n,u)=>n+u.highway,0),48)
copy.region.highways[1]=null
assert.ok(market().every((u,i)=>u.customers<first[i].customers))
const before=townAccess(s,[],d)
assert.equal(before.homes,1)
assert.equal(before.shops,1)
assert.ok(before.commute>accessAt(s,d,0,0).commute)
const candidates=Array.from({length:40},(_,i)=>({age:34,id:i+1,d,i:0}))
const pedestrian=candidates.find(p=>!canDrive(s,p))
const motorist=candidates.find(p=>canDrive(s,p))
assert.ok(pedestrian&&motorist)
assert.ok(!canDrive(s,{...motorist,age:17}))
assert.equal(canDrive(copy,pedestrian),false)
// A real distant shop on the far side of a town is unreachable on foot.
r.plots[d].push({...preset(8),x:16,z:-2})
assert.ok(!canReachJob(s,pedestrian,2))
assert.ok(canReachJob(s,motorist,2))
assert.ok(canReachJob(s,pedestrian,1))
const ties=socialReach(s,pedestrian)
r.lines=[{id:d,slot:0,path:[[0,0],[156,0]],stops:[0,156]}]
assert.ok(canReachJob(s,pedestrian,2))
assert.ok(socialReach(s,pedestrian)>ties)
const connected=townAccess(s,[],d)
assert.ok(connected.commute<before.commute)
assert.ok(connected.jobs>before.jobs&&connected.social>before.social)
assert.match(sprawlPanel(s,[],d,{row:(a,b)=>a+b,btn:(a,b)=>b}),/Compare towns/)
r.highways[1]=null
assert.doesNotMatch(permits(),/Detached house/)
assert.equal(sprawlDemand(r,d),3,'Existing houses and shops remain after the highway closes')

// Mandatory bays raise building costs. Even a privately financed block
// must include every required bay in its saved scheme.
const strict=city()
strict.region.parking=restoreParking()
strict.region.parking[2].minimum=1
strict.region.parking[3].minimum=.25
run(strict,1100)
assert.ok(strict.region.plots[2].length>0&&strict.region.plots[3].length>0)
assert.ok(strict.region.plots[2].every(p=>p.extraBays===units(p)))
assert.ok(strict.region.plots[3].every(p=>p.extraBays===Math.ceil(units(p)*.25)))
const house={...preset(7),x:1,z:-19}
const price=asking(s,[],2042,d,-1,house)
r.highways[1]=90
assert.ok(asking(s,[],2042,d,-1,house)<price)
// Compare otherwise identical households with and without financed cars.
const owner=city(),addr=[{x:20,z:0}]
owner.lots=[preset(7)]
initHousing(owner,addr,2100)
const tenant=owner.housing.areas[0].sites[0].leases[0]
Object.assign(tenant,{pay:5000,rent:1900,tenure:0,stress:0})
const renewLease=()=>renew(owner,addr,2100,()=>'Managed house')
renewLease()
assert.equal(tenant.stress,0)
owner.vehicles={cars:[{owner:tenant.id*4,d:0,site:0,age:20,model:1,energy:35,visits:0,bills:0}]}
renewLease()
assert.equal(tenant.stress,1)
console.log('Highway development, private permits, parking costs, noise discounts, non-driver opportunities and saves passed')
