import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {foodReport,foodType,storeFrame} from '../public/after-the-rain/groceries.js'
import {preset} from '../public/after-the-rain/plots.js'
import {newRegion,seedWarehouses} from '../public/after-the-rain/region.js'

const game=await loadGame(`
 export {state,coords,blocked,lotConflict,restoreCity,planFor,groceriesPanel,insideStore,visitStore}
 export function visit(id){town=id;build()}
`)
const {state,coords}=game
const stores=list=>list.filter(p=>p.costco)
assert.equal(stores(state.region.plots.flat()).length,2)
assert.equal(foodType(preset(16),4).brand,'Sound Foods')
for(const id of [4,5]){
 game.visit(id)
 const list=state.region.plots[id]
 const [p]=stores(list),i=list.indexOf(p)
 assert.equal(game.lotConflict(p,i),'')
 assert.equal(foodType(p,id).brand,'Costco Wholesale')
 assert.ok(foodReport(state,coords,id).stores.find(s=>s.i===i).customers>0)
 assert.ok(game.planFor(id).marks.some(m=>m.name===p.customName&&m.x===p.x&&m.z===p.z))
 assert.match(game.groceriesPanel(),/Costco Wholesale/)
 const f=storeFrame(p)
 for(let v=f.back+1.5;v<=p.d/2+2;v+=.15)assert.ok(!game.blocked(...f.point(0,v)))
 game.visitStore(i)
 assert.equal(game.insideStore(),p.customName)
}
const saved=JSON.parse(JSON.stringify(state))
game.restoreCity(saved)
for(const id of [4,5])assert.deepEqual(stores(saved.region.plots[id]),stores(state.region.plots[id]))
saved.region.plots[4].splice(0,1)
game.restoreCity(saved)
assert.equal(stores(saved.region.plots[4]).length,0)

// A house or edited street on an older map takes precedence over a new shop.
const old={region:newRegion()},r=old.region
const home={...preset(7),x:132,z:38}
r.plots[4].push(home)
r.grid[5].push([94,-80,94,-21,'road'])
seedWarehouses(old)
assert.equal(r.plots[4][0],home)
const [still]=stores(r.plots[4]),[ellis]=stores(r.plots[5])
assert.equal(still.z,-2)
assert.equal(still.r,2)
// The road's reserved edge also reaches the approach at the second site.
assert.equal(ellis.z,38)
assert.equal(ellis.r,0)
const full={region:newRegion()}
full.region.grid[4].push([132,-21,132,57,'road'])
seedWarehouses(full)
assert.equal(full.region.plots[4].length,0)
console.log('Costco locations, grocery access, entrances, saves and fallback sites passed')
