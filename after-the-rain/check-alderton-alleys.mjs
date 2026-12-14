import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {cityLimits,publicPiers} from '../public/after-the-rain/quay.js'
import {walkGrid} from '../public/after-the-rain/residentPaths.js'

const game=await loadGame(`
 export {blocked,pos,walkAt,planFor,state,walls}
 export function visit(id){town=id;build()}
 export function forward(x,z,a,touch=false){
  walkAt(x,z,a)
  keys=touch?{}:{KeyW:true,ShiftLeft:true}
  joy={x:0,y:touch?-1:0}
  for(let i=0;i<20;i++)camera(.2)
  keys={};joy={x:0,y:0}
  return [pos.x,pos.z]
 }
 export function fromAbove(x,z){
  mode=2;aim.set(x,2,z);camera(.1);setMode(0)
  t+=1.3;camera(.1)
  return [pos.x,pos.z]
 }
`)
const {blocked,forward,fromAbove,visit}=game
const {west,north,east,south}=cityLimits
function clear(x,z,u,v){
 const n=Math.ceil(Math.hypot(u-x,v-z)*5)
 for(let i=0;i<=n;i++){
  const a=x+(u-x)*i/n,b=z+(v-z)*i/n
  assert.ok(!blocked(a,b),'Blocked alley at '+a+', '+b)
 }
}
// Cross all three former boundaries using the real camera and input paths.
assert.ok(forward(-36,-94,0)[1]< -120)
assert.ok(forward(159,25,Math.PI/2,true)[0]>165)
assert.ok(forward(-36,44,Math.PI)[1]>70)
assert.ok(forward(164,12,Math.PI/2)[0]<172,'Walked through an Eastbank tower')
for(const [x,z] of [[-36,-260],[290,25],[119,150]]){
 assert.deepEqual(fromAbove(x,z),[x,z])
}
const [l,t,r,b]=game.planFor(0).bounds
assert.ok(l<west&&t<north&&r>east&&b>south)
for(const [x,z] of [[-36,north-1],[east+1,25],[119,south+1],[west-1,-200],[-90,0],[5.6,64]])assert.ok(blocked(x,z))
for(const z of publicPiers){
 clear(-62,z,-100,z)
 assert.ok(blocked(-101,z)&&blocked(-85,z+4.1))
}
const grid=walkGrid(blocked,[],game.walls)
for(const [x,z] of [[290,-272],[290,157],[-36,157]]){
 const route=grid.route({x:-36,z:-25},{x,z})
 assert.deepEqual([route.at(-1).x,route.at(-1).z],[x,z])
 for(let i=1;i<route.length;i++)clear(route[i-1].x,route[i-1].z,route[i].x,route[i].z)
}
// Revisit after a region change and rebuild with maximum-width frontages.
visit(2)
for(const p of game.state.lots)p.w=18
visit(0)
visit(0)
for(const z of [-75,-25,25])clear(-60,z,161,z)
clear(-36,-272,-36,157)
for(let z=-144;z>=-272;z-=32)clear(-60,z,292,z)
for(let z=-79;z<=155;z+=26)clear(162,z,292,z)
for(const z of [60,92.5,125.5,157])clear(6.5,z,161,z)
for(const [x,z] of [[-47,-128],[180,-92],[39,76]])assert.ok(blocked(x,z))
console.log('Alderton alleys, tower walls, piers, map, aerial descent and district rebuilds passed')
