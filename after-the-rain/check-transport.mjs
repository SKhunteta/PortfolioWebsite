import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {travelPlan} from '../public/after-the-rain/travelChoices.js'
import {traffic} from '../public/after-the-rain/vehicles.js'
import {promiseTransport,restoreCouncil,councilDay} from '../public/after-the-rain/roadCouncil.js'

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#panel'?panel:k==='#buildingName'?null:query(k)
const game=await loadGame('export {state,action,save,saveKey,parseCity,restoreCity,advanceDays,simulate,regionChange,moveActors,actors,moving,survey}')
const s=game.state
game.action('manage')
assert.match(panel.innerHTML,/Transportation &amp; hearings|Transportation & hearings/)
game.action('transport')
assert.match(panel.innerHTML,/Planned car journeys/)
const plan=travelPlan(s)
const trip=[...plan.cars.values()].find(t=>t[0].d===0)[0]
s.minute=(trip.start+trip.end)/2
game.moveActors(.01)
const ids=game.moving.filter(([mesh])=>game.actors.cars.includes(mesh)).map(v=>v[5])
assert.equal(ids.length,new Set(ids).size)
assert.equal(traffic(s,0).trips.get(trip.car).driver,trip.driver)
s.minute=trip.end
assert.equal(traffic(s,0).visitors.get(trip.car).bay,trip.bay)

// Live counts should not replace a button during a tap on a slow phone.
let writes=0,html=panel.innerHTML
Object.defineProperty(panel,'innerHTML',{get:()=>html,set:value=>{writes++;html=value}})
for(const page of ['transport','cars','parking']){
 if(page!=='transport')game.action(page)
 const before=writes
 game.simulate(3)
 assert.equal(writes,before,page+' replaced controls during a minute tick')
}
game.action('hearing')
assert.match(panel.innerHTML,/pledge-0/)
game.action('pledge-0')
assert.equal(s.roadCouncil[0].pledge.due,45)
assert.equal(promiseTransport(s,0,2),false)
assert.equal(promiseTransport(s,6,2),false)
assert.equal(promiseTransport(s,2,2),true)
assert.ok(game.save())
const copy=game.parseCity(storage.get(game.saveKey))
game.restoreCity(copy)
assert.deepEqual(copy.roadCouncil,s.roadCouncil)
copy.roadCouncil[2].pledge.base=[0,null,0]
restoreCouncil(copy)
assert.equal(copy.roadCouncil[2].pledge,null)
assert.match(game.regionChange('fundHighway',1),/520k/)
game.advanceDays(1)
assert.equal(s.roadCouncil[0].pledge,null)
assert.match(JSON.stringify(s.log),/promise kept/)
assert.equal(promiseTransport(s,0,0),false)
game.action('roadEnvironment')
const upkeep=game.survey().budget.roadCare
game.action('soundWall')
assert.equal(s.region.life[0].soundWall,true)
assert.equal(game.survey().budget.roadCare,upkeep+1)
game.action('parking')
assert.match(panel.innerHTML,/park-minimum/)
game.action('close')
game.advanceDays(43)
assert.equal(s.roadCouncil[2].pledge.due,45)
assert.ok(Math.abs(s.roadCouncil[0].share.reduce((a,b)=>a+b)-100)<.001)
game.advanceDays(1)
assert.equal(s.roadCouncil[2].pledge.missed,true)
assert.match(JSON.stringify(s.log),/promise missed · Residents petitioned/)
assert.equal(promiseTransport(s,2,0),false)
assert.equal(promiseTransport(s,3,0),true)
assert.ok(game.save())
const late=game.parseCity(storage.get(game.saveKey))
game.restoreCity(late)
assert.deepEqual(late.roadCouncil[2],s.roadCouncil[2])
const events=[]
const tick=()=>councilDay(late,new Map(),[],null,(...args)=>events.push(args))
late.day++
late.region.lines.push({id:3})
tick()
assert.deepEqual(events,[])
assert.ok(late.roadCouncil[2].pledge.missed)
late.region.lines.push({id:2})
tick()
assert.equal(late.roadCouncil[2].pledge,null)
assert.equal(late.roadCouncil[2].cooldown,late.day+60)
assert.deepEqual(events,[[2,'Access without a car','late']])
tick()
assert.equal(events.length,1)
console.log('Travel dashboard, street cars, visitor parking, council deadlines, sound barriers and saves passed')
