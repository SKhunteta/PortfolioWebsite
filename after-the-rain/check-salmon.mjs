import assert from 'node:assert/strict'
import {restore,nursery,action,daily,run,kit,draw,observations,panel,fishery} from '../public/after-the-rain/salmon.js'
import {dailyBudget} from '../public/after-the-rain/budget.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {fleetStats} from '../public/after-the-rain/passage.js'
const day=(y,m,n=1)=>(Date.UTC(y,m-1,n)-Date.UTC(2042,10,13))/86400000
function basin(){
 const s={cash:700,day:0,minute:540,sound:{view:0},transit:0,region:newRegion(),longwater:{projects:[]}}
 restore(s)
 return s
}
const budget=s=>dailyBudget(s,[],60,fleetStats(s.region))
const act=(s,k)=>action(s,4,k,{note:()=>{}})
const healthy=basin(),bare=basin(),control=basin()
assert.ok(act(healthy,'span'))
assert.ok(act(bare,'clear'))
assert.equal(healthy.cash,555)
assert.equal(bare.cash,735)
assert.ok(!act(bare,'clear'))
assert.equal(bare.cash,735)
assert.ok(!act({...bare,cash:84},'anchor'))
assert.ok(!act(bare,'constructor'))
assert.ok(nursery(healthy)>nursery(control)&&nursery(control)>nursery(bare))
const west=control.region.plots[4]
west.push({x:-99,w:18,d:18,style:6})
assert.ok(nursery(control)<60)
west[0].style=4
assert.ok(nursery(control)>60)
west.pop()
control.region.grid[4].push([-100,20,-80,20,'road'])
assert.ok(nursery(control)<60)
control.region.grid[4].pop()

for(let year=2043;year<=2046;year++){
 for(const s of [healthy,bare,control]){
  s.day=day(year,6)
  daily(s)
  daily(s)
  assert.equal(s.salmon.broods.length,year-2042)
  const copy=JSON.parse(JSON.stringify(s))
  assert.deepEqual(restore(copy),s.salmon)
  s.day=day(year,9)
 }
 if(year<2046)assert.deepEqual(run(healthy),run(bare))
}
assert.ok(run(healthy).shifts>run(bare).shifts)
assert.ok(run(healthy).cases>run(bare).cases)
assert.ok(budget(healthy).salmon>budget(bare).salmon)
assert.equal(budget(healthy).receipts-budget(bare).receipts,budget(healthy).salmon-budget(bare).salmon)
assert.ok(budget(healthy).income>budget(bare).income)
assert.ok(act(bare,'anchor'))
assert.ok(run(healthy).fees>run(bare).fees,'Restoration cannot alter an adult run overnight')
const winter=structuredClone(healthy)
winter.day=day(2046,12)
assert.equal(run(winter).shifts,0)
const ledger=budget(winter)
winter.sound.view=4
assert.equal(run(winter,true).cases,run(healthy).cases)
assert.deepEqual(budget(winter),ledger)
for(let y=2047;y<=2080;y++){
 winter.day=day(y,6)
 daily(winter)
 assert.equal(winter.salmon.broods.length,4)
}
winter.salmon={open:1,wood:'true',broods:[null,{year:2080,fry:NaN},{year:2012,fry:10},{year:99999,fry:100}]}
assert.deepEqual(restore(winter),{open:false,wood:true,broods:[]})

let id=0
function mesh(...args){assert.ok(args.flat().every(Number.isFinite))}
const models=kit({tri:mesh,pole:mesh,box:mesh,end:()=>++id})
const actors={people:Array.from({length:33},()=>({body:200,leg:201})),marine:{boats:[101,102,103]}}
function render(s,d,pos){
 const seen=[]
 function push(m,...coords){assert.ok(m);mesh(...coords);seen.push(m)}
 draw({s,d,pos,t:21.7,models,actors,push})
 return seen
}
const mid={x:-135,z:52.5},pier={x:-42,z:18.5}
assert.equal(render(healthy,4,mid).filter(m=>m===models.eagle).length,run(healthy).shifts)
assert.ok(render(healthy,4,mid).some(m=>models.fish.includes(m)))
assert.equal(render(healthy,6,pier).filter(m=>m>=101&&m<=103).length,run(healthy).shifts)
assert.ok(render(healthy,6,pier).includes(models.menu))
assert.ok(render({...healthy,minute:297},6,pier).includes(200))
assert.ok(!render({...healthy,minute:1410},6,pier).includes(200))
assert.deepEqual(render(healthy,4,pier),[])
assert.equal(observations(healthy,4,mid)[0].id,'fork-coho')
assert.equal(observations(healthy,6,pier)[0].id,'bellhaven-catch')
assert.equal(observations(healthy,6,{x:-35,z:-12})[0].id,'drift-coho')
assert.deepEqual(observations(healthy,6,mid),[])
assert.match(panel(healthy,4,id=>id),/nature-salmon-visit/)
assert.match(fishery(healthy,id=>id,()=>''),/nature-salmon-clear/)
console.log('West Fork · restored cohorts, delayed Bellhaven shifts, daily revenue, seasonal views and scenes passed')
