import assert from 'node:assert/strict'
import {N,makePlan,validPlan,turnPlan,peak,floorArea,unsupported,corner,sculpt} from '../public/after-the-rain/architecture.js'
import {capacity} from '../public/after-the-rain/housing.js'
import {preset,priceOf,restore,units} from '../public/after-the-rain/plots.js'
import {apartment} from '../public/after-the-rain/apartment.js'

const original={...preset(1),h:8,w:18,d:18}
const p={...original,plan:makePlan(original)}
assert.ok(validPlan(p.plan,8))
assert.equal(priceOf(p),priceOf(original))
for(const id of [0,4])assert.equal(capacity(p,id),capacity(original,id))
assert.equal(p.plan.cells.length,N*N)
const {cells}=p.plan
cells.forEach((c,i)=>{if(i%N!==0&&i%N!==N-1)cells[i]=[0,0,0,0]})
for(let i=13;i<=16;i++)cells[i]=[8,3,3,6]
assert.equal(peak(p.plan),8)
assert.equal(unsupported(p.plan).size,0)
assert.equal(floorArea(p),9*(12*8+4*2))
assert.ok(priceOf(p)<priceOf(original))
assert.ok(units(p)<units(original))
assert.equal(capacity(p,0),Math.round(9*(12*7+4*2)/56))
assert.deepEqual(restore(JSON.parse(JSON.stringify([p]))),[p])
assert.deepEqual(restore([original]),[original])
assert.ok(!validPlan(p.plan,7))
for(const malformed of [null,{}, {...p.plan,trim:'0x309013'}, {...p.plan,cells:cells.slice(1)},
 ...[[25,1,1,0],[4,4,0,0],[4,1,1,4],[3,1,1,-1],[2,0,.5,0]].map(c=>({...p.plan,cells:[c,...cells.slice(1)]}))]){
 assert.ok(!validPlan(malformed,8))
 assert.deepEqual(restore([{...p,plan:malformed}]),[])
}
let rotated=p.plan
for(let i=0;i<4;i++){
 rotated=turnPlan(rotated)
 assert.equal(unsupported(rotated).size,0)
}
assert.deepEqual(rotated,p.plan)
const detached=structuredClone(p.plan)
detached.cells[12]=detached.cells[17]=[6,1,1,0]
assert.deepEqual([...unsupported(detached)],[13,14,15,16])
assert.ok(!validPlan(detached,8))
// No accidental contact between the right edge of one row and left of the next.
const edge=makePlan({...original,h:0})
edge.cells[5]=[8,0,0,0];edge.cells[6]=[7,0,0,3]
assert.deepEqual([...unsupported(edge)],[6])
const stepped=makePlan({...original,h:2})
stepped.cells[0]=[7,1,2,0]
assert.deepEqual(corner(stepped,7,0),[1/N,1/N])
for(const side of [0,1,2,3]){
 const room=apartment({...original,plan:stepped,h:7},null,7,side)
 assert.ok([room.x,room.z,room.y].every(Number.isFinite))
}
// Actual surface coverage of the two towers. Count wall area once, excluding
// glazing and trim. Only the upper two floors share walls along the bridge.
let area=0,turn=0
const check=(...args)=>assert.ok(args.every(Number.isFinite))
sculpt(p,{turn:k=>turn=k,tree:check,box:check,flat:check,materials:[1,2,3,4],win:[5,6],
 wall(...args){check(...args);if(args[6]===0&&args[7])area+=args[3]*args[4]}
})
assert.equal(turn,0)
assert.ok(Math.abs(area-(6*28+2*34)*3*3.18)<1e-6)
console.log('Custom architecture · costs, homes, blueprints, raised wings, views and exposed walls passed')
