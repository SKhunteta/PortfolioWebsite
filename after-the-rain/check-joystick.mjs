import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

globalThis.matchMedia=()=>({matches:true})
innerWidth=390
innerHeight=844
const g=await loadGame(`
 window.getSelection=()=>null
 stick.setPointerCapture=canvas.setPointerCapture=()=>{}
 stick.getBoundingClientRect=()=>({left:0,top:500,width:96,height:96})
 export const taps=[]
 inspect=(...args)=>taps.push(args)
 export {canvas,stick,joy,turnGoal,pointers,stickMode}
 export function scene(m=0,p=''){mode=m;panel=p;syncStick()}
 export function fixed(){phoneSettings.stick='fixed';syncStick()}
`)
const event=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,pointerType:'touch',button:0,preventDefault(){}})
const {canvas,stick}=g
const down=event(1,115,658),up=event(1,115,584),look=event(2,315,540)
g.scene()
assert.equal(g.stickMode,'floating')
assert.equal(stick.style.visibility,'hidden')
canvas.onpointerdown(down)
assert.equal(stick.style.left,'115px')
assert.equal(stick.style.top,'658px')
canvas.onpointermove(event(1,116,656))
assert.deepEqual(g.joy,{x:0,y:0})
canvas.onpointerup(down)
assert.deepEqual(g.taps,[[115,658,true]])

// Either thumb can land first. Losing the camera pointer must not interrupt walking.
for(const first of [1,2]){
 const yaw=g.turnGoal
 if(first===2)canvas.onpointerdown(look)
 canvas.onpointerdown(down)
 canvas.onpointermove(up)
 if(first===1)canvas.onpointerdown(look)
 assert.equal(g.pointers.size,1)
 canvas.onpointermove(event(2,350,540))
 assert.notEqual(g.turnGoal,yaw)
 canvas.onlostpointercapture(look)
 assert.deepEqual(g.joy,{x:0,y:-1})
 if(first===1)canvas.onpointerup(up)
 else canvas.onpointercancel(up)
 assert.deepEqual(g.joy,{x:0,y:0})
 assert.equal(stick.style.visibility,'hidden')
 assert.equal(g.taps.length,1)
}

canvas.onpointerdown(down)
canvas.onpointermove(up)
g.scene(0,'office')
assert.equal(g.stickMode,'hidden')
assert.deepEqual(g.joy,{x:0,y:0})
canvas.onpointerup(up)
assert.equal(g.taps.length,1)
g.scene(1)
canvas.onpointerdown(down)
canvas.onpointerdown(look)
assert.equal(g.pointers.size,2)
canvas.onpointercancel(down)
canvas.onpointercancel(look)
g.scene()
g.fixed()
assert.equal(stick.style.visibility,'')
stick.onpointerdown(event(1,48,510))
assert.deepEqual(g.joy,{x:0,y:-1})
stick.onpointerup(up)
assert.deepEqual(g.joy,{x:0,y:0})
console.log('Floating and fixed sticks, tap tolerance, two-thumb look, interruption and zoom passed')
