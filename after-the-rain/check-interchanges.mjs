import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {highwayDecision,highwayQuote,removalQuote,exitAt,acquisitions} from '../public/after-the-rain/interchanges.js'
import {highwayPanel} from '../public/after-the-rain/highwayPanel.js'
import {roads,roadDay,roadImpact,exitsFor,tripRoad,roadBudget} from '../public/after-the-rain/highways.js'
import {normalizeRegion,newRegion,towns} from '../public/after-the-rain/region.js'
import {preset} from '../public/after-the-rain/plots.js'
import {handover} from '../public/after-the-rain/housing.js'
import {syncPeople} from '../public/after-the-rain/people.js'
const game=await loadGame('export {state,coords,survey,validCity,restoreCity,regionChange}')
const {state:s,coords}=game,r=s.region
const ctx={coords,lease:game.survey().housing.lease}
const request=(input,remove=false)=>highwayDecision(s,input,remove,ctx)
const preview=(index,kinds,consent=null)=>highwayPanel({state:s,region:r,coords,cash:s.cash,speed:1,metrics:game.survey()},index,towns,false,kinds,consent)
const first=acquisitions(s,0,coords).find(a=>a.households>0)
assert.ok(first)
const index=3,kinds=[2+first.site,1],road=roads[index]
const q=highwayQuote(s,index,kinds,coords),input={index,kinds,consent:q.consent}
assert.ok(q.cost>road.cost)
assert.match(preview(index,kinds),/Review acquisition/)
assert.match(preview(index,kinds,q.consent),/Approve clearance/)
assert.match(preview(index,kinds),/Households displaced/)
const initial=JSON.stringify(s)
assert.ok(request({index,kinds}).error)
assert.ok(request({...input,kinds:[kinds[0],0]}).error)
assert.equal(JSON.stringify(s),initial)
s.lots[first.site].protected=true
assert.ok(request(input).error)
s.lots[first.site].protected=false
s.cash=q.cost-1
assert.ok(request(input).error)
s.cash=q.cost
const displaced=s.housing.areas[0].displaced,overruled=s.housing.areas[0].overruled
assert.ok(request(input).changedLand)
syncPeople(s,coords)
assert.equal(s.cash,0)
assert.equal(s.housing.areas[0].overruled,overruled+1)
assert.equal(s.housing.areas[0].displaced,displaced+first.households)
assert.equal(s.housing.areas[0].sites[first.site].leases.length,0)
assert.equal(s.housing.queue.filter(h=>h.from===0).length,first.households)
assert.ok(exitAt(r,0,s.lots[first.site],first.site))
assert.equal(exitsFor(r,4)[0].x,156)
assert.equal(exitsFor(r,1)[0].x,first.x)
assert.equal(roadImpact(r,4).works,1)
assert.ok(game.validCity(s))
const copy=structuredClone(s)
game.restoreCity(copy)
assert.ok(exitAt(copy.region,0,copy.lots[first.site],first.site))
assert.deepEqual(copy.region.interchanges,r.interchanges)
assert.equal(roadBudget(r,s.lots).upkeep,0)
for(let day=0;day<road.days;day++)roadDay(r,()=>{})
assert.equal(tripRoad(r,4,0).saving,37)
assert.equal(roadImpact(r,0).demand,5)
assert.equal(roadBudget(r,s.lots).upkeep,road.upkeep+3)
for(let day=0;day<90;day++)roadDay(r,()=>{})
assert.equal(tripRoad(r,0,4).saving,17)
assert.equal(roadImpact(r,0).demand,11)
assert.equal(roadImpact(r,4).demand,10)
assert.ok(request(index,true).error)
assert.ok(exitAt(r,0,s.lots[first.site],first.site))
const price=removalQuote(r,index).cost
assert.ok(price>0)
s.cash=price
assert.ok(request(index,true).changedLand)
assert.equal(s.cash,0)
assert.equal(s.lots[first.site].style,4)
assert.equal(s.lots[first.site].protected,false)
assert.equal(r.reclaimed[0],1)
assert.equal(r.reclaimed[4],1)
assert.equal(exitsFor(r,0).length,0)
assert.equal(roadBudget(r,s.lots).upkeep,0)
assert.equal(request(index,true).error,'No highway project here.')
const reloaded=structuredClone(s)
normalizeRegion(reloaded)
assert.deepEqual(reloaded.region.reclaimed,r.reclaimed)

// Rural parcels can slide in their array after an unrelated demolition.
s.cash=10000
const d=2,plots=r.plots[d]
const site=plots.length
plots.push({...preset(0),x:44,z:33})
handover(s,coords,ctx.lease,d,site,'Test building','insert')
const rural=highwayQuote(s,1,[0,site+2],coords)
assert.ok(request({index:1,kinds:[0,site+2],consent:rural.consent}).changedLand)
plots.unshift({...preset(4),x:95,z:95})
handover(s,coords,ctx.lease,d,0,'Park','insert')
assert.ok(exitAt(r,d,plots[site+1],site+1))
const after=structuredClone(s)
normalizeRegion(after)
assert.ok(exitAt(after.region,d,after.region.plots[d][site+1],site+1))
assert.ok(request(1,true).changedLand)
assert.equal(plots[site+1].style,4)
assert.equal(r.reclaimed[d],0,'Cancelled works do not buy a walkability bonus')
const damaged={region:{...newRegion(),highways:[3],interchanges:[[{kind:2,site:7,x:null,z:20},{kind:999}]]}}
normalizeRegion(damaged)
assert.equal(exitsFor(damaged.region,0)[0].kind,0)
console.log('Highway exits, quote checks, acquisitions, displacement, travel, retirement, land release and saves passed')
