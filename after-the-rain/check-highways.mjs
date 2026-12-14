import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {roads,routeIndex,tripRoad,orderHighway,roadDay,roadImpact,roadBudget,restoreHighways,liftPrice} from '../public/after-the-rain/highways.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {preset,restore,priceOf} from '../public/after-the-rain/plots.js'
import {quietTick} from '../public/after-the-rain/quiet.js'
import {livability} from '../public/after-the-rain/livability.js'

const old={region:{highways:[false,1.2,-300,300,'8']}}
normalizeRegion(old)
assert.deepEqual(old.region.highways,restoreHighways())
for(const [i,{a,b,days,cost,upkeep,bypass}] of roads.entries()){
 const state={cash:cost-1,region:newRegion()},r=state.region
 assert.equal(routeIndex(b,a),i)
 assert.equal(routeIndex(a===0?1:a,b),i)
 assert.ok(orderHighway(state,i))
 assert.equal(state.cash,cost-1)
 state.cash++
 assert.equal(orderHighway(state,i),'')
 assert.equal(state.cash,0)
 assert.ok(orderHighway(state,i))
 assert.equal(tripRoad(r,a,b).saving,bypass?0:-15)
 assert.equal(roadBudget(r,[]).upkeep,0)
 const opened=[]
 for(let d=0;d<days;d++)roadDay(r,id=>opened.push(id))
 assert.equal(tripRoad(r,b,a).saving,bypass?40:30)
 assert.equal(roadBudget(r,[]).upkeep,upkeep)
 for(let d=0;d<120;d++)roadDay(r,id=>opened.push(id))
 assert.deepEqual(opened,[i])
 assert.equal(tripRoad(r,a,b).saving,bypass?20:10)
 assert.equal(roadImpact(r,b).demand,8)
 assert.equal(roadImpact(r,6).demand,0)
 assert.equal(orderHighway(state,i,true),'')
 assert.equal(tripRoad(r,a,b),null)
 assert.equal(state.cash,0)
}
const lane={minute:720,estates:0,life:{},dt:400}
quietTick(lane)
const baseTraffic=lane.life.traffic
lane.roadDemand=8
quietTick(lane)
assert.ok(lane.life.traffic>baseTraffic)
lane.life.filtered=true
quietTick(lane)
assert.equal(lane.life.traffic,0)

const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const game=await loadGame(`
 export {state,survey,regionChange,advanceDays,restoreCity,parseCity,save,saveKey,editor,draft,price,submit,simulate,action,roadTrip,journeyStep}
 export function rideTo(id){travelTo=id;boardRegion(false)}
`)
const s=game.state,initial=game.survey(),start=s.cash
const quality=()=>livability(s,4,game.survey()).factors
const before=quality()
assert.equal(game.survey().budget.highways,0)
assert.match(game.regionChange('fundHighway',3),/960k/)
assert.equal(s.cash,start-960)
assert.equal(quality()['Street safety'],before['Street safety']-2)
game.advanceDays(35)
assert.equal(s.region.highways[3],-1)
assert.ok(game.save())
const restored=game.parseCity(storage.get(game.saveKey))
game.restoreCity(restored)
assert.deepEqual(restored.region.highways,s.region.highways)
game.advanceDays(1)
const opening=game.survey()
assert.equal(opening.budget.highways,8)
assert.equal(opening.driving,initial.driving+2)
assert.equal(opening.walk,initial.walk-3)
assert.equal(quality().Nature,before.Nature-4)
assert.equal(quality()['Street safety'],before['Street safety']-3)
assert.ok(s.log.some(e=>e.s.includes('Highway 3 opened')))
game.advanceDays(90)
const later=game.survey()
assert.ok(later.jam>opening.jam)
assert.equal(Math.round(150*tripRoad(s.region,4,0).factor),135)
assert.equal(later.driving,initial.driving+8)
assert.equal(game.survey().budget.highways,8)
assert.ok(game.save())
const after=game.parseCity(storage.get(game.saveKey))
game.restoreCity(after)
assert.equal(tripRoad(after.region,0,4).saving,10)
game.regionChange('removeHighway',3)
assert.equal(game.survey().budget.highways,0)
assert.equal(game.survey().driving,initial.driving)
const lot={...preset(6),stack:true,x:100,z:32}
assert.equal(restore([lot])[0].stack,true)
assert.equal(priceOf(lot)-priceOf(preset(6)),liftPrice)
assert.deepEqual(roadBudget(s.region,[lot,lot,lot]),{parking:6,fees:6,upkeep:0})
game.editor(2)
const quote=game.price().cost
game.draft.stack=true
assert.equal(game.price().cost,quote+liftPrice)
assert.equal(game.survey().budget.parking,0)
game.submit()
game.simulate(7)
assert.equal(game.survey().budget.parking,2)
assert.equal(game.survey().budget.fees,3)
assert.equal(game.survey().driving,initial.driving+2)
game.regionChange('fundHighway',3)
game.advanceDays(36)
game.rideTo(4)
assert.equal(game.roadTrip.duration,105)
game.journeyStep(3)
game.action('enterCar')
game.journeyStep(52)
assert.ok(game.roadTrip.s>1100&&game.roadTrip.s<1200)
assert.ok(game.roadTrip.scenery.length)
console.log('Highway funding, opening, car demand, livability, removal, saves, lifts and Mill River ride passed')
