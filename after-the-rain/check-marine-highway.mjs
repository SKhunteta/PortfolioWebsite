import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {shipKit,shipBounds,shipPlaces,shipFloor,shipCovered,shipActors,drawShip} from '../public/after-the-rain/marineHighway.js'

// Use the actual ship components and production character kits. The renderer
// expects an uploaded mesh and a finite world transform for every actor.
const game=await loadGame('export {actors,box,pole,ball,sign,table,flat,tri,quad,facade,end,wood}')
game.actors.longwaterShip??=shipKit(game)
const walls=[]
drawShip({...game,block:(...b)=>walls.push(b)})
const clear=(x,z)=>!shipBounds(x,z)&&!walls.some(([u,v,a,b])=>Math.abs(x-u)<a+.24&&Math.abs(z-v)<b+.24)
const q=[[0,-23]],seen=new Set(['0,-23'])
for(const [x,z] of q)for(const [dx,dz] of [[.25,0],[0,.25],[-.25,0],[0,-.25]]){
 const a=x+dx,b=z+dz,key=a+','+b
 if(seen.has(key)||!clear(a,b))continue
 // No path off the raised deck over a guard rail or through a stair side.
 assert.ok(Math.abs(shipFloor(a,b)-shipFloor(x,z))<.12)
 seen.add(key)
 q.push([a,b])
 assert.ok(q.length<24000,'Unbounded deck')
}
for(const [name,[x,z,heading]] of Object.entries(shipPlaces)){
 const snap=n=>Math.round(n*4)/4
 assert.ok(clear(x,z)&&seen.has(snap(x)+','+snap(z))&&Number.isFinite(heading),name)
}
assert.ok(shipCovered(0,-8)&&!shipCovered(0,-23))
assert.ok(!clear(0,-26)&&!clear(0,45)&&!clear(8,24)&&!clear(9,0))
assert.equal(shipFloor(0,31),-2.8)

const {actors}=game,meshes=new Set()
function push(m,x,y,z,a=0){
 assert.ok(m?.n>0&&Number.isFinite(x+y+z+a))
 meshes.add(m)
}
// Cover a dive, breach, wakes, passing islets and a full passenger circuit.
for(let frame=0;frame<2300;frame++)shipActors({actors,t:frame/24,pos:{x:0,z:0},push})
for(const m of [actors.pip,actors.residents.dogs[0].body,actors.cars[6],actors.seated,
 ...actors.longwaterShip.hills,actors.watch.dive[20],actors.watch.breach[20]])assert.ok(meshes.has(m))
console.log('Marine Highway · all six stops reachable on foot, two deck levels, passengers and scenery passed')
