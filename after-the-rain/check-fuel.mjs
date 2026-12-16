import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {evShare,advanceFleet,localFuel,stationScene,setUse,lotUse,station} from '../public/after-the-rain/fuel.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {preset,priceOf} from '../public/after-the-rain/plots.js'
import {powerReport} from '../public/after-the-rain/industry.js'
import {livability} from '../public/after-the-rain/livability.js'

const r=newRegion(),plain=preset(6),ev={...plain,fuel:1,x:80},gas={...plain,fuel:2,x:100}
assert.equal(priceOf(ev)-priceOf(plain),95)
assert.equal(priceOf(gas)-priceOf(plain),145)
for(let auto=0;auto<=4;auto++){
 r.auto=auto
 assert.equal(evShare(r),auto*25+(100-auto*25)*.2)
 const f=localFuel(r,2,[ev,ev,gas])
 assert.equal(f.gas,100-evShare(r))
 assert.equal(f.charging,evShare(r))
 assert.equal(f.upkeep,7)
 for(const kind of [1,2]){
  // Parked and fueling cars are drawn dynamically from the vehicle register.
  const signs=[]
  stationScene(kind,{box(){},sign:(...args)=>signs.push(args[5])})
  assert.match(signs[0],kind===1?/EV CHARGING/:/GAS/)
 }
}
assert.equal(localFuel(r,2,[gas]).fees,0)
assert.equal(localFuel(r,2,[gas]).upkeep,3)
assert.equal(localFuel(r,2,[ev]).load,1)
assert.equal(localFuel(r,2,[ev,ev]).load,2)
// Compare equal-sized fleets after the same number of civic days.
const district=newRegion()
district.plots[2]=[gas]
district.plots[3]=[ev]
const advance=(days,lots=[])=>{for(let i=0;i<days;i++)advanceFleet(district,lots)}
const visits=id=>localFuel(district,id,district.plots[id])
const startGas=visits(2),startEV=visits(3)
advance(1)
const first=evShare(district,3)
assert.ok(first>40&&first<42)
advance(29)
assert.ok(evShare(district,2)<40&&evShare(district,3)>first)
assert.ok(visits(2).gas>startGas.gas&&visits(3).charging>startEV.charging)
assert.ok(visits(3).fees>startEV.fees)
assert.equal(evShare(district,4),40)
const gasTown=evShare(district,2),evTown=evShare(district,3)
district.plots[2].push(gas)
district.plots[3].push(ev)
advance(30,[ev])
assert.ok(evShare(district,2)<gasTown&&evShare(district,3)>evTown)
assert.equal(evShare(district,1),evShare(district,0))
assert.ok(evShare(district,1)>40)
district.plots[2]=[ev]
district.plots[3]=[gas]
advance(90)
assert.ok(evShare(district,2)>40&&evShare(district,3)<40)
assert.equal(evShare(district,0),40)
district.auto=4
advance(60,[gas,gas])
assert.equal(evShare(district,0),100)
assert.equal(visits(3).gas,0)
const legacy={region:{humanEV:[NaN,99,-1,101,'40',null]}}
normalizeRegion(legacy)
assert.deepEqual(legacy.region.humanEV,newRegion().humanEV)
const site={...ev}
setUse(site,3)
assert.equal(lotUse(site),3)
assert.equal(station(site),0)
setUse(site,2)
assert.equal(site.stack,undefined)
setUse(site,0)
assert.equal(lotUse(site),0)
const city={region:r}
r.plots[2]=[ev,gas];r.plots[6]=[ev]
normalizeRegion(city)
assert.deepEqual(city.region.plots[2].map(station),[1,2])
assert.equal(lotUse(city.region.plots[6][0]),0)
const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const game=await loadGame('export {state,action,advanceDays,simulate,regionChange,price,submit,survey,parseCity,restoreCity,saveKey,draft}')
const s=game.state,start=s.cash,power=powerReport(s).grid
for(const [action,kind] of [['placeEV',1],['placeGas',2]]){
 game.action(action)
 assert.equal(station(game.draft),kind)
 const cost=game.price().cost,cash=s.cash
 if(kind===1)assert.equal(cash,start)
 game.submit()
 assert.equal(s.cash,cash-cost)
 game.simulate(7)
 assert.ok(s.lots.some(p=>station(p)===kind))
}
assert.equal(evShare(s.region),40,'Building does not replace the fleet immediately')
assert.equal(powerReport(s).grid,power+1)
game.advanceDays(10)
assert.ok(evShare(s.region)>40)
game.action('save')
const saved=game.parseCity(storage.get(game.saveKey))
game.restoreCity(saved)
assert.deepEqual(saved.region.humanEV,s.region.humanEV)
assert.equal(evShare(saved.region),evShare(s.region))
assert.deepEqual(saved.lots.map(station),s.lots.map(station))
assert.equal(powerReport(saved).charging,1)
const local=()=>game.survey().budget.fuel
assert.ok(local().gas>0&&local().charging>0)
game.regionChange('auto',4)
assert.equal(local().gas,0)
assert.equal(local().charging,80)
assert.equal(local().upkeep,5)
const nature=()=>livability(s,0,game.survey()).factors.Nature
const before=nature()
setUse(s.lots.find(p=>station(p)===2),0)
assert.equal(nature(),before+3)
assert.equal(local().upkeep,2)
console.log('Local fleet turnover, all-electric automation, demand, power, sales, station placement, retirement and save restore passed')
