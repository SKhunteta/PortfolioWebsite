import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {roster} from '../public/after-the-rain/people.js'
import {activity,itinerary} from '../public/after-the-rain/routines.js'
import {servicePost} from '../public/after-the-rain/serviceShifts.js'
import {refresh} from '../public/after-the-rain/economy.js'

const g=await loadGame(`
 export {state,coords,residentPose,blocked,groceriesPanel,airportPanel,restoreCity}
 export function visit(d){town=d;build()}
 export function follow(id,minute,task){
  state.minute=minute
  escort={id,snap:true}
  residentCamera(.016)
  const auto=pos.clone()
  journalAction('angle')
  residentCamera(.016)
  if(escort.current.seat&&pos.distanceTo(auto)>1e-6)throw Error('Lock changed the view at '+escort.current.label)
  moveActors(0)
  escort=null
  return {visible:neighbors.filter(q=>q.id===id).length,clear:!blocked(pos.x,pos.z),
   prop:moving.some(([mesh])=>mesh===actors.work[task])}
 }
`)
const {state:s,coords}=g
const staff=d=>[...roster(s).values()].filter(p=>p.d===d&&p.post)
for(const d of [4,5]){
 g.visit(d)
 assert.equal(staff(d).length,d===4?3:8)
 const meals=[]
 for(const p of staff(d)){
  const job=servicePost(s,p),a=itinerary(s,p,coords)
  assert.ok((job.site==null?g.airportPanel():g.groceriesPanel()).includes('ps-'+p.id))
  assert.ok(!g.blocked(job.seat.x,job.seat.z),p.name)
  assert.equal(servicePost(s,{...p,age:66}),undefined)
  assert.equal(servicePost(s,{...p,age:17}),undefined)
  assert.ok(a.every((q,i)=>!i||a[i-1].t<q.t))
  assert.equal(a[0].how,'private')
  assert.equal(a.at(-1).how,'private')
  assert.equal(a.filter(q=>q.task==='lunch').length,1)
  if(p.post==='island'||p.post==='ellis')meals.push(job.lunch)
  for(const [i,q] of a.entries()){
   if(q.how==='walk'){
    const current=activity(s,p,coords,q.t)
    for(let j=1;j<200;j++){
     const at=g.residentPose(p,{...current,u:j/200})
     assert.ok(at?.walk&&!g.blocked(at.x,at.z),p.name+' · '+q.label+' at '+j)
    }
   }
   if(!q.task)continue
   if(q.task==='lunch'||q.task==='smoke'){
    assert.equal(q.seat,undefined)
    assert.equal(a[i+2].seat,a[2].seat)
   }else assert.deepEqual(q.seat,job.seat)
   assert.deepEqual(g.follow(p.id,q.t+1,q.task),{visible:1,clear:true,prop:true},p.name+' · '+q.label)
  }
  if(['bags','stock'].includes(p.post)){
   assert.ok(a.some(v=>v.task==='smoke'))
   assert.ok(!itinerary({...s,day:1},p,coords).some(v=>v.task==='smoke'))
  }
 }
 if(d===5)assert.ok(Math.abs(meals[0]-meals[1])>=50)
}
const copy=JSON.parse(JSON.stringify(s))
g.restoreCity(copy)
for(const p of staff(5))assert.deepEqual(itinerary(copy,roster(copy).get(p.id),coords),itinerary(s,p,coords))
const [clerk]=staff(4),store=s.region.plots[4][0]
store.r=1
refresh(s)
assert.deepEqual(itinerary(s,clerk,coords)[2].seat,servicePost(s,clerk).seat)
s.region.plots[4].splice(0,1)
refresh(s)
assert.ok(!itinerary(s,clerk,coords).some(q=>q.seat||q.to.label.includes('Costco')))
console.log('Eleven staff schedules, follow cameras, shift props, walk routes, breaks, save reload, rotation and removal passed')
