// Use real district collision bounds, the actual meshes and each field-walk
// button. Unit checks alone cannot tell if an animal is behind the player.
import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
const game=await loadGame(`
 export {state,action,restoreCity,validCity,parseCity}
 export function arriveForStudy(d){
  town=state.location=d;state.minute=840;state.sound.view=2;build()
  walkAt(6,12);return nature.panel(state,town,btn,pos,t,[],false)
 }
 export function look(dt=.3){
  t+=dt;camera(dt);moveActors(dt);observeLife()
  const bad=moving.some(([o,...args])=>!o?.n||!args.every(Number.isFinite))
  return {d:town,x:pos.x,y:pos.y,z:pos.z,bad,blocked:blocked(pos.x,pos.z),
   items:nearbyLife().map(o=>o.id),crouched,focus:rainLife.focus(state,town,pos,t)}
 }
`)
const s=game.state
for(const d of [0,2,3,4,5,6,7]){
 const html=game.arriveForStudy(d)
 assert.match(html,/Pip’s field journal/)
 for(const [,button] of html.matchAll(/data-act="(nature-[^"]+)"/g)){
  if(!/-(visit|nail|walk|landing|seals|jay|eagle|bear|toad|crow|otter|dipper)$/.test(button))continue
  game.arriveForStudy(d)
  game.action(button)
  const v=game.look()
  assert.ok(!v.bad&&!v.blocked,JSON.stringify({d,button,v}))
  if(button==='nature-rainLife-visit'){
   assert.ok(v.focus,'No lens in district '+d)
   game.action('crouch')
   const low=game.look()
   assert.ok(low.crouched&&v.y-low.y>.85)
   game.action('crouch')
   assert.ok(!game.look().crouched)
  }
  if(button.startsWith('nature-encounters-')){
   const seen=game.look(3.3)
   assert.ok(seen.items.some(k=>k.startsWith('watch-')),JSON.stringify({button,seen}))
  }
  if(button==='nature-habitats-visit')assert.ok(v.items.includes('habitat-'+d),JSON.stringify(v))
  if(button.startsWith('nature-individuals-')){
   // The dipper can be submerged when the walk begins.
   const recognized=frame=>frame.items.some(k=>k.startsWith('wild-'))
   assert.ok(recognized(v)||recognized(game.look(3)),JSON.stringify(v))
  }
 }
}
game.arriveForStudy(0)
s.sound.view=0
game.action('nature-rainLife-visit')
game.look(3)
const copy=game.parseCity(JSON.stringify(s))
assert.ok(game.validCity(copy))
game.restoreCity(copy)
assert.ok(copy.journal.pages.some(p=>p.id==='rain-cane'))
for(const key of ['salmon','journal','rainLife','glacierLife','habitats'])delete copy[key]
game.restoreCity(copy)
assert.ok(copy.journal.pages.length===0)
assert.ok(game.validCity(copy))
console.log('Natural history · seven districts, walk targets, watches, crouching, restores and pre-feature saves passed')
