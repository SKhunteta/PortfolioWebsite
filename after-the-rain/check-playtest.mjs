// Synthetic stress cases, isolated from players' cities. Use the actual
// municipal accounts, household renewal, collision grid and resident camera.
import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {roster,syncPeople,meet} from '../public/after-the-rain/people.js'
import {activity,itinerary} from '../public/after-the-rain/routines.js'
import {totals,handover} from '../public/after-the-rain/housing.js'

const game=await loadGame(`
 export {state,coords,advanceDays,survey,spend,residentPose}
 export function visit(d){town=d;build()}
`)
const {state:s,coords}=game
const initial=game.survey().driving
s.region.roads=0
s.region.auto=0
s.transit=2
s.region.rail.fill(true)
s.region.sea.levels.fill(1)
s.region.industry.yard=true
const low=game.survey().driving
assert.ok(low<initial&&low>=0&&low<=10,'Transit-first driving share '+low)
console.log('Driving share '+initial+'% → '+low+'% with transit-first land use, frequent trains and all rail branches')

// Compare early and late positions on substantial walks. Private time,
// waiting at transfers and short walks between adjacent doorways are valid.
s.sound.view=2
let walks=0,people=0
const problems=[]
for(const d of [0,2,3,4,5,6,7]){
 game.visit(d)
 for(const p of roster(s).values()){
  if(p.status!=='housed'||p.d!==d)continue
  people++
  const steps=itinerary(s,p,coords)
  assert.ok(steps.length>1,p.name+' has no itinerary')
  for(const [i,a] of steps.entries()){
   if(a.how!=='walk'||a.to.d!==d)continue
   const b=steps[i+1]
   if(Math.hypot(a.to.x-b.to.x,a.to.z-b.to.z)<8)continue
   const points=[.1,.5,.9].map(u=>game.residentPose(p,activity(s,p,coords,a.t+u*(b.t-a.t))))
   walks++
   if(points.some(q=>!q||![q.x,q.z,q.a].every(Number.isFinite))||
      points.every(q=>q.x===points[0].x&&q.z===points[0].z)){
    problems.push([d,p.id,a.t,a.to.label,b.to.label])
   }
  }
 }
}
console.log(people+' housed residents, '+walks+' walks, '+problems.length+' unavailable or stationary',problems.slice(0,5))
assert.ok(people>0&&walks>0)
game.visit(0)

// Force an operating deficit, check spending at zero and restore service.
const fleet=s.fleet
s.cash=10
s.fleet=250
assert.ok(game.survey().budget.shortfall>0)
game.advanceDays(3)
assert.equal(s.cash,0)
assert.equal(game.spend(1),false)
s.fleet=fleet
game.advanceDays(7)
assert.ok(s.cash>0,'Treasury never recovered')
console.log('Forced deficit reached $0, rejected overspend and recovered to $'+s.cash+'k in a week')

// Follow a named household through redevelopment and the eight-day search.
const id=s.people.cast[0],p=roster(s).get(id)
meet(s,id,p.home)
const area=s.housing.areas[0],before=area.displaced
s.lots[p.i]={...s.lots[p.i],style:6}
handover(s,coords,game.survey().housing.lease,0,p.i,p.home)
syncPeople(s,coords)
assert.equal(roster(s).get(id)?.status,'seeking')
assert.ok(area.displaced>before)
const affected=area.displaced-before
for(let day=1;day<=8;day++){
 game.advanceDays(1)
 assert.ok(roster(s).has(id),'Missing tracked resident '+id+' on search day '+day)
}
const outcome=roster(s).get(id).status
assert.ok(['housed','away'].includes(outcome),outcome)
const a=totals(s,0)
assert.ok(a.occupied>0&&a.strained>=0&&a.strained<=a.occupied&&Number.isFinite(a.rent))
console.log('Redevelopment displaced '+affected+' households, tracked resident '+outcome+
 ', Alderton average rent $'+a.rent+', '+a.strained+'/'+a.occupied+' leases above 35% of pay')
assert.equal(problems.length,0,'Missing or stationary walks (district, resident, minute, endpoints) '+JSON.stringify(problems.slice(0,5)))
