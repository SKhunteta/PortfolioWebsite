import assert from 'node:assert/strict'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {initHousing,handover,renew} from '../public/after-the-rain/housing.js'
import {initPeople,syncPeople,meet,roster,record,friends,pid,former,relatives,relation} from '../public/after-the-rain/people.js'
import {activity,itinerary,evening,milestones} from '../public/after-the-rain/routines.js'
import {pose,walkGrid} from '../public/after-the-rain/residentPaths.js'
import {impact} from '../public/after-the-rain/peoplePanel.js'
import {preset} from '../public/after-the-rain/plots.js'
import {encodeCity,decodeCity,storageLow} from '../public/after-the-rain/save.js'
const coords=Array.from({length:24},(_,i)=>({x:i*10,z:0,angle:0,name:'House '+i}))
const base=()=>({day:0,minute:1067,transit:0,trust:70,weather:0,region:newRegion(),lots:coords.map(()=>({...preset(1),h:3}))})
function restore(s){
 normalizeRegion(s);initHousing(s,coords,1800);initPeople(s,coords)
 return s
}
const load=s=>restore(JSON.parse(JSON.stringify(s)))
function period(s){
 renew(s,coords,1800,(_,i)=>coords[i].name);syncPeople(s,coords)
}
const s=base()
initHousing(s,coords,1800)
const ids=s.housing.areas[0].sites.flatMap(r=>r.leases.map(h=>[h.id,h.pay,h.rent]))
initPeople(s,coords)
assert.deepEqual(s.housing.areas[0].sites.flatMap(r=>r.leases.map(h=>[h.id,h.pay,h.rent])),ids)
const [maya,leon,nell]=s.people.cast
assert.equal(new Set(s.people.cast).size,16)
assert.equal(roster(s).get(maya).name,'Maya Chen')
assert.equal(roster(s).get(maya).members.length,3)
assert.equal(roster(s).get(leon+2).name,'Lily Brooks')
assert.equal(pid(s.housing.areas[0].sites[11].leases[0]),maya)
const old=load(s)
meet(s,maya,'Alderton Quay')
Object.assign(s.people.pages[maya],{star:true,memo:'First ferry'})
record(s,maya,'Moved in.')
s.people.photos.push({id:maya,day:0,place:'Alderton Quay',img:'data:image/jpeg;base64,MTIz'})
assert.equal(s.people.pages[maya].unread,true)
const same=load(s)
assert.deepEqual(same.people,s.people)
assert.deepEqual(roster(same).get(maya),roster(s).get(maya))
assert.match(impact(s,s.housing.areas[0].sites[11],100),/★ Maya Chen/)
for(let n=0;n<175;n++){period(old);period(same)}
assert.deepEqual(old.housing,same.housing,'favorites must not affect leases')
assert.equal(roster(same).get(maya).status,'housed')
const renamed=load(s)
renamed.lots[11].customName='Meridian &amp; 雨'
syncPeople(renamed,coords)
const updated=load(renamed)
assert.equal(roster(updated).get(maya).home,'Meridian &amp; 雨')
assert.equal(itinerary(updated,roster(updated).get(maya),coords)[0].to.label,'Meridian &amp; 雨')
assert.deepEqual(updated.people.pages[maya].events,s.people.pages[maya].events)
assert.deepEqual(former(updated,0,11),[])
const a=load(s)
a.region.industry.yard=true
assert(!itinerary(a,roster(a).get(maya),coords).some(x=>x.how==='boat'))
a.region.sea.levels[0]=a.region.sea.levels[1]=1
const trip=(id,minute)=>activity(a,roster(a).get(id),coords,minute)
assert.equal(trip(maya,500).d,6)
assert.equal(trip(maya,1080).how,'stay')
assert.equal(trip(leon,1080).how,'private')
assert.equal(trip(nell,1080).label,'Community choir')
a.people.service=1
assert.equal(trip(maya,1080).label,'Community choir')
assert.equal(trip(leon,1080).label,'Waiting for the shuttle')
a.people.hold=true
assert.equal(trip(leon,1080).how,'private')
assert.equal(evening(a).wait,64)
a.people.service=2
assert.equal(trip(nell,1080).how,'private')
assert.equal(evening(a).wait,0)
a.people.service=1
for(let day=0;day<3;day++){
 a.day=day;a.minute=1080
 milestones(a,coords,1040);milestones(a,coords,1040)
}
assert.equal(friends(a,maya).find(k=>k.person.id===nell).count,3)
assert(friends(load(a),nell).some(k=>k.person.id===maya))
for(const p of roster(a).values()){
 const stops=itinerary(a,p,coords)
 assert(stops.every((r,i)=>!i||r.t>stops[i-1].t))
 assert(stops.at(-1).t<1440)
}
const displaced=load(s)
displaced.lots[11]=preset(6)
handover(displaced,coords,1800,0,11,'House 11')
syncPeople(displaced,coords)
assert.equal(roster(displaced).get(maya).status,'seeking')
assert.equal(activity(displaced,roster(displaced).get(maya),coords),null)
const returned=load(displaced)
returned.lots[19]={...preset(1),h:20,reserve:6}
handover(returned,coords,1800,0,19,'House 19')
for(const h of returned.housing.queue)h.pay=4400
for(let i=0;i<8;i++)period(returned)
const occupant=roster(returned).get(maya)
assert.equal(occupant.status,'housed')
assert.notEqual(occupant.home,'House 11')
assert.equal(returned.people.pages[maya].memo,'First ferry')
assert(returned.people.pages[maya].events.some(e=>e[1].includes('Moved from')))
const left=load(displaced)
for(const h of left.housing.queue)h.pay=1
for(let i=0;i<8;i++)period(left)
const archived=load(left)
assert.equal(roster(archived).get(maya).status,'away')
assert.equal(archived.people.pages[maya].star,true)
assert.equal(archived.people.photos[0].id,maya)
assert.equal(archived.people.pages[maya].home,'House 11')
const age=load(s)
assert(former(archived,0,11).some(p=>p.id===maya))
age.day=7305
syncPeople(age,coords)
const child=roster(age).get(maya+2)
assert.notEqual(child.job,'Student')
assert.equal(roster(age).get(maya+3).age,0)
assert.equal(relation(roster(age).get(maya),roster(age).get(maya+3)),'Grandchild')
assert.equal(relatives(age,child).length,3)
age.day=36525
syncPeople(age,coords)
assert.match(roster(age).get(maya).job,/Retired/)
assert.equal(roster(age).get(maya).status,'remembered')
assert.equal(load(age).people.pages[maya].star,true)
assert.equal(pid(age.housing.areas[0].sites[11].leases[0]),maya+3)
assert.equal(activity(age,roster(age).get(maya),coords),null)
const malformed=load({...s,people:{v:1,cast:s.people.cast,pages:{[maya]:{memo:'<b>',events:[null,42],past:['bad']}},photos:[{img:'bad'}]}})
assert.equal(malformed.people.pages[maya].memo,'b')
assert.equal(malformed.people.photos.length,0)
const blocked=(x,z)=>Math.abs(x)<2&&Math.abs(z)<3
const walk=walkGrid(blocked),leg={to:{x:-8,z:0},next:{to:{x:8,z:0}},how:'walk'}
for(let j=0;j<=100;j++){
 const q=pose({...leg,u:j/100},occupant,walk)
 assert(!blocked(q.x,q.z))
}
console.log('Residents passed · migration, family identity, favorites, housing outcomes, schedules, transfers, friendships, aging and pathfinding')

// Local autosaves compact journal fields without changing portable files.
for(const state of [s,a,updated,returned,archived,age]){
 const raw=JSON.stringify(state),packed=encodeCity(state)
 assert.equal(JSON.stringify(state),raw)
 assert.deepEqual(decodeCity(packed),decodeCity(raw))
 assert.deepEqual(restore(decodeCity(packed)).people,load(state).people)
 assert(packed.length<raw.length)
}
assert.deepEqual(decodeCity('{"day":42}'),{day:42})
assert.throws(()=>decodeCity('{"people":{"v":1,"pageRows":[[["home"],[[1]]]]}}'))
assert.throws(()=>decodeCity('{"people":{"v":1,"pageRows":[[["__proto__"],[[1,{}]]]]}}'))
const storage={length:2,key:i=>['city','other'][i],getItem:key=>key==='city'?'x'.repeat(2100000):'x'.repeat(1500000)}
assert.equal(storageLow(storage,'city','small replacement'),false)
assert.equal(storageLow(storage,'city','x'.repeat(700000)),true)
console.log('Compact and legacy journals, malformed records and storage headroom passed')
