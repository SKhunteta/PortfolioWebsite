import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {placeDock} from '../public/after-the-rain/bikes.js'

const g=await loadGame(`
 export {town,cycling,nearDock,crouched,watchAvailable,roadTrip,changing,journeyStep,action}
 export function borrow(dock){
  travelTo=5;action('fastTravel')
  state.region.bikes.docks.push(dock)
  const q=dockPose(dock,dockOffset,state.region.grid)
  walkAt(q.x,q.z);bikeActors(()=>{});action('unlockBike')
 }
`)
g.borrow(placeDock({docks:[]},5,[0,10]).dock)
assert.equal(g.cycling.town,5)
g.action('fly6')
g.action('skip')
g.journeyStep(.1)
for(let i=0;g.changing&&i<500;i++)await new Promise(resolve=>setTimeout(resolve,20))
g.journeyStep(.1)
assert.equal(g.town,6)
assert.equal(g.roadTrip,null)
assert.equal(g.cycling,false)
assert.equal(g.nearDock,null)
assert(g.watchAvailable())
g.action('crouch')
assert(g.crouched)
console.log('Port Ellis bike returned on arrival in Bellhaven, walking controls restored')
