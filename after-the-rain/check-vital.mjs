import assert from 'node:assert/strict'
import {newRegion} from '../public/after-the-rain/region.js'
import {initHousing} from '../public/after-the-rain/housing.js'
import {initPeople,syncPeople,roster,pid,meet,diedAt} from '../public/after-the-rain/people.js'
import {itinerary} from '../public/after-the-rain/routines.js'
import {preset} from '../public/after-the-rain/plots.js'
const coords=Array.from({length:24},(_,i)=>({x:i*10,z:0,angle:0,name:'House '+i}))
function start(s={day:0,minute:600,transit:0,trust:70,weather:0,region:newRegion(),lots:coords.map(()=>({...preset(1),h:3}))}){
 initHousing(s,coords,1800)
 initPeople(s,coords)
 return s
}
const reload=s=>start(JSON.parse(JSON.stringify(s)))
const homes=s=>s.housing.areas[0].sites.flatMap(r=>r.leases)
const on=(s,day)=>{s.day=day;syncPeople(s,coords)}
const s=start()
const h=homes(s).find(h=>h.birthDay&&h.id%5!==0)
assert.ok(h)
const adult=h.id*4,baby=adult+2
on(s,h.birthDay-1)
assert.ok(!roster(s).has(baby))
on(s,h.birthDay)
const p=roster(s).get(baby)
assert.equal(p.age,0)
assert.equal(p.born,s.day)
assert.deepEqual(p.members,[adult,baby])
assert.ok(itinerary(s,p,coords).every(t=>t.how==='private'))
assert.deepEqual(reload(s).people,s.people)
on(s,s.day)
assert.equal(s.people.pages[adult].events.filter(([,msg])=>msg.includes('joined the family')).length,1)
assert.equal(s.people.pages[baby].events.filter(([,msg])=>msg.includes('Born in')).length,1)
meet(s,adult,'Home')
on(s,p.born+3653)
assert.equal(roster(s).get(baby).job,'Student')
const grown=reload(s)
on(grown,p.born+65*366)
assert.equal(pid(homes(grown).find(q=>q.id===h.id)),baby)
assert.equal(roster(grown).get(adult).status,'remembered')
assert.ok(diedAt(grown,roster(s).get(adult)))
assert.ok(!diedAt(grown,roster(s).get(baby)))
const legacy=reload(grown)
assert.equal(roster(legacy).get(adult).status,'remembered')
on(legacy,p.born+140*366)
assert.ok(!homes(legacy).some(q=>q.id===h.id))
assert.ok(!homes(reload(legacy)).some(q=>q.id===h.id))

// Legacy cities gain no backdated births at import.
const city=start()
city.day=4000
for(const q of homes(city))delete q.birthDay
assert.ok(!roster(reload(city)).has(baby))
const student=start(),lease=homes(student).find(h=>h.id%35===0&&!student.people.cast.includes(h.id*4))
lease.studentUntil=1461
lease.occupation='Nurse'
const course=reload(student),id=lease.id*4
const profile=()=>roster(course).get(id)
assert.equal(profile().members.length,1)
assert.ok(itinerary(course,profile(),coords).some(t=>t.label==='University seminar'))
const age=profile().age
on(course,1461)
assert.equal(profile().job,'University student')
profile().h.graduated=true
on(course,1461)
assert.equal(profile().job,'Nurse')
assert.equal(profile().age,age+4)
assert.equal(roster(reload(course)).get(id).age,age+4)
console.log('Births, ages, family succession, lease expiry, legacy cities and student identities passed')
