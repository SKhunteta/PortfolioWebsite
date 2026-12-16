import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {commission,restoreForest,surveyForest,centre,checkSite} from '../public/after-the-rain/longwater.js'
import {standReader,daily} from '../public/after-the-rain/forestLife.js'
import {findStand,readTrees,cutError,harvestQuote,regionalQuote,routePoints,startWork,retireWork,plantBack,forestDay,ship,impact,localDiscount,travelFactor,corridorQuote} from '../public/after-the-rain/forestIndustry.js'
import {facilities,footprint,pieces,boundsOK,workPoint} from '../public/after-the-rain/forestFootprint.js'
import {nursery} from '../public/after-the-rain/salmon.js'
import {refresh} from '../public/after-the-rain/economy.js'
import {roster} from '../public/after-the-rain/people.js'
import {itinerary} from '../public/after-the-rain/routines.js'
import {portFreight} from '../public/after-the-rain/timberFreight.js'

const {sites,gates,zone,land}=surveyForest()
const fresh=()=>{const s={day:0,cash:6000,trust:90,weather:0,region:{rail:[],highways:[]}};restoreForest(s);return s}
const city=fresh(),f=city.longwater
for(const c of [0,1]){
 const p=centre(land.find(k=>zone[k]===c))
 assert.ok(cutError(f,p,'clear'))
 assert.ok(corridorQuote(f,'trail',[p,{...p,x:p.x+90}]).error)
}
assert.ok(cutError(f,sites[0],'select'))
assert.ok(cutError(f,gates[4],'clear'))
const p=findStand(f,sites[0],'clear')
const options=['select','clear','thin'].map(k=>harvestQuote(f,p,k))
assert.ok(options[1].wood>options[0].wood&&options[0].wood>options[2].wood)
assert.ok(harvestQuote(f,p,'salvage').error)
const storm=fresh()
storm.day=3;storm.weather=3;daily(storm)
const salvage=findStand(storm.longwater,sites[0],'salvage')
assert.ok(salvage&&harvestQuote(storm.longwater,salvage,'salvage').wood)
const clear=options[1]
city.cash=0
assert.ok(startWork(city,clear))
assert.equal(f.works.length,0)
city.cash=2000
const fish=nursery(city)
assert.equal(startWork(city,clear),'')
assert.ok(startWork(city,clear))
assert.ok(checkSite(f,p,1))
assert.equal(readTrees(f,p).age,0)
assert.ok(nursery(city)<fish)
assert.equal(standReader(f).rail(p.x-sites[0].x,1200-(p.z-sites[0].z)).age,0)
for(city.day=1;city.day<clear.due;city.day++)forestDay(city)
assert.equal(f.timber.logs,0)
forestDay(city)
assert.equal(f.timber.logs,clear.wood)
const develop=structuredClone(city)
assert.equal(checkSite(develop.longwater,p,0),'')
assert.equal(commission(develop,p,0,'Mill cabin'),'')
assert.equal(develop.longwater.projects[0].felled,0)
assert.equal(develop.longwater.timber.cut,clear.wood)
assert.ok(plantBack(develop,develop.longwater.works[0]))
assert.equal(plantBack(city,f.works[0]),'')
assert.ok(plantBack(city,f.works[0]))
city.day+=365*24;forestDay(city)
assert.ok(readTrees(f,p).height>8&&!readTrees(f,p).old)
city.day+=365*280;forestDay(city)
assert.ok(readTrees(f,p).old)
assert.equal(impact(city).carbon,0)
const bad=structuredClone(city)
bad.longwater.works.push(null,{...clear,points:[gates[4]]},{...clear,type:'constructor'},{...clear,points:[{x:Infinity,z:0}]})
assert.deepEqual(restoreForest(bad),f)
const valley=fresh()
for(const link of ['h0','h1','h2','h3','h4','h5','h6','h7','r2','r3','r4','r5']){
 for(const style of [0,1,2,3,4]){
  const work=regionalQuote(valley,link,style)
  assert.ok(work.trees>0&&work.minutes>0,link+' '+style+' '+work.error)
  assert.ok(pieces(work).every(s=>s.bore||boundsOK(s.a,s.b,s.r)))
 }
}
for(let d=2;d<6;d++)for(let i=0;i<3;i++)assert.ok(regionalQuote(valley,'e'+d+i).trees)
const forest=valley.longwater
const direct=regionalQuote(valley,'h3'),tunnel=regionalQuote(valley,'h3',2)
assert.ok(tunnel.bore>direct.bore&&tunnel.trees<direct.trees&&tunnel.cost>direct.cost)
const pair=[{x:107500,z:402500},{x:108500,z:402500}]
for(const type of Object.keys(facilities)){
 const w=corridorQuote(forest,type,pair)
 assert.ok(w.cost>0&&w.area>0,type+' '+w.error)
}
assert.equal(startWork(valley,direct),'')
const path=workPoint(forest.works[0])
assert.equal(footprint(forest)(path.x,path.z).w.type,'highway')
assert.equal(standReader(forest).rail(49,1200).density,0)
assert.equal(retireWork(valley,forest.works[0],true),'')
assert.equal(readTrees(forest,path).origin,'Restoration')

const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const g=await loadGame('export {state,coords,advanceDays,save,saveKey,parseCity,restoreCity,editor,draft,price,submit,regionChange,survey,action}')
const s=g.state,woods=s.longwater
const build=use=>commission(s,centre(land.find(k=>!checkSite(woods,centre(k),use))),use,'Pine '+use)
assert.equal(build(5),'')
assert.equal(build(6),'')
assert.equal(startWork(s,harvestQuote(woods,p,'clear')),'')
refresh(s)
const employees=[...roster(s).values()].filter(p=>p.forestry)
assert.ok(employees.length)
assert.ok(itinerary(s,employees[0],g.coords).some(a=>a.label.includes('Longwater')))
g.advanceDays(11)
const t=woods.timber
assert.ok(t.lumber>60&&t.cut>0)
const once=structuredClone(t)
forestDay(s)
assert.deepEqual(t,once)
g.editor(0)
g.draft.h++
const quoted=g.price(),before=t.lumber
assert.ok(quoted.discount>0&&localDiscount(s,100)>0)
g.submit()
assert.equal(t.lumber,before-quoted.discount*3)
t.freight='rail'
assert.ok(ship(s))
t.freight='truck'
assert.equal(ship(s),'')
assert.ok(ship(s))
assert.ok(g.save())
const copy=g.parseCity(storage.get(g.saveKey))
g.restoreCity(copy)
assert.deepEqual(copy.longwater,woods)
g.advanceDays(3)
assert.ok(t.sold>0&&t.earned>0&&!t.ship)
const sold=t.sold
g.advanceDays(2)
assert.equal(t.sold,sold)
for(const kind of ['truck','rail','barge']){
 const shown=[]
 portFreight({timber:{ship:60,freight:kind}},{[kind]:kind},(...a)=>shown.push(a),25,0,false)
 assert.equal(shown[0][0],kind)
}
woods.design.h1=[{x:103000,z:404000}]
const custom=regionalQuote(s,'h1',5)
assert.equal(custom.points.length,3)
const balance=s.cash
assert.match(g.regionChange('fundHighway',1,5),/Funded/)
assert.equal(s.cash,balance-custom.cost-520)
assert.deepEqual(woods.works.at(-1).points,routePoints(woods,'h1',5))
g.advanceDays(18)
assert.ok(woods.works.at(-1).open)
assert.notEqual(travelFactor(s,0,2,false),1)
assert.match(g.regionChange('removeHighway',1),/Removed/)
assert.equal(woods.works.at(-1).retired,s.day)
assert.equal(travelFactor(s,0,2,false),1)
assert.ok(g.save())
const saved=g.parseCity(storage.get(g.saveKey))
g.restoreCity(saved)
assert.deepEqual(saved.longwater,woods)
console.log('Longwater protection, four harvests, crews, milling, boards, exports, ten infrastructure types, 60 alignments, restoration and saves passed')
