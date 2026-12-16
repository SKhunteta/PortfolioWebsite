import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {readPhoneSettings,setPhoneOption} from '../public/after-the-rain/phoneSettings.js'

globalThis.matchMedia=()=>({matches:true})
innerWidth=375
innerHeight=760
const g=await loadGame(`
 window.getSelection=()=>null
 canvas.setPointerCapture=()=>{}
 resize()
 export function invertY(){setDragOption('invertY',true)}
 export {phoneSettings,turnGoal,lookGoal,azimuth,tilt,aim,pos,mode,panel}
 export function drag(view,pointerType='touch',follow=false){
  mode=view
  if(follow)escort={angle:{yaw:0,pitch:-.5}}
  const e={pointerId:1,pointerType,button:0,clientX:280,clientY:180,preventDefault(){}}
  const angles=()=>follow?[escort.angle.yaw,escort.angle.pitch]:mode?[azimuth,tilt]:[turnGoal,lookGoal]
  const initial=angles()
  canvas.onpointerdown(e)
  e.clientX+=40;e.clientY+=20
  canvas.onpointermove(e)
  canvas.onpointerup(e)
  const delta=angles().map((n,i)=>n-initial[i])
  escort=null
  return delta
 }
 export function reset(){
  panel='views'
  const choices=hubPanel()
  action('recenterCamera')
  return choices
 }
`)
function near(values,expected){
 values.forEach((value,i)=>assert.ok(Math.abs(value-expected[i])<1e-8,`${value} vs ${expected[i]}`))
}
near(g.drag(0),[.168,-.084])
setPhoneOption(g.phoneSettings,'walkLook',0)
setPhoneOption(g.phoneSettings,'aerialLook',2)
g.invertY()
assert.deepEqual(readPhoneSettings(),g.phoneSettings)
near(g.drag(0),[.168*.6,.084*.6])
near(g.drag(0,'mouse'),[.168,.084])
near(g.drag(0,'touch',true),[.2*.6,.1*.6])
const heading=g.turnGoal,feet=g.pos.clone()
assert.match(g.reset(),/Recenter camera/)
assert.equal(g.panel,'')
assert.equal(g.turnGoal,heading)
assert.equal(g.lookGoal,0)
assert.deepEqual(g.pos,feet)
for(const view of [1,2]){
 if(view===1)near(g.drag(view),[.2*1.6,-.08*1.6])
 else {
  const before=g.aim.clone()
  near(g.drag(view),[0,0])
  assert.ok(g.aim.distanceTo(before)>0,"City view must pan instead of rotating")
 }
 g.reset()
 assert.equal(g.mode,view)
 near([g.aim.x,g.aim.z,g.azimuth,g.tilt],[-4,-20,view===1?1:0,view===1?.42:.79])
}
console.log('Phone camera preferences, walk, follow, aerial, recenter and mouse input passed')
