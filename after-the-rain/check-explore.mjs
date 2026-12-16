import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {roadTraffic} from '../public/after-the-rain/roadTraffic.js'
import {roofIndex,setRoof} from '../public/after-the-rain/rooftops.js'
import {valuation,landReceipts} from '../public/after-the-rain/landValue.js'
import {streetAt,streetReport,frontageRoad} from '../public/after-the-rain/siteSurvey.js'
import {preset,restore} from '../public/after-the-rain/plots.js'
import {floorArea,makePlan} from '../public/after-the-rain/architecture.js'
import {matchesSite} from '../public/after-the-rain/commission.js'

for(const dir of [-1,1])for(const open of [true,false]){
 for(let i=0;i<=300;i++){
  const z=dir>0?12+i*1.73:534-i*1.73
  const x=-dir*(2.65-(open?Math.max(0,Math.min(1,(z-150)/32)):0))
  roadTraffic({z,dir,road:{open}},i*.17,(_,u,v)=>{
   assert(Math.abs(x-u)>2.4||Math.abs(z-v)>6,'Car in occupied lane')
  })
 }
}
const original={...preset(1),cover:true,arcade:true}
const over={...original,overArcade:true}
assert.ok(floorArea(over)>floorArea(original))
assert.ok(!matchesSite(original,over))
assert.equal(roofIndex({roof:true}),1)
for(const n of [2,3,4,1,0]){
 setRoof(over,n)
 const copy=restore([over])[0]
 assert.equal(roofIndex(copy),n)
 assert.ok(copy.overArcade)
}
const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
let input
document.addEventListener=(name,fn)=>{if(name==='input')input=fn}
const g=await loadGame(`
 export {state,coords,metrics,saveKey,draft,action,mode,zoomCity,surveySite,build,submit,review,simulate,validCity}
`)
const change=(id,n)=>input({target:{id,value:String(n),type:'select-one'}})
const s=g.state
assert.equal(g.metrics.budget.landTax,landReceipts(s,g.coords,s.lots))
assert.ok(g.metrics.budget.landTax>0)
const town=()=>valuation(s,2,g.coords).at(85,40).rate
const base=town()
s.region.plots[2].push({...preset(18),x:89,z:40})
assert(town()>base)
s.region.plots[2].pop()
assert.equal(town(),base)
s.region.grid[2].push([70,40,99,40,'walk'])
assert(town()>base)
s.region.grid[2].pop()
assert(streetAt(0,[],51,-24).editable)
assert.equal(frontageRoad(g.coords[0],[]).x,0)
g.zoomCity(1.2)
assert.equal(g.mode,2)
g.surveySite({index:0})
assert.match(panel.innerHTML,/Edit this property/)
assert.ok(!g.draft)
g.action('editProperty')
g.action('page1')
const cash=s.cash
change('frontWidth',4)
assert.equal(s.frontWidths[0],undefined)
g.action('frontRoad')
g.action('frontRoad')
assert.equal(s.cash,cash-12)
assert.deepEqual(s.frontWidths,{0:4})
assert.equal(s.street,5)
assert.deepEqual(JSON.parse(storage.get(g.saveKey)).frontWidths,{0:4})
const inspect=(x,z,city=s,grid=[])=>streetAt(0,grid,x,z,city,g.coords)
const report=hit=>streetReport(hit,s.street,(k,v)=>k+' '+v+'\n',()=>'')
const z=g.coords[0].z
assert.match(report(inspect(3.9,z)),/Centre width 9 m\nWest \/ east of centre 5 m \/ 4 m/)
assert.equal(inspect(4.5,z),null)
assert(inspect(-4.5,z))
assert.equal(inspect(5.9,z,{...s,frontWidths:{0:6}}).widths[1],6)
assert.match(report(inspect(1,z-10)),/Centre width 10 m/)
const block=[51,-50,51,0,'road',[14,8,2,1,3,0,0,1]]
assert.match(report(inspect(51,z,s,[block])),/Centre width 8 m/)
g.action('page0')
change('cover',3)
for(const n of [2,3,4]){
 change('roof',n)
 assert.equal(roofIndex(g.draft),n)
 g.build()
}
g.draft.plan=makePlan(g.draft)
g.build()
g.submit()
if(g.review)g.action('hProceed')
assert.equal(s.jobs.length,1)
g.simulate(35)
assert.ok(s.lots[0].overArcade)
assert.equal(s.lots[0].roofUse,4)
assert.ok(g.validCity(s))
console.log('Aerial inspection, frontages, land tax, roof styles, arcade floors and road traffic passed')
