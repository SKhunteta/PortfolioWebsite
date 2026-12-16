import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {preset,restore,overlap,footprint} from '../public/after-the-rain/plots.js'
import {divideTown,validSplits} from '../public/after-the-rain/frontages.js'
import {openingTenant} from '../public/after-the-rain/economy.js'
import {garageLevels} from '../public/after-the-rain/garageTour.js'
import {setStalls,garage} from '../public/after-the-rain/garages.js'
import {streetScene,quote,checkGrid,networkRoads,restoreGrid} from '../public/after-the-rain/streetGrid.js'
import {signs} from '../public/after-the-rain/premises.js'

for(let n=0;n<=24;n++){
 const p=preset(2)
 setStalls(p,n)
 assert.equal(garage(p).spaces,n)
 assert.equal(garageLevels(p).reduce((a,l)=>a+l.count,0),n)
 assert.deepEqual(restore([p]),[p])
}
for(let r=0;r<4;r++){
 const old={...preset(1),w:18,r},p={...old,w:9}
 const {side,retained}=divideTown(old,p)
 assert(!overlap(footprint({...p,...retained}),footprint(side)))
 assert.equal(side.w,9)
 assert(!divideTown(old,{...p,w:12}))
}
for(let layout=1;layout<=11;layout++){
 const f=openingTenant({...preset(0),layout},preset(1),0)
 assert(f.uses.includes(layout))
}
for(let shop=0;shop<7;shop++){
 const p={...preset(0),shop}
 assert.equal(openingTenant(p,{...p,layout:1},0).shop,shop)
 assert.equal(openingTenant(p,p,0),undefined)
}
const road=[103,-50,103,0,'road',[14,8,2,1,3,0,0,1]]
const park=[103,-50,103,0,'walk',[12,4,3,2,3,1,1,1]]
assert.equal(checkGrid(0,[road]),'')
assert.equal(checkGrid(0,[park]),'')
assert(checkGrid(0,[[...road.slice(0,5),[10,8,2,2,0,0,0,0]]]))
assert(checkGrid(0,[[...road.slice(0,5),[12,8,2,2,0,0,1,0]]]))
assert.deepEqual(networkRoads(0,[road]),networkRoads(0))
assert.notDeepEqual(networkRoads(0,[park]),networkRoads(0))
assert(quote([road],[park]).cost>0)
assert.equal(quote([road],[structuredClone(road)]).cost,0)
assert.deepEqual(restoreGrid([[park]],[[]])[0],[park])
function draw(edit){
 const calls={flat:[],tree:[],quad:[],block:[],box:[],end:[]}
 streetScene(0,[edit],Object.fromEntries(Object.keys(calls).map(k=>[k,(...a)=>calls[k].push(a)])))
 assert(calls.tree.length&&calls.block.length)
 return calls
}
assert(draw(road).quad.length)
assert.equal(draw(park).quad.length,0)
const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
let input
document.addEventListener=(event,fn)=>{if(event==='input')input=fn}
const g=await loadGame(`
 export {state,action,editor,price,submit,draft,coords,build,simulate,parseCity,restoreCity,validCity,saveKey,save,plotAction,plotInput,drawing,review}
 export function drawBlock(){
  moveActors(0)
  selectVisible(false)
  return moving.map(([mesh])=>mesh)
 }
 export {actors}
 export function drag(dx,dy,shiftKey=false){
  const before=aim.clone(),a=azimuth
  pointers.set(1,{x:90,y:90,d:0})
  canvas.onpointermove({pointerId:1,clientX:90+dx,clientY:90+dy,shiftKey})
  canvas.onpointerup({pointerId:1})
  return [Math.round(before.distanceTo(aim)),a===azimuth]
 }
 export function visit(depth=15){
  town=3
  state.region.plots[3]=[{...preset(1),x:125,z:12,w:18,d:depth,r:1}]
  build();startLot(null,0)
 }
`)
const change=(id,value,type='range')=>input({target:{id,value:String(value),type,nextElementSibling:{}}})
const s=g.state
s.cash=5000
s.region.grid[0]=[park]
g.build()
g.action('parking')
change('park-minimum',7)
assert.equal(s.region.parking[0].minimum,.35)
g.editor(24)
change('style',1,'select-one')
change('layout',4,'select-one')
change('w',9)
const [distance,fixed]=g.drag(240,100)
assert(distance>2&&fixed)
assert.deepEqual(g.drag(90,0,true),[0,false])
assert.equal(g.draft.w,9)
change('set',4)
change('edge',3,'select-one')
g.action('split')
const before=g.price().cost
change('garage-bays',7)
assert(g.price().cost>before)
assert.equal(g.draft.edge,3)
const cost=g.price().cost,cash=s.cash
g.submit()
if(g.review)g.action('hProceed')
assert.equal(s.cash,cash-cost)
assert(g.validCity(s))
g.simulate(7)
// Completing a narrow building used to queue undefined glass and stop the frame.
const meshes=g.drawBlock()
assert(meshes.includes(g.actors.work.panes.get('wide9')))
for(let w=8;w<=18;w++)for(const kind of ['wide','shop','floor']){
 const pane=g.actors.work.panes.get(kind+w)
 assert(pane?.n>0&&Number.isFinite(pane.rad),kind+w)
}
assert.equal(s.lots.length,49)
assert.equal(s.housing.areas[0].sites.length,49)
assert.equal(g.coords[48].z-g.coords[24].z,9)
assert.equal(garage(s.lots[24]).spaces,7)
assert.doesNotMatch(signs(s.lots[24])[0],/LEASE/)
assert(g.validCity(s))
assert(!validSplits({...s,splits:[{i:24,w:11}]},48))
g.editor(48)
change('style',0,'select-one')
change('shop',6,'select-one')
g.submit()
if(g.review)g.action('hProceed')
g.simulate(7)
assert.equal(s.lots[48].style,0)
assert.equal(s.lots[48].shop,6)
assert.equal(s.lots[48].tenants[0].k,28)
assert(g.save())
const copy=g.parseCity(storage.get(g.saveKey))
assert(g.validCity(copy))
g.restoreCity(copy)
assert.equal(copy.lots[48].tenants[0].k,28)
assert.deepEqual(copy.region.grid[0],[park])
// Complete the two other legal subdivisions. Reload from actual storage and
// run visibility selection again so an invalid mesh cannot stall the next frame.
for(const [i,w] of [[25,8],[26,10]]){
 g.editor(i)
 change('style',1,'select-one')
 change('layout',4,'select-one')
 change('w',w)
 g.action('split')
 g.submit()
 if(g.review)g.action('hProceed')
 g.drawBlock()
 g.simulate(7)
 assert.equal(g.coords[i].frontage,w)
 assert(g.drawBlock().includes(g.actors.work.panes.get('wide'+w)))
}
assert(g.save())
const reload=await loadGame(`
 export {resumed,coords}
 export function drawReload(){
  moveActors(0)
  selectVisible(false)
  return [8,9,10].map(w=>moving.some(([mesh])=>mesh===actors.work.panes.get('wide'+w)))
 }
`)
assert(reload.resumed)
assert.deepEqual(reload.drawReload(),[true,true,true])
g.visit()
g.plotInput('w',9)
g.plotAction('split')
g.plotAction('apply')
if(g.review)g.action('hProceed')
assert.equal(g.drawing.index,-1)
assert.equal(g.drawing.p.w,9)
assert.equal(g.drawing.p.z,7.5)
g.plotAction('apply')
assert.equal(s.region.plots[3].length,2)
assert.deepEqual(restore(s.region.plots[3]).map(p=>p.w),[9,9])
// The adjoining street shop inherits the full depth of the original building.
g.visit(28)
g.plotInput('w',9)
g.plotAction('split')
g.plotAction('apply')
if(g.review)g.action('hProceed')
assert.equal(g.drawing.p.d,28)
const beforeShop=s.cash
g.plotAction('apply')
assert(s.cash<beforeShop)
assert.equal(s.region.plots[3].length,2)
assert(g.save())
const afterShop=await loadGame('export {state,resumed} // deep split reload')
assert(afterShop.resumed)
assert.equal(afterShop.state.cash,s.cash)
assert.deepEqual(afterShop.state.region.plots[3].map(p=>[p.style,p.w,p.d]),[[1,9,28],[8,9,28]])
console.log('Block sections, adjustable parking, setbacks, conversions, subdivided addresses and reload passed')
