// Run with Node 20+ from any directory. Play the real game for five years with
// two rail extensions: months of works, daily draws, a pause when the treasury
// runs dry, then stations that keep growing their towns after opening.
import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {minutesPerSecond} from '../public/after-the-rain/calendar.js'
import {towns} from '../public/after-the-rain/region.js'
import {settlement} from '../public/after-the-rain/growth.js'
import {disruption,railDuration,railTotal} from '../public/after-the-rain/rail.js'

const game=await loadGame('export {regionChange,state,restoreCity,parseCity,validCity,simulate,advanceDays,save,saveKey}')
const s=game.state,r=s.region
const years=5,days=365*years
const start=s.cash
// Alder Flats closes the shoulder. Foxglove keeps it open. Stillwater and
// Port Ellis stay on the coach so the towns can be compared.
assert.match(game.regionChange('rail',2),/Shoulder closure/)
assert.match(game.regionChange('railOpen',3),/Main Street stays open/)
assert.equal(s.cash,start-towns[2][5]-towns[3][5])
assert.ok(game.regionChange('rail',2).includes('already'))

// Force a one-day deficit. Baseline revenue varies with the starting businesses.
const opened={},held={2:0,3:0}
for(let day=1;day<=days;day++){
 const {fleet,cash}=s
 const prior=r.railWork.slice()
 if(day===60){s.cash=0;s.fleet=250}
 game.advanceDays(1)
 for(const i of [2,3]){
  if(r.rail[i]&&opened[i]==null)opened[i]=day
  if(r.railHold[i])held[i]++
  if(day===60){
   assert.equal(r.railHold[i],true)
   assert.equal(r.railWork[i],prior[i])
  }
  if(day===61){
   assert.equal(r.railHold[i],false)
   assert.equal(r.railWork[i],prior[i]+1)
  }
 }
 assert.ok(s.cash>=0,'Treasury went negative on day '+day)
 if(day===60){
  assert.equal(disruption(r,2),4)
  assert.equal(disruption(r,3),2)
  assert.ok(s.log.some(e=>e.s.includes('Rail works paused')))
  assert.ok(game.save())
  const copy=game.parseCity(storage.get(game.saveKey))
  assert.ok(game.validCity(copy))
  game.restoreCity(copy)
  for(const key of ['railWork','railHold','railMode'])assert.deepEqual(copy.region[key],r[key])
  s.fleet=fleet
  s.cash=cash+railTotal(2)+railTotal(3,1)
 }
}
for(const i of [2,3])assert.equal(opened[i],railDuration(r,i)+held[i])
const history=s.timeline.years.flatMap(y=>[...y.projects,...y.ridership])
// Station towns keep growing after opening. Towns on the coach do not.
for(const i of [2,3]){
 assert.ok(r.rail[i])
 const t=settlement(r,i)
 assert.equal(t.stage,3)
 assert.equal(t.units,64,'Station quarter in town '+i+' has only '+t.units+' homes')
 assert.ok(r.life[i].riders>0)
}
for(const i of [4,5]){assert.equal(r.rail[i],false);assert.equal(settlement(r,i).units,0)}
assert.ok(settlement(r,2).people>settlement(r,4).people)
assert.ok(history.some(t=>/Alder Flats · Station opens/.test(t)))
assert.ok(history.some(t=>/daily riders/.test(t)),'No ridership milestone recorded')
console.log('Opened on days',opened,'with pauses',held,'and five years of station growth')

// Repeated jumps to 23:00 used to trigger full charges for one hour of work.
// With two extra trains, Port Ellis passes 250 and 500 riders on opening day.
s.cash=10000
s.transit=2
s.trust=50
s.lastPip=s.seconds+10000
game.regionChange('rail',5)
for(let i=1;i<=3;i++){
 s.minute=23*60
 game.simulate(0,60/minutesPerSecond,1440)
 assert.equal(r.railWork[5],i)
}
game.advanceDays(railDuration(r,5)-3)
assert.equal(r.rail[5],true)
assert.equal(r.life[5].ridersBest,500)
game.advanceDays(1)
const records=()=>s.timeline.years.concat(s.timeline.current).flatMap(y=>y.ridership).filter(t=>t.includes('Port Ellis'))
assert.equal(records().length,2)
for(const n of [250,500])assert.ok(records().some(t=>t.includes(n+' daily riders · +1 trust')))
assert.ok(game.save())
const saved=game.parseCity(storage.get(game.saveKey))
game.restoreCity(saved)
assert.equal(saved.region.life[5].ridersBest,500)
assert.deepEqual(saved.timeline.current.ridership,s.timeline.current.ridership)
console.log('Clock jumps, multiple rider milestones and restored history passed')
