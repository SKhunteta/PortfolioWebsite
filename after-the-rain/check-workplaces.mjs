import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {office,ellisOffice,seedOffices,point,officeWalls,desks,deskSeat} from '../public/after-the-rain/workplaces.js'
import {roster} from '../public/after-the-rain/people.js'
import {itinerary,activity} from '../public/after-the-rain/routines.js'
import {bookRoom,inBookRoom,spruce} from '../public/after-the-rain/bookshop.js'
import {refresh} from '../public/after-the-rain/economy.js'

const game=await loadGame(`
 export {state,coords,init,restoreCity,validCity,blocked,residentPose}
 export function visit(d){town=d;build()}
 export function frame(id,minute,time=1){
  state.minute=minute;t=time
  escort={id,snap:true}
  residentCamera(.016)
  moveActors(0)
  escort=null
  const items=key=>moving.filter(([mesh])=>mesh===actors.work[key])
  return {near:neighbors,desks:items('seated'),lunch:items('lunch'),smoke:items('smoke'),
   panes:moving.findIndex(([mesh])=>mesh===actors.work.panes.get('wide17')),
   worker:moving.findIndex(([mesh])=>mesh===actors.work.seated),
   camera:pos.clone(),finite:[pos.x,pos.y,pos.z,yaw,pitch].every(Number.isFinite)&&
    moving.every(([mesh,...q])=>mesh?.n&&q.every(Number.isFinite))}
 }
`)
const {state:s,coords}=game
const offices=s.lots.flatMap((q,i)=>office(q)?[i]:[])
assert.equal(offices.length,2)
const used=new Set()
const staff=[]
for(const i of offices){
 const q=s.lots[i],r=bookRoom(q,coords[i])
 for(let v=0;v<r.d/2+2;v+=.2){
  const {x,z}=point(r,0,v)
  assert(!game.blocked(x,z),'Office entrance blocked')
 }
 for(const b of q.tenants)for(const id of b.staff){
  assert(!used.has(id))
  used.add(id)
  const p=roster(s).get(id),day=itinerary(s,p,coords)
  assert(day.every((a,n)=>!n||day[n-1].t<a.t))
  const job=day.find(a=>a.seat?.desk)
  assert.equal(job.to.label,b.name)
  assert.equal(job.site,i)
  if(!job.seat.reserve)staff.push({id,day,job,r})
 }
}
const entry=staff.find(v=>v.day.some(a=>a.task==='smoke')&&v.job.seat.y<1)
assert(entry)
const {id,day,job,r}=entry
const work=game.frame(id,job.t+1)
assert(work.finite&&work.worker>=0&&work.panes>work.worker,'Draw the workers before the glass')
assert(inBookRoom(r,work.camera))
assert.equal(work.near.filter(p=>p.id===id).length,1)
const occupied=frame=>frame.desks.some(([,x,y,z])=>x===job.seat.x&&y===job.seat.y&&z===job.seat.z)
assert(occupied(work))
for(const task of ['smoke','lunch']){
 const n=day.findIndex(a=>a.task===task),a=day[n]
 assert.equal(day[n-1].how,'walk')
 assert.equal(day[n+1].how,'walk')
 assert.equal(day[n+2].seat,job.seat)
 const away=game.frame(id,a.t+1)
 assert(away.finite&&away[task].length)
 assert(!occupied(away))
 assert(!inBookRoom(r,away.near.find(p=>p.id===id)))
 assert(occupied(game.frame(id,day[n+2].t+1)))
}
assert.equal(game.frame(id,120).desks.length,0)
for(const p of roster(s).values()){
 if(p.status!=='housed')continue
 const steps=itinerary(s,p,coords)
 if(p.age<21||p.age>=66)assert(!steps.some(a=>a.task==='smoke'))
 if(p.age<18||p.age>=66)assert(!steps.some(a=>a.seat))
}
const copy=JSON.parse(JSON.stringify(s))
game.restoreCity(copy)
assert(game.validCity(copy))
assert.deepEqual(itinerary(copy,roster(copy).get(id),coords),day)
copy.lots[entry.job.site].tenants[0]=null
refresh(copy)
assert(!itinerary(copy,roster(copy).get(id),coords).some(a=>a.seat&&a.to.label===job.to.label))

// Migrate only untouched lots, once. Protect gardens, names and jobs.
const old=game.init()
old.region=s.region
old.lots[27].customName='My future project'
old.gardens=[{x:coords[28].x,z:coords[28].z}]
old.jobs=[{i:24}]
old.lots[25].protected=true
seedOffices(old,coords)
assert.equal(old.lots.filter(office).length,2)
for(const i of [24,25,27,28])assert.equal(old.lots[i].style,6)
old.lots[old.lots.findIndex(office)].style=6
seedOffices(old,coords)
assert.equal(old.lots.filter(office).length,1)

// Follow Nell on both sides of her lunch break in the fixed island bookshop.
const nell=roster(s).get(s.people.cast[2])
for(const minute of [500,773]){
 const stop=activity(s,nell,coords,minute)
 assert(stop.seat?.counter&&inBookRoom(spruce,stop.seat))
 const frame=game.frame(nell.id,minute+.01)
 assert(frame.finite&&inBookRoom(spruce,frame.camera))
 assert(frame.near.some(p=>p.id===nell.id&&inBookRoom(spruce,p)))
 for(const invalid of [{x:NaN},{camera:{x:0,z:Infinity}}]){
  assert.equal(game.residentPose(nell,{...stop,seat:{...stop.seat,...invalid}}),null)
 }
}

game.visit(5)
const clerk=[...roster(s).values()].find(p=>p.job==='Grain clerk')
assert.equal(activity(s,clerk,coords,540).to.label,ellisOffice.name)
assert.equal(game.frame(clerk.id,540).desks.length,2)
assert.equal(game.frame(clerk.id,605).desks.length,1)
assert.equal(game.frame(clerk.id,730).desks.length,0)
assert.equal(game.frame(clerk.id,775).desks.length,2)
assert.equal(game.frame(clerk.id,1300).desks.length,0)
for(const room of [r,ellisOffice]){
 for(const i of desks(room.w,room.d).keys()){
  const seat=deskSeat(room,i)
  for(const p of [seat.camera,seat.entry]){
   assert(inBookRoom(room,p))
   assert(!officeWalls(room).some(([x,z,w,d])=>Math.abs(x-p.x)<w+.24&&Math.abs(z-p.z)<d+.24))
  }
 }
}
console.log('Workplaces passed · occupied floors, glass, breaks, follow camera, closure and migration')
