import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {inBookRoom,spruce} from '../public/after-the-rain/bookshop.js'

const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const g=await loadGame(`
 window.getSelection=()=>null
 canvas.setPointerCapture=()=>{}
 export {state,town,escort,pos,yaw,pitch,journalAction,residentHud,panel}
 export function frame(minute=state.minute){
  state.minute=minute
  residentCamera(.016)
  return residentPose(roster(state).get(escort.id),escort.current)
 }
 export function drag(x,y,pointerType){
  const e={pointerId:1,pointerType,button:0,clientX:200,clientY:120,preventDefault(){}}
  canvas.onpointerdown(e)
  e.clientX+=x;e.clientY+=y
  canvas.onpointermove(e)
  canvas.onpointerup(e)
 }
`)
const action=g.journalAction
const view=()=>[g.town,g.pos.x,g.pos.y,g.pos.z,g.yaw,g.pitch]
const original=view()
const nell=String(g.state.people.cast[2])
action(nell)
action('time500')
g.frame()
const shop=view()
assert.match(g.residentHud(),/Lock angle/)
action('angle')
g.frame()
assert.match(g.residentHud(),/Angle locked/)
shop.forEach((n,i)=>assert(Math.abs(n-view()[i])<1e-8))
g.drag(160,60,'touch')
g.frame()
assert.notEqual(g.yaw,shop[4])
assert(g.pitch<shop[5])
assert(inBookRoom(spruce,g.pos))
const angle=[g.yaw,g.pitch]
action('skip')
const start=g.frame()
assert(start.walk)
const turn=new Set()
for(let minute=712.1;minute<722;minute+=.2){
 const q=g.frame(minute)
 turn.add(q.a)
 assert.deepEqual([g.yaw,g.pitch],angle)
 const dx=q.x-g.pos.x,dz=g.pos.z-q.z
 assert(Math.abs(Math.atan2(dx,dz)-g.yaw)<1e-8)
 assert(Math.abs(Math.atan2(1.15-g.pos.y,Math.hypot(dx,dz))-g.pitch)<1e-8)
}
assert(turn.size>1)
action('angle')
g.frame(500)
assert.deepEqual(view(),shop)
g.drag(-80,30,'mouse')
g.frame()
assert(g.escort.angle)
const yaw=g.yaw
onkeydown({code:'ArrowRight',preventDefault(){}})
g.frame()
assert(g.yaw>yaw)
g.frame(0)
assert(!g.residentHud().includes('ps-snap'))
onkeydown({code:'Escape'})
assert.deepEqual(view(),original)
action(nell)
action('time500')
g.frame()
assert(!g.escort.angle)
g.drag(2,1,'touch')
assert.equal(g.panel,'people')
assert.equal(g.escort,null)
assert.deepEqual(view(),original)
console.log('Follow camera passed · lock, mouse, touch, keyboard, walking turns, reset, privacy and exit')
