import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {signs} from '../public/after-the-rain/premises.js'

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
const game=await loadGame(`
 export {state,build,shopAction,closePanel,action,panel,draft}
 export function inspectFront(x,y,z,angle,touch=false){
  closePanel()
  pos.set(x+sin(angle)*2,y,z+cos(angle)*2)
  yaw=-angle;pitch=0
  inspect(innerWidth/2,innerHeight/2,touch)
  return panel==='commerce'?econView:panel
 }
 export function stageMarket(){
  town=3
  const p={...preset(8),customName:'Pier Market',layout:3,r:1,x:95,z:60,w:16,d:14,vacancy:4}
  state.region.plots[town]=[p]
  Object.assign(state.region.life[town],{worksX:p.x,worksZ:p.z,worksStart:state.seconds})
  build()
  const mesh=world.find(o=>o.plot===0)
  mesh.count=mesh.n
  const frame=lotFrame(p)
  return {front:p.x+(frame.depth/2+.397-frame.center)*frame.scaleZ,span:frame.width*frame.scaleX/4,z:p.z}
 }
`)
const lot=game.state.lots[0],cash=game.state.cash
Object.assign(lot,{layout:1,tenants:[],vacancy:1,cover:false,customName:'Harbor Arcade'})
game.build()
game.build() // Reuse the cached mesh
const tap=j=>game.inspectFront(19-lot.d/2-.397,3.79,-15+(j-.5)*lot.w/2,-Math.PI/2)
assert.deepEqual(signs(lot),['FOR LEASE','FOR LEASE'])
assert.equal(tap(0),'lease-0-0')
assert.equal(tap(1),'lease-0-1')
assert.match(panel.innerHTML,/Street 2/)
assert.match(panel.innerHTML,/eco-lease-0-1-firm-1-0/)
assert.doesNotMatch(panel.innerHTML,/eco-lease-0-1-firm-9-0/) // hotel
const founder=panel.innerHTML.match(/eco-lease-0-1-founder-\d+/)[0]
game.shopAction(founder)
assert.equal(panel.innerHTML.match(/eco-start-\d+-0-1-/g).length,3)
assert.equal(panel.innerHTML.match(/eco-start-/g).length,3)
game.shopAction('eco-lease-0-1')
game.shopAction('eco-lease-0-1-firm-1-6')
assert.deepEqual(panel.innerHTML.match(/eco-bid-[\d-]+/g),['eco-bid-1-0-1-6'])
assert.equal(game.state.cash,cash)
game.shopAction('eco-bid-1-0-1-6')
assert.equal(game.state.cash,cash-94)
assert.deepEqual(signs(lot),['FOR LEASE','SOON · Tidepool Books'])
game.shopAction('eco-lease-0-1')
assert.match(panel.innerHTML,/no longer available/)
assert.equal(tap(0),'lease-0-0')
// A pending tenant's sign opens the property inspection before editing.
assert.equal(tap(1),'inspect')
assert.match(panel.innerHTML,/Harbor Arcade/)
assert.match(panel.innerHTML,/editProperty/)
assert.ok(!game.draft)
game.action('editProperty')
assert.equal(game.panel,'design')
assert.equal(game.draft.customName,lot.customName)
game.closePanel()

// The regional renderer scales and rotates this four-stall market.
// Construction also sorts all triangles by height before opening.
const {front,span,z}=game.stageMarket()
assert.equal(signs(game.state.region.plots[3][0])[0],'CLOSED · FOR LEASE')
for(let j=0;j<4;j++){
 assert.equal(game.inspectFront(front,3.864,z-(j-1.5)*span,Math.PI/2,true),'lease-0-'+j)
 assert.match(panel.innerHTML,new RegExp('Street '+(j+1)))
}
console.log('Lease signs, split units, resident proposals, targeted bids and rotated market stalls passed')
