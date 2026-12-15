import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {places,localToWorld} from '../public/after-the-rain/atlasGeo.js'
import {aerialAngles,closestTown,transitionScale,wheelFactor} from '../public/after-the-rain/atlasZoom.js'

const all=places()
const towns=all.filter(p=>p.kind==='town')
assert.equal(towns.length,11)
for(const p of towns)assert.equal(closestTown(all,p.x,p.z),p.town)
for(const p of all.filter(p=>p.kind==='site'))assert.equal(closestTown(all,p.x,p.z),null)
assert.equal(closestTown(all,2,3),null)
assert.equal(transitionScale(844,390),844*.785/220)
assert.equal(transitionScale(400,1200),1200*.428/220)
assert.equal(aerialAngles(.5,1.09,220).tilt,Math.PI/2)
assert.equal(aerialAngles(.5,1.09,220).azimuth,0)
assert.equal(aerialAngles(.5,1.09,110).tilt,1.09)
assert.equal(wheelFactor({deltaMode:1,deltaY:10},500),wheelFactor({deltaMode:0,deltaY:160},500))

// Intercept only the modal. Exercise gesture, travel, scene and walk code.
const g=await loadGame(`
 let opened=null
 openAtlas=p=>{opened=p}
 export {opened,zoomCity,atlasCamera,atlasWalk,state,mode,aim,pos,town,blocked}
 export function advance(){t+=1.4;camera(.2)}
 export function book(active){ride=active}
`)
const saved=[g.state.cash,g.state.day,g.state.minute]
const start=localToWorld(0,g.pos.x,g.pos.z)
g.book(true)
g.zoomCity(6)
assert.equal(g.mode,0)
g.book(false)
g.zoomCity(1.5)
assert.equal(g.mode,2)
g.zoomCity(4)
assert.equal(g.opened.x,start.x)
assert.equal(g.opened.z,start.z)
assert.ok(g.opened.scale<transitionScale(innerHeight,innerWidth))
assert.equal(g.opened.fromCamera,true)
for(const p of towns){
 g.atlasCamera(p.town,p.x,p.z)
 assert.equal(g.mode,2)
 assert.equal(g.town,p.town>=8?5:p.town===1?0:p.town)
 assert.equal(g.state.north.at,p.town>=8?p.town:5)
 assert.deepEqual(localToWorld(p.town,g.aim.x,g.aim.z),{x:p.x,z:p.z})
 g.zoomCity(1.1)
 assert.equal(g.opened.x,p.x)
 assert.equal(g.opened.z,p.z)
 g.zoomCity(.04)
 g.advance()
 assert.equal(g.mode,0)
 assert.ok(Number.isFinite(g.pos.x+g.pos.z))
}
for(const p of towns){
 // Travel to a specific address, then use the municipal entrance.
 g.atlasWalk(p.town,p.x+12,p.z+4)
 g.advance()
 assert.equal(g.mode,0)
 assert.equal(g.blocked(g.pos.x,g.pos.z),false,p.name)
 g.atlasWalk(p.town,p.x,p.z)
 assert.equal(g.mode,0)
}
assert.deepEqual([g.state.cash,g.state.day,g.state.minute],saved)
// Pinch in from a panned position and return out at the very same focus.
const point=localToWorld(0,-6.38,-74)
g.atlasCamera(0,point.x,point.z)
g.zoomCity(.8)
g.zoomCity(1.5)
assert.equal(g.opened.x,point.x)
assert.equal(g.opened.z,point.z)
g.zoomCity(.8,innerWidth*.7,innerHeight*.5)
assert.ok(g.aim.x>-6.38)
console.log('Atlas camera, north-up handoff, field boundaries and all 11 destinations passed')
