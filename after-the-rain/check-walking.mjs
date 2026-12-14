import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const game=await loadGame(`
 export {action,walkPace,walkSpeed,adapt,autoBudget}
 export function distance(input,stick={x:0,y:0},obstacles=[],bike=false){
  pos.set(0,1.67,0);velocity.set(0,0,0);yaw=turnGoal=0
  keys=input;joy=stick;walls=obstacles;cycling=bike
  camera(.32)
  return hypot(pos.x,pos.z)
 }
 export function trail(){
  roadTrip={river:true,walk:true,auto:false}
  action('walkPace')
  return roadTrip.auto
 }
`)
const {distance,action,walkPace,walkSpeed}=game
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' should equal '+b)
const forward={KeyW:true}
const normal=distance(forward)
assert.equal(walkPace(),'Pace 1×')
close(walkSpeed({}),1.84)
close(distance({...forward,ShiftLeft:true}),normal*4)
action('walkPace')
close(distance(forward),normal*2)
close(distance({...forward,ShiftRight:true}),normal*4)
close(distance(forward),normal*2)
action('walkPace')
close(distance({ArrowUp:true,ArrowRight:true}),normal*4)
close(distance({},{x:0,y:-1}),normal*4)
close(distance({},{x:0,y:-.5}),normal*2)
close(distance(forward,undefined,[],true),normal*5.4/1.84)
close(walkSpeed({},1.9),7.6)
assert.equal(storage.get('atr.walkPace'),'4')
// A single 320 ms frame would otherwise jump over this thin wall.
const stopped=distance(forward,undefined,[[0,-1,4,.02]])
assert.ok(stopped>0&&stopped<.75)
action('walkPace')
close(distance(forward),normal)
assert.equal(game.trail(),false)
assert.equal(walkPace(),'Pace 2×')
console.log('Walking speeds, Shift, touch, cycling, walls and independent auto-walk passed')

// Sustained slow frames must reduce quality. Hidden tabs are not performance samples.
const budget=game.autoBudget
document.hidden=true
for(let n=1;n<=6;n++)game.adapt(n*320,.32,true)
assert.equal(game.autoBudget,budget)
document.hidden=false
for(let n=7;n<=12;n++)game.adapt(n*320,.32,true)
assert.ok(game.autoBudget<budget)
console.log('Automatic resolution responds to sustained slow frames')
