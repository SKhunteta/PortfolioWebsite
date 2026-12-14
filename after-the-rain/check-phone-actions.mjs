// Use the rendered lease signs and cat geometry rather than mocked hit tests.
import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
const query=document.querySelector
document.querySelector=k=>k==="#buildingName"?null:query(k)
const game=await loadGame(`
 export {state,viewing,leaveFlat,action,panel,econView,closePanel,nearbyPrompt,phoneResident}
 export function aimPhone(sign,reverse=false){
  pos.set(19-state.lots[0].d/2-.397-4,1.67,-15+(sign-.5)*state.lots[0].w/2)
  yaw=reverse?-PI/2:PI/2;pitch=.43;t+=.5;selectVisible(false)
 }
 export function stagePhoneResidents(){
  pitch=-.25
  neighbors=[{id:1,x:pos.x-1,z:pos.z,dist:1,y:0},{id:2,x:pos.x+2,z:pos.z,dist:2,y:0}]
 }
 export function phoneShops(){
  resize();Object.assign(state.lots[0],{layout:1,tenants:[],vacancy:1,cover:false})
  build()
 }
 export function apartmentVisit(bay){
  enterFlat({index:0,p:state.lots[0],level:1,side:3,bay})
  t+=.1;moveActors(.1)
  if(viewing.room.cat){
   const [,x,y,z]=viewing.catParts.at(-1)
   pos.set(x,y,z+.5)
   yaw=pitch=0
  }
 }
`)
game.phoneShops()
game.aimPhone(0)
assert.match(game.nearbyPrompt(),/phoneLease-0-0/)
game.aimPhone(1)
game.action('phoneLease-0-0')
assert.notEqual(game.panel,'commerce','A stale prompt cannot recruit at another shop')
assert.match(game.nearbyPrompt(),/phoneLease-0-1/)
game.action('phoneLease-0-1')
assert.equal(game.econView,'lease-0-1')
game.closePanel()
game.aimPhone(0,true)
assert.doesNotMatch(game.nearbyPrompt(),/phoneLease-0/)
game.stagePhoneResidents()
assert.equal(game.phoneResident()?.id,1)
game.aimPhone(0)
game.stagePhoneResidents()
assert.equal(game.phoneResident()?.id,2)
game.apartmentVisit(2)
assert.match(game.nearbyPrompt(),/phonePet/)
game.action('phonePet')
assert.ok(Number.isFinite(game.viewing.room.cat.petAt))
game.leaveFlat()
game.apartmentVisit(0)
assert.equal(game.nearbyPrompt(),'')
console.log('Phone prompts for visible residents, apartment pets and split leases passed')
