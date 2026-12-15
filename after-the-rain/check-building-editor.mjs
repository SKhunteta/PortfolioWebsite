import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {arcadePosts} from '../public/after-the-rain/grounds.js'
import {preset,restore,lotFrame} from '../public/after-the-rain/plots.js'
import {siteX} from '../public/after-the-rain/quay.js'
import {spaces,fitCost,storefront,upper} from '../public/after-the-rain/premises.js'
import {capacity} from '../public/after-the-rain/housing.js'
import {matchesSite} from '../public/after-the-rain/commission.js'
import {makePlan} from '../public/after-the-rain/architecture.js'

const tower={...preset(3),h:24,offices:24,cover:true,arcade:true,shop:6,layout:10}
assert.equal(storefront(tower),null)
assert.equal(storefront({...tower,layout:0}),6)
assert.equal(spaces(tower).length,25)
assert.equal(fitCost(tower)-fitCost({...tower,offices:0}),24*35)
for(const town of [0,2]){
 assert.equal(capacity(tower,town),0)
 assert.ok(capacity({...tower,offices:23},town)>0)
}
assert.equal(upper({...tower,h:3}),3)
assert.equal(upper({...tower,offices:-1}),0)
assert.equal(upper({...tower,offices:2.5}),0)
assert.equal(upper({...tower,style:8}),0)
assert.deepEqual(restore([tower]),[tower])
assert.ok(!matchesSite(tower,{...tower,arcade:undefined}))
const plan=makePlan(tower)
plan.cells[0][0]=5
const custom=restore([{...tower,plan}])[0]
assert.equal(spaces(custom).at(-1).area,315)
for(const angle of [-Math.PI/2,Math.PI/2]){
 const site={x:angle<0?19:37,angle}
 const ends=(d,set)=>{
  const x=siteX(site,{style:1,set,d})*Math.sin(angle)
  return [x+d/2,x-d/2]
 }
 const [front,rear]=ends(14,0)
 assert.deepEqual(ends(10,0),[front,rear+4])
 assert.deepEqual(ends(14,1),[front-1,rear-1])
}

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
const g=await loadGame(`
 export {state,build,editor,closePanel,blocked,setWalk,coords,validCity,restoreCity,plotInput,show,drawing,startLot}
 export function visitTown(p){
  town=3;state.region.plots[town]=[p];build()
 }
`)
const lot=g.state.lots[1]
Object.assign(lot,{h:7,offices:7,layout:10,shop:6,set:1,d:11})
g.setWalk(lot,2)
g.build()
g.build() // Also check collision on a cached facade.
const x=siteX(g.coords[1],lot)-lot.d/2-3.38
for(const u of arcadePosts(lot.w))assert.ok(g.blocked(x,g.coords[1].z+u))
assert.ok(!g.blocked(x,g.coords[1].z))
g.editor(1)
assert.ok(panel.innerHTML.indexOf('id="style"')<panel.innerHTML.indexOf('Draw custom architecture'))
assert.match(panel.innerHTML,/All 7/)
assert.match(panel.innerHTML,/Preview Pip’s design/)
assert.doesNotMatch(panel.innerHTML,/walkFlat|id="shop"|Ask Pip/)
g.closePanel()
const city=structuredClone(g.state)
assert.ok(g.validCity(city))
g.restoreCity(city)
assert.equal(city.lots[1].offices,7)
assert.ok(city.lots[1].arcade)

const townLot={...tower,r:1,x:95,z:60,w:16,d:14,h:7,offices:4}
g.visitTown(townLot)
const frame=lotFrame(townLot)
const postX=townLot.x+(frame.depth/2+3.38-frame.center)*frame.scaleZ
for(const u of arcadePosts(frame.width))assert.ok(g.blocked(postX,townLot.z-u*frame.scaleX))
assert.ok(!g.blocked(postX,townLot.z))
g.startLot(null,0)
g.plotInput('h',3)
g.plotInput('layout',0)
g.plotInput('cover',1)
g.show()
assert.equal(g.drawing.p.offices,3)
assert.equal(g.drawing.p.arcade,undefined)
assert.ok(g.drawing.p.cover)
assert.match(panel.innerHTML,/id="lot-shop"/)
assert.match(panel.innerHTML,/All 3/)
assert.equal(townLot.offices,4)
assert.ok(townLot.arcade)
console.log('Building editor, office conversions, street alignment, arcade collision and saves passed')
