import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {streetAt,streetReport,parcelAt} from '../public/after-the-rain/siteSurvey.js'
import {passages} from '../public/after-the-rain/streetGrid.js'

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
const game=await loadGame(`
 export {action,state,draft,drawing,inspection,groundUse}
 export function pointAt(x,z){
  mode=2;pos.set(x,80,z);pitch=-PI/2;yaw=0
  inspect(innerWidth/2,innerHeight/2,true)
 }
 export function visitTown(){
  closePanel();town=2;build()
 }
`)
const card=()=>panel.innerHTML
game.action('explore')
assert.match(card(),/Edit street sections/)
game.action('plan')
game.pointAt(51,-24)
assert.match(card(),/Edit this block/)
assert.deepEqual(game.inspection.road.link,[51,-50,51,0])
game.pointAt(0,-24)
assert.doesNotMatch(card(),/Edit this block/)
assert.match(card(),/regional access/)
game.pointAt(99,76)
assert.match(card(),/Inspect nearest lot/)
assert.match(card(),/Area estimate/)
assert.doesNotMatch(card(),/developPoint/)
game.action('developPoint')
assert.ok(!game.drawing)
game.action(card().match(/nearSite-\d+/)[0])
assert.match(card(),/Edit this property/)
// A click on the empty margin of a narrowed lot still selects the address.
game.state.lots[0].w=9
game.pointAt(19,-8)
assert.equal(game.inspection.index,0)
assert.ok(!game.draft)
assert.equal(parcelAt([{x:19,z:10,frontage:8},{x:19,z:19,frontage:10}],19,15),1)
assert.equal(game.groundUse({x:700,z:12}),null)
const passage=[...passages[0],'walk']
const hit=streetAt(0,[passage],23,-75)
assert.ok(hit&&!hit.editable)
assert.match(streetReport(hit,5,()=>'',()=>''),/Passage/)
game.visitTown()
game.pointAt(-11,42)
assert.match(card(),/Rail corridor/)
assert.doesNotMatch(card(),/developPoint/)
game.pointAt(115,42)
assert.match(card(),/Preview a project here/)
game.action('developPoint')
assert.ok(game.drawing)
console.log('City view street selection, protected routes, empty lots, land and town project previews passed')
