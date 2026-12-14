import assert from 'node:assert/strict'
import {newRegion} from '../public/after-the-rain/region.js'
import {preset} from '../public/after-the-rain/plots.js'
import {initHousing,handover,renew,capacity} from '../public/after-the-rain/housing.js'
import {initPeople,syncPeople} from '../public/after-the-rain/people.js'
import {homeAt,styleFor} from '../public/after-the-rain/home.js'
import {apartment} from '../public/after-the-rain/apartment.js'
import {apartmentBays} from '../public/after-the-rain/apartmentEntry.js'

const p={...preset(1),w:17,d:17,bays:5,h:5,set:0}
const coords=Array.from({length:19},(_,id)=>({id,x:19,z:20*id,angle:-Math.PI/2,name:'Site '+id}))
const s={day:0,region:newRegion(),lots:coords.map(()=>({...p})),transit:0}
function load(){
 initHousing(s,coords,2100)
 initPeople(s,coords)
}
load()
const visit=(i,bay=3)=>homeAt(s,0,i,s.lots[i],coords[i],1,0,bay)
const themes=new Set()
for(const [i,theme] of [[0,'kitchen'],[1,'studio'],[3,'workshop'],[5,'records'],[6,'garden'],[7,'library'],[11,'music'],[16,'photos']]){
 const home=visit(i)
 assert.equal(home.theme,theme)
 themes.add(home.theme)
}
assert.match(visit(0).label,/Anika Patel/)
assert.ok(visit(11).kids>0)
assert.notEqual(visit(0).seed,visit(0,2).seed)
const before=visit(0,4)
const book=()=>s.housing.areas[0].sites[0]
// A pre-unit save, followed by a vacancy, a refill and a reload.
for(const h of book().leases)delete h.unit
load()
assert.deepEqual(visit(0,4),before)
book().leases.shift()
syncPeople(s,coords)
assert.equal(visit(0).staged,true)
assert.deepEqual(visit(0,4),before)
book().leases.reverse()
load()
assert.deepEqual(visit(0,4),before)
renew(s,coords,2100,(_,i)=>coords[i].name)
syncPeople(s,coords)
assert.deepEqual(visit(0,4),before)
assert.equal(visit(0).staged,undefined)
assert.doesNotMatch(visit(0).label,/Anika Patel/)
s.lots[0].h=2
handover(s,coords,2100,0,0,'Site 0')
const slots=book().leases.map(h=>h.unit)
assert.equal(new Set(slots).size,slots.length)
assert.ok(slots.every(n=>n>=0&&n<capacity(s.lots[0],0)))

// Every arrangement leaves the entry-to-window path open. Include the
// smallest rotated regional lots, where the lounge must use less space.
for(const theme of themes)for(let id=1;id<=8;id++)for(let side=0;side<4;side++){
 const home={...styleFor(id),theme,kids:id%2,people:1+id%3}
 const small=id<=4,plot=small?{...p,w:9,d:10,cover:true}:p,site=small?null:coords[0]
 const unit=apartmentBays(plot,site,2,side).find(b=>b.cat)
 const room=apartment(plot,site,2,side,small?2:0,unit,home)
 const shape=(...a)=>assert.ok(a.every(Number.isFinite))
 room.draw({facade:(x,z,a,f)=>f(),box:shape,ball:shape,pole:shape,flat:shape,wood:1,concrete:2,end:()=>({})})
 const [x,z]=room.world(.14,-room.Z+1.33),pos={x,z}
 for(let j=0;j<100;j++)room.step(pos,.1*Math.sin(room.a),.1*Math.cos(room.a))
 assert.ok((pos.x-room.x)*Math.sin(room.a)+(pos.z-room.z)*Math.cos(room.a)>room.Z-.5)
}
console.log('Household identity, lease turnover, migration, renovation and 256 furnished walkthroughs passed')
