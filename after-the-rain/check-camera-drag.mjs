import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
let input
document.addEventListener=(name,fn)=>{if(name==='input')input=fn}
const g=await loadGame(`
 export {aim,mode,azimuth,tilt,radius,action,canvas,zoomCity,turnGoal,lookGoal}
 export function aimNorth(){azimuth=0;tilt=1;aim.set(0,2,0)}
`)
const c=g.canvas
window.getSelection=()=>null
c.setPointerCapture=()=>{}
const drag=(x,y,shiftKey=false,pointerType="mouse")=>{
 const start={pointerType,button:0,pointerId:1,clientX:300,clientY:210,preventDefault(){}}
 c.onpointerdown(start)
 c.onpointermove({...start,clientX:300+x,clientY:210+y,shiftKey})
 c.onpointerup(start)
}
const set=(id,checked)=>input({target:{id,type:'checkbox',checked}})

// The reported path was opening Terminal Yard, leaving it, then scrolling
// out. The camera should keep its position, then let a drag move its target.
g.action('firstSite')
const focus=g.aim.clone(),distance=g.radius,heading=g.azimuth
g.action('close')
assert.equal(g.mode,2)
assert.ok(g.aim.equals(focus))
assert.equal(g.radius,distance)
assert.equal(g.azimuth,heading)
g.zoomCity(177/distance)
const angle=g.azimuth
drag(22,18)
assert.ok(g.aim.distanceTo(focus)>1)
assert.equal(g.azimuth,angle)
const panned=g.aim.clone()
drag(22,18,true)
assert.ok(g.aim.equals(panned))
assert.notEqual(g.azimuth,angle)

// District orbit remains available until the user zooms out. Even a
// large pinch should let the player pan before switching to the atlas.
g.action('orbit')
const district=g.aim.clone(),orbit=g.azimuth
drag(22,18)
assert.equal(g.mode,1)
assert.ok(g.aim.equals(district))
assert.notEqual(g.azimuth,orbit)
g.zoomCity(3)
assert.equal(g.mode,2)
drag(22,18)
assert.ok(g.aim.distanceTo(district)>1)

// Inversion is independent for each axis and only affects camera gestures.
g.action('views')
assert.match(panel.innerHTML,/Invert horizontal drag/)
assert.match(panel.innerHTML,/Invert vertical drag/)
for(const [x,y] of [[false,false],[true,false],[false,true],[true,true]]){
 set('invertX',x);set('invertY',y)
 g.aimNorth()
 drag(20,18)
 assert.equal(g.aim.x>0,x)
 assert.equal(g.aim.z>0,y)
 drag(20,18,true)
 assert.equal(g.azimuth<0,x)
 assert.equal(g.tilt<1,y)
}
assert.match(panel.innerHTML,/Invert mouse look/)
assert.deepEqual(JSON.parse(storage.get('atr.cameraDrag')),{x:true,y:true,mouseY:false})
const reloaded=await import('../public/after-the-rain/cameraDrag.js?reload')
assert.equal(reloaded.dragX(8),-8)
assert.equal(reloaded.dragY(6),-6)
g.action('walk')
const before=g.lookGoal
drag(0,18)
assert.ok(g.lookGoal<before,'Inverting map drag should leave mouse look alone')
set('invertY',false)
set('invertMouseY',true)
const [yaw,pitch]=[g.turnGoal,g.lookGoal]
drag(22,18)
assert.ok(g.turnGoal<yaw&&g.lookGoal>pitch)
const mouse=await import('../public/after-the-rain/cameraDrag.js?mouse')
assert.equal(mouse.lookY(6,'mouse'),-6)
assert.equal(mouse.dragY(6),6)
const after=g.lookGoal
drag(0,18,false,'touch')
assert.ok(g.lookGoal<after,'Mouse look should not change touch input')
storage.set('atr.cameraDrag',JSON.stringify({x:false,y:true}))
const legacy=await import('../public/after-the-rain/cameraDrag.js?legacy')
assert.equal(legacy.lookY(6,'mouse'),-6)
storage.set('atr.cameraDrag','not JSON')
const fallback=await import('../public/after-the-rain/cameraDrag.js?invalid')
assert.equal(fallback.dragX(8),8)
assert.equal(fallback.dragY(6),6)
console.log('Post-editor panning, orbit handoff and persistent camera drag controls passed')
