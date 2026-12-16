import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {catMotion,playCat,petCat} from '../public/after-the-rain/catTouch.js'
import {catKit,showCat} from '../public/after-the-rain/cats.js'

const noop=()=>{}
const kit=catKit({ball:noop,tri:noop,end:()=>({})})
const animal=kit[0]
const room={a:0,Z:4,y:0,world:(x,z)=>[x,z],cat:{perched:true,coat:0,phase:0,u:0,v:0,y:0}}
function pose(t){
 const meshes=[]
 const hit=showCat(room,kit,t,(...part)=>meshes.push(part),{x:.6,z:-1})
 assert.ok(meshes.every(p=>p[0]&&p.slice(1).every(Number.isFinite)))
 assert.ok(!hit.some(([part])=>part===animal.toy))
 return mesh=>meshes.filter(([part])=>part===mesh)
}
assert.equal(pose(5.2)(animal.tongue).length,1)
assert.equal(pose(8.2)(animal.blink).length,1)
const height=t=>pose(t)(animal.paw).map(p=>p[2])
const a=height(11),b=height(11+Math.PI/10)
assert.equal(a.length,2)
assert.ok((a[0]-a[1])*(b[0]-b[1])<0,'Kneading alternates forepaws')
for(const perched of [true,false]){
 const c=room.cat={...room.cat,perched,delay:0,petAt:undefined,playAt:undefined}
 assert.ok(playCat(c,12))
 assert.ok(!playCat(c,12.1))
 assert.equal(pose(12.34)(animal.toy).length,1)
 assert.equal(pose(12.34)(perched?animal.paw:animal.leg).length,perched?2:4)
 assert.equal(catMotion(c,13).clock,12)
 assert.ok(petCat(c,13))
 assert.equal(pose(13.25)(animal.toy).length,0)
 assert.ok(playCat(c,14))
 assert.equal(catMotion(c,15).clock,12)
 assert.equal(pose(20)(animal.toy).length,0)
 assert.ok(Math.abs(catMotion(c,20).clock-12.4)<1e-8)
}
const game=await loadGame(`
 export {action,viewing}
 export function visit(){
  enterFlat({index:0,p:state.lots[0],level:1,side:3,bay:2})
  moveActors(.1)
 }
`)
game.visit()
game.action('playCat')
assert.ok(Number.isFinite(game.viewing.room.cat.playAt))
console.log('Cat toy, grooming, blinking, kneading and interaction handoffs passed')
