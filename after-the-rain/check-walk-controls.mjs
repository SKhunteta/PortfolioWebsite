import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

// ESDF exercises both shortcut conflicts (observe and photo) and keys
// changing direction (S and D). Bind by code, independent of typed text.
const layout=[...'ESDF'].map(label=>({code:'Key'+label,label}))
storage.set('atr.walkKeys',JSON.stringify(layout))
const game=await loadGame(`
 export {keys,walkHint,pos,action}
 export function step(){
  pos.set(0,1.67,0);velocity.set(0,0,0);yaw=turnGoal=0;walls=[]
  camera(.25)
  return [Math.sign(pos.x),Math.sign(pos.z)]
 }
 export function travel(){roadTrip={walk:true}}
 export function room(){roadTrip=null;viewing={}}
`)
const target={matches:()=>false}
const down=(code,extra={})=>onkeydown({code,target,...extra})
const up=code=>onkeyup({code})
assert.equal(game.walkHint(),'ESDF')
for(const [k,x,z] of [['KeyE',0,-1],['KeyS',-1,0],['KeyD',0,1],['KeyF',1,0],['KeyW',0,0],['ArrowUp',0,-1]]){
 down(k)
 assert.deepEqual(game.step(),[x,z],k)
 up(k)
 assert.deepEqual(game.step(),[0,0])
}
down('KeyE',{key:'é'})
down('KeyW')
up('KeyW')
assert.equal(game.keys.KeyW,true)
up('KeyE')
down('KeyE',{target:{matches:()=>true}})
down('KeyF',{ctrlKey:true})
assert.deepEqual(game.step(),[0,0])
game.action('plan')
down('KeyE')
assert.equal(game.keys.KeyE,true,'Plan retains altitude controls')
up('KeyE')
game.action('walk')
for(const open of [game.travel,game.room]){
 open()
 down('KeyF')
 assert.equal(game.keys.KeyD,true)
 up('KeyF')
 assert.equal(game.keys.KeyD,false)
}

for(const [i,invalid] of ['broken',JSON.stringify(Array(4).fill(layout[0])),JSON.stringify([...layout.slice(0,3),{code:'Escape',label:'X'}])].entries()){
 storage.set('atr.walkKeys',invalid)
 const fresh=await import('../public/after-the-rain/walkControls.js?invalid='+i)
 assert.equal(fresh.walkHint(),'WASD')
}
console.log('Remapped walking, shortcut priority, release, text entry, travel and fallback controls passed')
