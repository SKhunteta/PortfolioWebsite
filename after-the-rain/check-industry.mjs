import assert from 'node:assert/strict'
import {islandWater} from "../public/after-the-rain/islands.js"
import {normalizeRegion} from '../public/after-the-rain/region.js'
import {scheduleYard,advanceYard,order,powerReport,restoreIndustry,yardPhase} from '../public/after-the-rain/industry.js'
import {industryPanel} from '../public/after-the-rain/industryPanel.js'
import {industryMotion,movingKit,shipyard,powerhouse} from '../public/after-the-rain/industryScene.js'

for(const x of [-59.75,-52.25]){
 assert.ok(islandWater(x,34))
 for(let z=28;z<=46;z+=.25)assert.ok(!islandWater(x,z,true))
}
assert.ok(islandWater(-56,34,true))
const city={cash:2000,weather:0,housing:{areas:[{sites:[{leases:Array(540)}]}]}}
normalizeRegion(city)
assert.equal(powerReport(city).net,0)
for(const key of ['tug','shop','trawler','second','storage','cable','unknown'])assert.equal(order(city,key),undefined)
assert.equal(city.cash,2000)
assert.ok(order(city,'yard'))
assert.equal(order(city,'yard'),undefined)
assert.equal(city.cash,1790)
assert.equal(order({...city,cash:10},'shop'),undefined)
assert.equal(powerReport(city).maintenance,7)
city.region.sea.levels[0]=1
assert.equal(powerReport(city).maintenance,9)
assert.ok(order(city,'trawler'))
assert.equal(order(city,'trawler'),undefined)
assert.equal(powerReport(city).yard,5)
const s=city.region.industry
advanceYard(city,0)
assert.equal(yardPhase(s.job).lift,0)
advanceYard(city,15)
assert.equal(yardPhase(s.job).lift,1)
const resumed=JSON.parse(JSON.stringify(city))
normalizeRegion(resumed)
assert.deepEqual(resumed.region.industry,s)
advanceYard(resumed,19)
assert.equal(yardPhase(resumed.region.industry.job).label,'Launching')
assert.equal(advanceYard(resumed,3).pay,59)
assert.equal(advanceYard(resumed,100),undefined)
assert.equal(resumed.region.industry.done,1)
assert.equal(resumed.cash,1790-18+59)
assert.equal(powerReport(resumed).yard,2)
assert.ok(order(resumed,'shop'))
assert.ok(order(resumed,'tug'))
assert.equal(powerReport(resumed).yard,8)
assert.equal(advanceYard(resumed,65).pay,122)
assert.equal(resumed.region.industry.done,2)

// Orders are per calendar day, independent of the displayed hour and speed.
const panel=state=>industryPanel(state,0,'yard',{btn:id=>id,row:(k,v)=>k+' '+v,money:String})
const auto=structuredClone(resumed)
auto.day=1
auto.cash=0
assert.equal(scheduleYard(auto),true)
assert.equal(auto.region.industry.job.type,1)
assert.equal(scheduleYard(auto),false)
normalizeRegion(auto)
assert.equal(advanceYard(auto,64).pay,84)
assert.equal(auto.cash,84)
assert.ok(scheduleYard(auto))
assert.equal(advanceYard(auto,36).pay,41)
assert.equal(scheduleYard(auto),false)
assert.equal(auto.cash,125)
resumed.region.industry.automatic=false
const paid=resumed.cash
const loaded=JSON.parse(JSON.stringify(resumed))
normalizeRegion(loaded)
for(const speed of [0,1,5,60]){
 loaded.speed=speed
 loaded.minute=0
 for(const key of ['trawler','tug'])assert.equal(order(loaded,key),undefined)
}
assert.equal(loaded.cash,paid)
assert.doesNotMatch(panel(loaded),/invest-(trawler|tug)/)
assert.match(panel(loaded),/Harbor tug rebuild Next at midnight/)
loaded.day=1
assert.match(panel(loaded),/invest-tug/)
assert.equal(order({...loaded,cash:0},'tug'),undefined)
assert.ok(order(loaded,'tug'))
assert.equal(advanceYard(loaded,63),undefined)
loaded.day=2
normalizeRegion(loaded)
assert.equal(order(loaded,'tug'),undefined) // yesterday's vessel still on lift
assert.equal(advanceYard(loaded,1).pay,122)
assert.ok(order(loaded,'tug'))
assert.equal(advanceYard(loaded,64).pay,122)
for(let i=0;i<50;i++)assert.equal(order(loaded,'tug'),undefined)
assert.equal(loaded.cash,paid+2*(122-38))
assert.ok(order(loaded,'trawler'))

const legacy=JSON.parse(JSON.stringify(loaded))
delete legacy.region.industry.bookedOn
normalizeRegion(legacy)
assert.equal(advanceYard(legacy,36).pay,59)
assert.equal(order(legacy,'trawler'),undefined)
assert.ok(order(legacy,'tug'))

for(const k of ['shop','plant','second','storage'])assert.ok(order(city,k))
city.weather=3
const isolated=powerReport(city)
assert.equal(isolated.imports,5)
assert.equal(isolated.generated,20)
assert.ok(order(city,'cable'))
const wet=powerReport(city)
assert.equal(wet.imports,0)
assert.equal(wet.net-isolated.net,9)
assert.equal(wet.charge,6)
assert.equal(s.charge,0) // Previewing a bill must never settle it.
for(let i=0;i<5;i++)s.charge=powerReport(city).next
assert.equal(s.charge,18)
city.weather=2
assert.equal(powerReport(city).discharge,10)
for(let i=0;i<3;i++)s.charge=powerReport(city).next
assert.equal(s.charge,0)
assert.equal(powerReport(city).imports,10)
city.region.rail[3]=true
assert.equal(powerReport(city).imports,11)
assert.deepEqual(restoreIndustry({yard:'true',plant:1,cable:true,charge:1e12,job:{type:0,left:15}}),restoreIndustry())
assert.equal(restoreIndustry({yard:true,job:{type:1,left:35}}).job,null)
assert.equal(restoreIndustry({yard:true,job:{type:0,left:-1}}).job,null)

let id=0
function shape(...args){assert.ok(args.flat().every(Number.isFinite))}
const kit={box:shape,quad:shape,pole:shape,flat:shape,concrete:1,wood:2,sign:()=>{},end:()=>++id}
shipyard(kit,s)
powerhouse(kit,s)
const actors={industry:movingKit(kit),marine:{boats:[101,102,103]}}
const seen=[]
function push(mesh,...coords){assert.ok(mesh);shape(...coords);seen.push(mesh)}
for(const town of [4,6])industryMotion(town,s,actors,push,2)
assert.equal(seen.filter(x=>x===actors.industry.rotor).length,2)
assert.ok(seen.includes(101))
console.log('Shipyard jobs, energy dispatch, legacy saves, settlement previews and machinery passed')
