import assert from 'node:assert/strict'
import {relocate} from '../public/after-the-rain/intertown.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {initHousing,handover,capacity} from '../public/after-the-rain/housing.js'
import {initPeople,syncPeople,roster,pid} from '../public/after-the-rain/people.js'
import {preset} from '../public/after-the-rain/plots.js'
import {pose} from '../public/after-the-rain/residentPaths.js'
import {itinerary,activity} from '../public/after-the-rain/routines.js'

const coords=[{x:20,z:20,angle:0,name:'The Wharf'}]
function city(){
 const s={day:0,lots:[{...preset(7),set:0}],region:newRegion()}
 initHousing(s,coords,1900)
 initPeople(s,coords)
 return s
}
function add(s,d,ask,reserve=0,style=7){
 s.region.plots[d].push({...preset(style),reserve,x:24,z:24})
 handover(s,coords,1900,d,0,'Market Street','insert')
 const site=s.housing.areas[d].sites[0]
 site.ask=ask
 return site
}
function displace(s){
 s.lots[0]=preset(6)
 handover(s,coords,1900,0,0,'The Wharf')
 s.day=s.housing.cycle=2
 syncPeople(s,coords)
 return s.housing.queue[0]
}
const s=city(),h=displace(s),id=pid(h)
Object.assign(h,{pay:6000,rent:1950,stress:80})
s.region.rail[2]=true
const a=add(s,2,1500),b=add(s,3,1400)
assert.deepEqual(relocate(s,[]),[],'Only local homes considered at first')
s.day=s.housing.cycle=3
const copy=structuredClone(s)
const moves=relocate(s,[])
assert.deepEqual(moves,[{h,from:0,to:2,displaced:true,rail:true}])
assert.equal(a.leases[0],h)
assert.equal(b.leases.length,0)
assert.equal(h.rent,1500)
assert.equal(h.stress,0)
assert.equal(h.tenure,0)
assert.equal(h.unit,0)
assert.equal(s.housing.queue.length,0)
assert.equal(h.arrivalDay,0)
syncPeople(s,coords)
const resident=roster(s).get(id)
assert.equal(resident.status,'housed')
assert.equal(resident.d,2)
assert.equal(resident.h,h)
copy.region.rail[2]=false
assert.equal(relocate(copy,[])[0].to,3,'Lower rent wins if neither town has rail')
const trips=itinerary(s,resident,coords)
assert.equal(trips.filter(x=>x.how==='train').length,2)
assert.ok(trips.every((v,i)=>i===0||v.t>trips[i-1].t))
for(const [minute,d] of [[447,2],[465,0],[1040,0],[1050,2]]){
 const leg=activity(s,resident,coords,minute)
 assert.equal(leg.d,d)
 const q=pose(leg,resident)
 assert.equal(q.train,true)
 assert.ok(Number.isFinite(q.z))
}
assert.equal(activity(s,resident,coords,550).d,0)
assert.equal(activity(s,resident,coords,1100).d,2)
const loaded=JSON.parse(JSON.stringify(s))
initHousing(loaded,coords,1900)
initPeople(loaded,coords)
assert.equal(roster(loaded).get(id).h.commuteFrom,0)
assert.deepEqual(itinerary(loaded,roster(loaded).get(id),coords),itinerary(s,resident,coords))

const t=city(),q=displace(t)
t.housing.cycle=6
const reserved=add(t,4,2100,6)
add(t,5,3000)
q.pay=5000
assert.deepEqual(relocate(t,[]),[],'No reserved seat for ineligible applicants or unaffordable market rent')
assert.equal(t.housing.queue[0],q)
q.pay=9000
q.budgetShare=.3
assert.deepEqual(relocate(t,[]),[],'Keep market-rate housing within a family’s own budget')
q.pay=3500
assert.equal(relocate(t,[])[0].to,4)
assert.equal(reserved.leases[0].limited,true)
assert.equal(q.rent,1050)

const u=city(),waiting=displace(u)
u.housing.cycle=6
const site=add(u,4,1000,0,3),n=capacity(u.region.plots[4][0],4)
site.leases=[{...waiting,unit:1,id:900,tenure:0},{...waiting,unit:2,id:901,tenure:10}]
u.housing.queue=Array.from({length:n},(_,i)=>({...waiting,id:i+1,pay:7000}))
const many=relocate(u,[])
assert.equal(many.length,Math.ceil(.21*n)-1,'Respect daily leasing rate after local placements')
assert.equal(many[0].h.unit,0)
assert.equal(new Set(site.leases.map(v=>v.unit)).size,site.leases.length)
assert.ok(site.leases.every(v=>v.unit<n))

const v=city(),lease=v.housing.areas[0].sites[0].leases[0]
Object.assign(lease,{tenure:365,pay:7000,rent:2300})
add(v,2,850)
v.region.rail[2]=true
v.housing.cycle=13
assert.deepEqual(relocate(v,[]),[])
v.housing.cycle++
const voluntary=relocate(v,[])
assert.equal(voluntary.length,1)
assert.equal(voluntary[0].displaced,false)
assert.equal(voluntary[0].h,lease)
assert.equal(v.housing.areas[0].sites[0].leases.length,0)
assert.equal(v.housing.areas[2].sites[0].leases[0],lease)
v.housing.cycle+=364
v.housing.areas[0].sites[0].ask=200
assert.deepEqual(relocate(v,[]),[],'Recently moved families cannot move straight back')
console.log('Intertown moves preserve families, local priority, affordability, unit numbers and leasing limits')
