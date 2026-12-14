import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {places,populations,ageBands,settlementChange} from '../public/after-the-rain/census.js'
import {roster} from '../public/after-the-rain/people.js'
import {totals} from '../public/after-the-rain/housing.js'
import {demographics} from '../public/after-the-rain/demographics.js'

const game=await loadGame('export {state,advanceDays,restoreCity,survey,btn,row}')
const s=game.state
const sum=a=>a.reduce((v,n)=>v+n,0)
function verify(y){
 const a=places.map(d=>y.areas[d])
 for(const r of a)assert.equal(r.start+r.births-r.deaths+r.arrivals-r.departures+r.inward-r.outward,r.end,JSON.stringify(r))
 assert.equal(sum(a.map(r=>r.inward)),sum(a.map(r=>r.outward)))
 assert.equal(sum(a.map(r=>r.inward)),sum(Object.values(y.moves)))
}
const residents=[...roster(s).values()].filter(p=>p.h&&p.d===0).length
assert(residents>totals(s,0).occupied)
assert.equal(game.survey().population,1862+residents)
const opening=populations(s)
s.region.estates[2]++
settlementChange(s,2)
assert.equal(populations(s)[2],opening[2]+105)
for(const days of [1,48,30,240,100]){
 game.advanceDays(days)
 const n=populations(s)
 const y=s.census.current
 assert.equal(sum(ageBands(s,places)),sum(n))
 for(const d of places)assert.equal(y.areas[d].end,n[d])
 verify(y)
 const copy=JSON.parse(JSON.stringify(s))
 game.restoreCity(copy)
 assert.deepEqual(copy.census,s.census)
 assert.deepEqual(populations(copy),n)
}
assert(s.census.years.length>=1)
for(const y of s.census.years){
 verify(y)
 assert.equal(sum(places.map(d=>y.areas[d].end)),s.timeline.years.find(v=>v.year===y.year).population)
}
const {areas}=s.census.years.at(-1)
for(const k of ['births','deaths','arrivals','departures','visitors','students'])assert(places.some(d=>areas[d][k]>0),k)
const metrics=game.survey()
for(const town of [-1,...places])for(const tab of [0,1,2,3])for(const year of [-1,2043]){
 const html=demographics(s,metrics,{town,tab,year},game.btn,game.row)
 assert.doesNotMatch(html,/undefined|NaN|Infinity/)
 assert.match(html,[/Opening population/,/Moves within the Sound/,/Age pyramid/,/Vacant/][tab])
 if(tab===3&&town===2)assert.match(html,/Private housing/)
}
const old=structuredClone(s)
delete old.census
game.restoreCity(old)
assert.equal(old.census.from,s.day)
assert.equal(old.census.years.length,0)
assert.equal(old.census.current.areas[0].arrivals,0)
console.log('Census balanced, including internal moves, age totals, housing, legacy saves, calendar boundaries and every dashboard view.',opening,populations(s))
