import assert from 'node:assert/strict'
import {campus,campusName,studentIntake,enroll,graduate} from '../public/after-the-rain/university.js'
import {initPeople,syncPeople,roster} from '../public/after-the-rain/people.js'
import {dateOf} from '../public/after-the-rain/calendar.js'

const day=(y,m,d)=>(Date.UTC(y,m-1,d)-dateOf(0).getTime())/86400000
const s={day:day(2043,9,1),census:{from:0}}
const strong={score:76,jobGrowth:.9,pull:.9,homes:120,vacant:10,rent:1100}
const weak={score:34,jobGrowth:-.8,pull:.2,homes:120,vacant:0,rent:2700}
assert.equal(campusName(5),'Port Ellis Maritime College')
assert.equal(studentIntake(s,4,strong),0)
assert(studentIntake(s,0,strong)>studentIntake(s,0,weak))
assert.equal(studentIntake({...s,day:day(2043,9,8)},0,strong),0)
assert.equal(studentIntake({...s,day:day(2043,8,24)},0,strong),0)
assert(studentIntake({...s,day:day(2043,8,25)},5,strong)>0)
const leases=Array.from({length:100},(_,id)=>({id:id+1,rent:1720}))
for(const h of leases){
 enroll(s,h,0)
 assert.equal(h.studentUntil,day(2047,6,15))
 assert.equal(h.campus,campusName(0))
 assert.ok(h.pay>0&&h.occupation)
 assert(graduate(s,h,0,strong))
 assert(!h.graduated)
}
s.day=day(2047,6,15)
function kept(profile,ties){
 return structuredClone(leases).filter(h=>graduate(s,h,0,profile,ties))
}
const graduates=kept(strong,.2)
assert(graduates.length>kept(weak,.2).length)
assert(kept(weak,.85).length>kept(weak,0).length)
assert(graduates.every(h=>h.graduated&&h.pay>=5250&&graduate(s,h,0,weak)))
assert.deepEqual(kept(strong,.2),graduates)
// An individually tracked student survives a save and graduates exactly once.
// At midnight the roster refresh precedes the housing decision.
const h=leases[graduates[0].id-1],id=h.id*4,coords=[{name:'East Walk',x:0,z:0}]
const city={day:day(2043,9,1),lots:[{}],region:{lines:[]},housing:{areas:[{sites:[{leases:[]}]}],queue:[]}}
initPeople(city,coords)
city.housing.areas[0].sites[0].leases.push(h)
syncPeople(city,coords)
assert.equal(roster(city).get(id).job,'University student')
const loaded=structuredClone(city)
initPeople(loaded,coords)
loaded.day=h.studentUntil
syncPeople(loaded,coords)
assert.equal(roster(loaded).get(id).job,'University student')
assert(graduate(loaded,loaded.housing.areas[0].sites[0].leases[0],0,strong,.2))
syncPeople(loaded,coords)
syncPeople(loaded,coords)
assert.equal(roster(loaded).get(id).job,h.occupation)
assert.equal(loaded.people.pages[id].events.filter(([,e])=>e.startsWith('Graduated')).length,1)
assert(campus(s,5,strong).retained>campus(s,5,weak).retained)
assert.equal(campus(s,2,strong).students,0)
for(const from of [0,day(2047,9,1),day(2051,1,20)]){
 let previous=0,grads=0,peak=0
 s.census.from=from
 for(s.day=from;s.day<from+3653;s.day++){
  const a=campus(s,0,strong)
  assert.equal(a.students,previous+a.enrolled-a.graduates)
  assert(a.retained>=0&&a.retained<=a.graduates)
  previous=a.students
  peak=Math.max(peak,a.students)
  grads+=a.graduates
 }
 assert.equal(peak,64)
 assert(grads>0)
}
console.log('University intake, graduate retention and dormitory turnover passed')
