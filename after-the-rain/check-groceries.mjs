import assert from 'node:assert/strict'
import {formats,foodForecast,foodMap,foodReport,foodType,foodPrice,storeFrame} from '../public/after-the-rain/groceries.js'
import {groceryScene} from '../public/after-the-rain/groceryScene.js'
import {costOf,designs,limits,preset,restore,units} from '../public/after-the-rain/plots.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {hearing,initHousing} from '../public/after-the-rain/housing.js'

const coords=[0,30,60,100].map((x,i)=>({x,z:0,angle:i%2?Math.PI/2:-Math.PI/2}))
const flat={...preset(1),w:17,d:14,h:6,bays:5}
const state={lots:[preset(6),flat,preset(6),flat],region:newRegion()}
initHousing(state,coords,2000)
const small={...flat,style:8,w:12,d:11},large={...flat,style:9,w:18}
const before=structuredClone(state)
const smallPlan=foodForecast(state,coords,0,0,small)
const largePlan=foodForecast(state,coords,0,2,large)
assert.ok(smallPlan.added>0)
assert.equal(largePlan.added,smallPlan.added*2)
assert.deepEqual(state,before)
assert.ok(hearing(state,0,1,large).lost>0)
assert.equal(foodForecast(state,coords,0,1,large).customers,smallPlan.added)
assert.equal(foodReport(state,coords,0).income,0)
state.lots[0]=small
state.lots[2]=large
const result=foodReport(state,coords,0)
assert.equal(result.served,result.homes)
assert.equal(result.stores.reduce((n,s)=>n+s.customers,0),result.homes)
assert.equal(result.income,largePlan.report.income)
assert.ok(!foodMap(result,0).includes('NaN'))
assert.ok(foodPrice(large,0)>foodPrice(small,0))
assert.equal(foodType(preset(8),2),undefined) // old street shop
assert.equal(foodType(preset(9),6),undefined) // old footpath
for(const id of [2,3,4,5,6,7]){
 const a=foodReport(state,coords,id)
 assert.ok(a.homes>0)
 assert.equal(a.served,0)
 const store={...preset(16),x:13,z:1}
 state.region.plots[id].push(store)
 assert.ok(foodReport(state,coords,id).served>0)
 assert.equal(foodReport(state,coords,0).served,result.served)
}
const saved=structuredClone(state)
normalizeRegion(saved)
assert.deepEqual(saved,state)
assert.ok(costOf(preset(16))>costOf(preset(15)))
assert.deepEqual(restore([{...preset(16),w:999}]),[])

function testEntrance(p,id,site){
 const walls=[]
 const ok=(...args)=>assert.ok(args.every(Number.isFinite))
 const api={box:ok,wall:ok,flat:ok,sign:()=>{},wood:1,concrete:2,block:(...w)=>walls.push(w)}
 groceryScene(p,id,api,site,true)
 assert.equal(walls.length,0)
 groceryScene(p,id,api,site)
 const frame=storeFrame(p,site)
 const blocked=(u,v)=>{
  const [x,z]=frame.point(u,v)
  return walls.some(([X,Z,w,d])=>Math.abs(x-X)<w+.24&&Math.abs(z-Z)<d+.24)
 }
 assert.ok(!frame.inside(...frame.point(0,frame.front+.1)))
 assert.ok(frame.inside(...frame.point(0,frame.front-.62)))
 assert.ok(blocked(0,frame.back+.45))
 assert.ok(blocked(2,frame.front))
 for(let v=frame.back+1.44;v<p.d/2+.2;v+=.09)assert.ok(!blocked(0,v))
}
for(const p of [small,large])for(const coord of coords)testEntrance(p,0,coord)
for(const style of [15,16]){
 assert.equal(designs[style],formats[style-15].name)
 const [w,W,d,D]=limits(style)
 for(const width of [w,W])for(const depth of [d,D])for(const r of [0,1,2,3]){
  const p={...preset(style),x:22,z:-14,r,w:width,d:depth}
  assert.equal(units(p),0)
  assert.deepEqual(restore([p]),[p])
  testEntrance(p,6)
 }
}
console.log('Grocer and supermarket placement, reach, overlap, hearings, save migration and walkable aisles passed')
