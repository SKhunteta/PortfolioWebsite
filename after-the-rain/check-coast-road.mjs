import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {length,frame,center,frontage,restoreCoast,proposal,develop,drive,blocks,first,span} from '../public/after-the-rain/coastRoad.js'
import {section} from '../public/after-the-rain/coastScene.js'
import {employment} from '../public/after-the-rain/employment.js'

assert.equal(blocks*span+first*2,length)
assert.deepEqual(restoreCoast([null,{},7,1.1,'2',-1,2]).slice(0,7),[0,0,0,0,0,0,2])
for(let s=0;s<=length;s++){
 const [x,z]=frame(0,center(s),s),[u,v]=frame(5,center(s),s)
 assert.equal(x+u,0)
 assert.equal(z+v,length+24)
}
const r={coast:restoreCoast()},state={region:r,cash:0}
const single={block:3,side:0,lot:1,scope:0,kind:4}
assert.equal(develop(state,single),undefined)
assert.equal(frontage(r).sites,0)
state.cash=50000
assert.deepEqual(develop(state,single).ids,[26])
assert.equal(develop(state,single),undefined)
assert.equal(proposal(r,{...single,block:27,scope:2,side:2}).ids.length,8)
assert.equal(develop(state,{...single,scope:3,kind:1}).ids.length,111)
assert.equal(r.coast[26],4)
assert.equal(frontage(r).gaps,0)
assert.equal(develop(state,{...single,kind:0}).people,-42)
assert.equal(frontage(r).gaps,1)
assert.equal(frontage(r,5).people,336)
assert.equal(develop(state,{...single,kind:5,scope:3,side:2}).ids.length,113)
assert.equal(frontage(r).sites,224)
for(const to of [0,5]){
 const j={to,delay:1,offset:to?-2.6:2.6,s:to?0:length,speed:0}
 for(let n=0;n<50;n++)drive(j,.1,1,1)
 assert.equal(j.speed,16)
 assert.equal(Math.abs(j.offset),3.72)
 for(let n=0;n<20;n++)drive(j,.1,-1,0)
 assert.equal(j.speed,0)
}
for(const snow of [false,true]){
 const road=[]
 const check=(...v)=>{for(const n of v.flat())if(typeof n==='number')assert(Number.isFinite(n))}
 const api={snow,s:state,highway:snow,works:!snow,leaves:[1,2,3],win:[4,5],tri:check,box:check,wall:check,sign:check,flat:check,
  facade(x,z,a,f){check(x,z,a);f()},
  quad(a,b,c,d,col,m,...rest){check(a,b,c,d,col,m,...rest);if(m===6)road.push([a[2],c[2]])}}
 r.coast=r.coast.map((_,i)=>i%7)
 for(let i=0;i<length/span;i++)for(let layer=0;layer<3;layer++)section(api,i,layer)
 let next=72
 for(const [a,b] of road){assert.equal(a,next);next=b}
 assert.equal(next,12+length-120)
}

const g=await loadGame('export {state,action,coastView,journeyStep,roadTrip,town,survey,save,saveKey,parseCity,restoreCity,advanceDays,keys}')
const s=g.state,opening=g.survey(),before=employment(s,5).jobs
// The headless DOM returns a node for every selector, even absent form inputs.
const query=document.querySelector
document.querySelector=k=>k.startsWith("#buildingName")?null:query(k)
g.action('coast')
Object.assign(g.coastView,{...single,scope:3,kind:1})
g.action('coastApply')
assert.equal(frontage(s.region).gaps,0)
for(const d of [0,5])assert.equal(g.survey().populations[d],opening.populations[d]+336)
Object.assign(g.coastView,{...single,block:25,kind:6})
g.action('coastApply')
assert.equal(employment(s,5).jobs,before+94)
assert(g.survey().budget.coastCare>0)
assert(g.save())
const copy=g.parseCity(storage.get(g.saveKey))
g.restoreCity(copy)
assert.deepEqual(copy.region.coast,s.region.coast)
assert.deepEqual(copy.census,s.census)
g.action('coastDrive')
g.keys.KeyW=true
for(let n=0;n<50;n++)g.journeyStep(.05)
assert(g.roadTrip.speed>0)
g.keys.KeyW=false
g.action('coastSwitch')
const at=g.roadTrip.s
g.action('reverseTrail')
g.action('pace')
for(let n=0;n<10;n++)g.journeyStep(.1)
assert(g.roadTrip.s<at)
g.action('reverseTrail')
function traverse(dest){
 for(let n=0;n<20000&&g.roadTrip;n++){
  g.journeyStep(.1)
  if(g.roadTrip)assert(g.roadTrip.scenery.length>0)
 }
 assert.equal(g.roadTrip,null)
 assert.equal(g.town,dest)
 assert.equal(s.location,dest)
}
traverse(5)
s.region.highways[0]=0
g.action('coastDrive')
g.action('pace')
traverse(0)
g.advanceDays(2)
for(const d of [0,5])assert.equal(s.census.current.areas[d].end,g.survey().populations[d])
console.log('Coast Road passed · all tiles, both directions, driving, walking, redevelopment, budget, jobs, census and reload')
