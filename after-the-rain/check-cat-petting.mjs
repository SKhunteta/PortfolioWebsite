// Exercise actual room geometry, pointer handling and animated poses.
import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {touchesCat} from '../public/after-the-rain/catTouch.js'
import {Ray,Vector3} from '../public/after-the-rain/three.js'

const game=await loadGame(`
 stick.firstChild={style:{}}
 window.getSelection=()=>null
 canvas.setPointerCapture=()=>{}
 export {state,viewing,leaveFlat}
 export function visit(level,side,bay){
  resize()
  enterFlat({index:0,p:state.lots[0],level,side,bay})
  catTick(.1)
 }
 export function catTick(dt){t+=dt;moveActors(dt)}
 export function catPose(){
  const {room,catParts}=viewing,kit=actors.cats[room.cat.coat]
  const part=mesh=>catParts.find(p=>p[0]===mesh)?.slice(1)
  return {head:part(kit.head),body:part(kit.body)||part(kit.sitting),blink:!!part(kit.blink)}
 }
 export function catTap([x,y,z],drag=false,pointerType='mouse'){
  const [u,v]=project(x,y,z)
  const e={pointerId:1,button:0,clientX:u*innerWidth/W,clientY:v*innerHeight/H,pointerType,preventDefault(){}}
  canvas.onpointerdown(e)
  if(drag){
   canvas.onpointermove({...e,clientX:e.clientX+20})
   canvas.onpointermove(e)
  }
  canvas.onpointerup(e)
 }
`)
const {day,minute}=game.state
for(const [level,side,bay,perched] of [[1,3,2,true],[3,0,3,false]]){
 game.visit(level,side,bay)
 const cat=game.viewing.room.cat
 assert.equal(cat.perched,perched)
 const start=game.catPose()
 game.catTap(start.head,true)
 assert.equal(cat.petAt,undefined,'Looking around must not pet a cat')
 const [x,y,z]=start.head
 game.catTap([x,y+.7,z])
 assert.equal(cat.petAt,undefined,'A tap on empty space did not miss')
 game.catTap(perched?start.head:start.body,false,perched?'mouse':'touch')
 const first=cat.petAt
 assert.ok(Number.isFinite(first))
 game.catTick(.3)
 assert.ok(game.catPose().blink)
 assert.notDeepEqual(game.catPose().head,start.head)
 assert.deepEqual(game.catPose().body,start.body)
 game.catTap(game.catPose().head)
 assert.equal(cat.petAt,first)
 game.catTick(.4)
 game.catTap(game.catPose().head)
 assert.ok(cat.petAt>first)
 game.catTick(1.5)
 assert.deepEqual(game.catPose().body,start.body)
 game.catTick(.9)
 if(!perched)assert.notDeepEqual(game.catPose().body,start.body)
 game.leaveFlat()
 game.visit(level,side,bay)
 assert.equal(game.viewing.room.cat.petAt,undefined)
 game.leaveFlat()
}
game.visit(1,3,0)
assert.ok(!game.viewing.room.cat)
game.catTap([0,0,0])
game.leaveFlat()
assert.equal(game.state.day,day)
assert.equal(game.state.minute,minute)

// A closer triangle (e.g. a table) must block a tap on a cat behind it.
const ray=new Ray(new Vector3(),new Vector3(0,0,1))
const data=new Float32Array(40)
for(const i of [0,20])data.set([-1,-1,0,0,0,1,-1,0,0,0,0,1,0],i)
const parts=[[{p:0,n:1,rad:2},0,0,2,0]],mesh={p:80,n:1}
for(const z of [1,3]){
 for(const i of [22,27,32])data[i]=z
 assert.equal(touchesCat(ray,parts,mesh,data.buffer),z>2)
}
console.log('Apartment cat clicks, taps, occlusion, drag rejection, repeat pets and patrol recovery passed')
