import assert from 'node:assert/strict'
import {callAt,calls,season} from '../public/after-the-rain/seasons.js'
import {parties,shorePlan,shoreCollision,sideTrips,transfer,coachAt,landings} from '../public/after-the-rain/cruise.js'
import {preset} from '../public/after-the-rain/plots.js'

const state={day:0,sound:{view:4},jobs:[],region:{industry:{},plots:[],life:[]},
 lots:[0,1,2,3].map(shop=>({...preset(1),shop,set:0}))}
const coords=state.lots.map((_,i)=>({x:19,z:-15-i*20,angle:-Math.PI/2}))
const walls=[[0,0,2,3],[-9,17,4,4],[71,-46,2,14]]
const blocked=(x,z,list=walls)=>list.some(([u,v,a,b])=>Math.abs(x-u)<a+.24&&Math.abs(z-v)<b+.24)
const indexed=shoreCollision(walls,blocked)
for(let x=-30;x<80;x+=.5)for(let z=-70;z<30;z+=.5)assert.equal(indexed(x,z),blocked(x,z))

for(const [d,start,end,visitors] of calls){
 state.region.plots[d]=[]
 const call=callAt(state,d,start)
 assert.equal(callAt(state,d,start-.1),null)
 assert.equal(callAt(state,d,end),null)
 assert.equal(call.visitors,visitors)
 if(d===7){
  assert.equal(visitors,0)
  assert.ok(!landings[d])
  continue
 }
 const plan=shorePlan(state,d,coords,indexed)
 const actions=new Set(),out=new Set(),returned=new Set()
 let guides=0,bags=0
 const at=m=>{
  const people=[]
  parties(plan,call,m,q=>people.push(q))
  return people
 }
 assert.equal(at(start-.1).length+at(end).length,0)
 for(let m=start;m<end;m+=.5){
  for(const p of at(m)){
   assert.ok([p.x,p.z,p.y,p.a,p.phase].every(Number.isFinite))
   actions.add(p.action)
   if(p.guide)guides++
   if(p.bag)bags++
   if(p.action!=='pier')assert.ok(!blocked(p.x,p.z))
   if(p.action==='pier'){
    const [ship,,,dock]=landings[d]
    if(p.x<dock){
     assert.ok(p.x>=ship+9.6&&p.y>=.08&&p.y<=1.241)
     assert.equal(Math.sign(Math.sin(p.a)),p.returning?-1:1)
     if(p.returning)returned.add(p.id)
     else out.add(p.id)
    }
   }
  }
 }
 assert.ok(guides&&bags&&actions.has('photo')&&actions.has('buy'))
 if(!d)for(const task of ['coffee','meal','read'])assert.ok(actions.has(task))
 if(landings[d]){
  assert.ok(out.size>10)
  assert.deepEqual(returned,out)
 }
 const mid=at((start+end)/2)
 assert.ok(mid.length>=8)
 assert.deepEqual(at((start+end)/2),mid)
}
// Shop availability, a second retail unit, a construction site and a vacancy.
state.lots[1].tenants=[{k:1,opening:1}]
state.lots[2].vacancy=1
state.jobs=[{i:3}]
assert.deepEqual(sideTrips(state,0,coords).map(v=>v.at(-1).action),['coffee'])
state.region.plots[2]=[{...preset(8),r:3,layout:1,tenants:[null,{k:24}]}]
assert.equal(sideTrips(state,2,coords)[0].at(-1).action,'read')

// Boarding is possible only at a stopped coach or a stopped train.
assert.equal(coachAt(3,2).stopped,false)
assert.equal(coachAt(17,2).z,12)
const crowd=(time,stopped)=>{
 const people=[]
 transfer(2,.8,time,{stopped,z:12,elapsed:5},q=>people.push(q))
 return people
}
assert.equal(crowd(2,false).length,0)
assert.ok(crowd(28,false).some(q=>q.y<1&&q.walk))
assert.ok(crowd(2,true).some(q=>q.y>7&&q.walk))
state.sound.view=5
assert.ok(!season(state).call)
for(const [d,start] of calls)assert.equal(callAt(state,d,start),null)
console.log('Cruise schedules, two-way gangways, tours, purchases, transit and no-landing rules passed')
