import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {restore,change,report,daily,cast,reel,boats} from '../public/after-the-rain/fisheries.js'
import {duration,pose} from '../public/after-the-rain/fishingScene.js'
import {run,nursery,daily as spawn} from '../public/after-the-rain/salmon.js'
import {markets} from '../public/after-the-rain/economy.js'
import {dateOf} from '../public/after-the-rain/calendar.js'

const s={day:0,cash:1000}
const f=restore(s)
assert.ok(report(s).cases.every(n=>n>0))
assert.equal(change(s,'constructor'),undefined)
assert.equal(change(s,'limit-99'),undefined)
for(const k of ['racks','market','smoke','grass']){
 assert.ok(change(s,k))
 assert.equal(change(s,k),undefined)
}
assert.equal(s.cash,630)
assert.equal(report(s,29).mature,false)
assert.equal(report(s,30).mature,true)
assert.equal(report(s,30).cases[2],15)
assert.equal(report(s,150).cases[1],0)
assert.equal(report(s,30).oysterFloor,0,'Expanded pier markets can take the entire summer harvest')
assert.equal(report({...s,fishery:{...f,market:false}},30).oysterFloor,1)
const poor={day:0,cash:5}
restore(poor)
assert.equal(change(poor,'market'),undefined)
assert.equal(poor.cash,5)
assert.deepEqual(restore(structuredClone(s)),f)
assert.deepEqual(restore({day:0,fishery:{limit:-1,coho:400,stock:Infinity,market:'yes',racks:1,log:[null,{}]}}),restore({day:0}))

// A closure persists across saves and a small bounce above 30%.
const low={day:1,fishery:{stock:3011,limit:32}}
restore(low)
daily(low)
assert.ok(low.fishery.rebuilding)
assert.equal(report(low).cases[1],0)
low.day++
daily(low)
assert.ok(low.fishery.stock>=3000)
assert.ok(restore(low).rebuilding)
while(low.fishery.stock<4500){low.day++;daily(low)}
assert.equal(low.fishery.rebuilding,false)
const shaded={day:0,region:{plots:{4:[{x:-99,style:4},{x:-98,style:4},{x:-97,style:4}]}},salmon:{open:true,wood:true},fishery:{spawners:8800}}
assert.equal(nursery(shaded),100)

const rest=structuredClone(s),busy=structuredClone(s)
change(rest,'coho-0')
change(rest,'limit-0')
change(busy,'limit-32')
assert.equal(run(rest).cases,0)
assert.ok(run(rest).strength>0)
assert.equal(run(rest).fees,0)
for(let d=1;d<=3653;d++){
 for(const city of [rest,busy]){
  city.day=d
  spawn(city)
  daily(city)
  const stock=city.fishery.stock
  daily(city)
  assert.equal(city.fishery.stock,stock)
  assert.ok(stock>=0&&stock<=10000)
  const r=report(city)
  assert.equal(r.cases.reduce((a,b)=>a+b),r.canned+r.smoked+r.packed+r.sales)
  if(stock<3000)assert.equal(r.cases[1],0)
  if(dateOf(d).getUTCMonth()===4)assert.equal(r.salmon.fees,0)
 }
 if(d===50)assert.ok(rest.fishery.stock>busy.fishery.stock)
 if(d===180)assert.ok(nursery(rest)>nursery(busy))
}
assert.ok(rest.salmon.broods.at(-1).fry>busy.salmon.broods.at(-1).fry)
for(let i=0;i<16;i++){
 const e={cast:cast(s,7),start:1}
 assert.ok(reel(s,e,e.cast.wait+2))
 assert.ok(!reel(s,e,e.cast.wait+2))
}
assert.equal(f.log.length,10)
for(const delay of [-1,5]){
 const e={cast:cast(s,6),start:0}
 assert.ok(!reel(s,e,e.cast.wait+delay))
}
for(let j=0;j<=duration*10;j++){
 const [a,b,c]=boats.map((_,i)=>pose(i,j/10))
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>13)
 assert.ok([a,b,c].every(p=>p.x<=-81&&p.z>=37))
}
const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
const g=await loadGame(`
 export {state,action,pos,blocked,excursion,coords,save,saveKey,parseCity,restoreCity,validCity,advanceDays,panel,outingHud,metrics}
 export function tick(dt){
  t+=dt;outingCamera(dt);moveActors(dt)
  return moving.every(([m,...args])=>!!m&&args.slice(0,4).every(Number.isFinite))
 }
`)
const city=g.state
g.action('manage');g.action('fisheries')
assert.equal(g.panel,'fisheries')
assert.match(panel.innerHTML,/fish-boat-1/)
g.action('fish-limit-0')
assert.doesNotMatch(panel.innerHTML,/fish-boat-1/)
g.action('fish-boat-1')
assert.equal(g.excursion,null)
g.action('fish-limit-16')
const before=city.cash
g.action('fish-smoke');g.action('fish-market');g.action('fish-racks')
assert.equal(city.cash,before-305)
const r=report(city)
assert.equal(g.metrics.budget.fishFees,r.fees)
assert.equal(g.metrics.budget.salmon,r.salmon.fees)
const towns=markets(city,g.coords)
assert.ok(towns[6].output.catch>=r.supply[6])
assert.ok(towns[6].output.provisions>=r.provisions)
g.action('fish-cannery-6')
assert.ok(!g.blocked(g.pos.x,g.pos.z))
g.action('fisheries')
for(let i=0;i<3;i++){
 g.action('fish-boat-'+i)
 assert.equal(g.excursion.i,i)
 assert.ok(g.tick(17))
 assert.match(g.outingHud(),/Haul now/)
 g.action('fishHaul')
 assert.equal(g.excursion.view,'deck')
 assert.ok(g.tick(5))
 g.action('fishView');g.action('camera')
 assert.ok(g.tick(duration-22+.01))
 assert.equal(g.excursion,null)
 assert.equal(city.location,boats[i].town)
 assert.ok(!g.blocked(g.pos.x,g.pos.z))
 g.action('fisheries')
}
g.action('fish-boat-1');g.action('leaveOuting')
assert.deepEqual(city.fishery.sailed,[1,1,1])
g.action('fisheries');g.action('fish-cast-7')
g.tick(g.excursion.cast.wait+1)
assert.match(g.outingHud(),/Reel now/)
g.action('fishReel');g.tick(.01)
assert.match(g.outingHud(),/Released/)
g.action('fishReel');g.tick(.1);g.action('fishReel')
assert.equal(city.fishery.log.length,1)
g.action('leaveOuting')
assert.ok(!g.blocked(g.pos.x,g.pos.z))
g.advanceDays(1)
assert.equal(city.fishery.last,city.day)
g.save()
const restored=g.parseCity(storage.get(g.saveKey))
assert.ok(g.validCity(restored))
g.restoreCity(restored)
assert.deepEqual(restored.fishery,city.fishery)
console.log('Island fleet, outings, market supply, coho recovery, crab quotas, oyster growth and saves passed')
