import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {openShop,point,shopEntry} from '../public/after-the-rain/workplaces.js'
import {bookRoom,inBookRoom} from '../public/after-the-rain/bookshop.js'
import {preset} from '../public/after-the-rain/plots.js'
import {makePlan} from '../public/after-the-rain/architecture.js'
import {groundPreset} from '../public/after-the-rain/layerGround.js'

const game=await loadGame(`
 export {state,coords,blocked,indoorProgress,pos,propertyCard,enterStorefront}
 export function visit(d){town=d;mode=0;landing=null;build()}
 export function inspectStore(index){inspection={index};panel='inspect';return propertyCard()}
 export function enter(index){inspection={index};panel='inspect';action('enterStorefront')}
`)
const {state,coords}=game
const unit={...preset(1),shop:3}
for(const id of [0,1,7,19,30,100])assert(openShop(unit,id),'Every address admits customers')
for(const patch of [{vacancy:1},{newWork:true},{layout:1},
 {layout:1,tenants:[{k:3,opening:1}]},
 {layout:1,offices:1,tenants:[null,null,{k:8}]}])
 assert(!openShop({...unit,...patch},3),'Vacant, unopened and upstairs tenants do not open the shop')
assert(openShop({...unit,layout:1,tenants:[null,{k:3}]},19),'An occupied second bay opens the shared entry')
assert(!openShop({...unit,style:6},3))
assert(!openShop({...unit,style:8},3,0))
assert(openShop({...unit,style:8},3,2))

function doorway(p,coord){
 const r=bookRoom(p,coord)
 // Walk across the rendered front in both directions; furniture, side and
 // rear walls must remain solid, including the walking capsule's padding.
 for(let distance=-1.1;distance<=1.4;distance+=.07){
  const {x,z}=point(r,0,r.d/2+distance/r.sz)
  assert(!game.blocked(x,z),'Blocked entrance '+JSON.stringify({p,coord,distance}))
 }
 const entry=shopEntry(p,coord)
 assert(inBookRoom(r,entry))
 assert(!game.blocked(entry.x,entry.z))
 assert(game.indoorProgress(entry.x,entry.z,1.67)>.5,'Store interior shelters the visitor')
 const side=point(r,r.w/2,0),back=point(r,0,-r.d/2)
 assert(game.blocked(side.x,side.z),'Side wall retained')
 assert(game.blocked(back.x,back.z),'Rear wall retained')
}

// Existing Alderton apartment storefronts, rather than only fixture addresses.
let visited=0
for(const [i,p] of state.lots.entries()){
 if(p.style>=4||!openShop(p,i))continue
 doorway(p,coords[i])
 assert.match(game.inspectStore(i),/Enter storefront/)
 game.enter(i)
 assert(inBookRoom(bookRoom(p,coords[i]),game.pos),'Inspection action enters the actual store')
 visited++
}
assert(visited>12)

// Generic shop types used to be solid regional blocks. Sweep the real scene
// builder through every orientation, narrow parcels and covered entrances.
for(const style of [0,1,2,3,8])for(const r of [0,1,2,3])for(const cover of [false,true]){
 const p={...preset(style),x:100,z:-66,w:style===8?7:9,d:10,r,cover,shop:3}
 state.region.plots[2]=[p]
 game.visit(2)
 doorway(p)
 assert.match(game.inspectStore(0),/Enter storefront/)
 game.enter(0)
 assert(inBookRoom(bookRoom(p),game.pos))
}
const p={...unit,x:100,z:-66,r:1,layout:1,tenants:[null,{k:3,name:'Gallery'}]}
state.region.plots[2]=[p]
game.visit(2)
doorway(p)
delete p.tenants
p.vacancy=1
game.visit(2)
assert.doesNotMatch(game.inspectStore(0),/Enter storefront/)
const closedEntry=shopEntry(p)
assert(game.blocked(closedEntry.x,closedEntry.z))

// Painted ground plans retain their solid fixtures and open customer aisles.
delete p.vacancy
delete p.layout
p.plan={...makePlan(p),ground:groundPreset('passage')}
game.visit(2)
const room=bookRoom(p)
const aisle=point(room,0,0),counter=point(room,-room.w*2.5/6,-room.d/2+.5)
assert(!game.blocked(aisle.x,aisle.z))
assert(game.blocked(counter.x,counter.z))
console.log('Storefront access passed · all Alderton addresses, regional rotations, narrow doors, vacancies, second tenants, inspection actions and painted grounds')
