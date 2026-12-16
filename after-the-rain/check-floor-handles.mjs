import assert from 'node:assert/strict'
import {screenAxes,transformFloor} from '../public/after-the-rain/floorHandles.js'
import {layerFrame,layerArea,layerPolygon} from '../public/after-the-rain/layerTransform.js'
import {newLayer,syncLayers,validLayers,floatingCells,turnLayers} from '../public/after-the-rain/layers.js'
import {makePlan,validPlan} from '../public/after-the-rain/architecture.js'
import {loadGame} from './headless-game.mjs'

const lot={w:17,d:14,style:1,h:2,mat:1}
const plain=newLayer(3)
for(const direction of [-1,1]){
 const axes=screenAxes((x,y,z)=>[600+15*z*direction,310-y-x*10*direction],2,4,2)
 const l=structuredClone(plain)
 transformFloor(l,plain,'move',30,50,axes,lot)
 assert.equal(l.x,-direction*5)
 assert.equal(l.z,direction*2)
 transformFloor(l,plain,'move',9000,7000,axes,lot)
 assert.ok(Math.abs(l.x)<=lot.w*.35+1e-8&&Math.abs(l.z)<=lot.d*.35+1e-8)
}
const layer=structuredClone(plain)
transformFloor(layer,plain,'turn',38,0,null,lot)
assert.equal(layer.angle,19)
const start={...layer}
const area=layerArea(lot,layer)
transformFloor(layer,start,'size',-40,0,null,lot)
assert.equal(layer.size,.8)
assert.ok(Math.abs(layerArea(lot,layer)-area*.64)<1e-6)
transformFloor(layer,start,'size',-500,0,null,lot)
assert.equal(layer.size,.5)
const plan=syncLayers({...makePlan(lot),layers:[plain,layer]})
assert.ok(validPlan(plan,2,false,lot))
assert.equal(turnLayers(plan).layers[1].size,.5)
for(const size of [-2,null,.49,1.01,'1',NaN]){
 const broken=structuredClone(plan)
 broken.layers[1].size=size
 assert.ok(!validLayers(broken,2,lot))
}
for(const angle of [0,19,180,257]){
 const moved={...layer,angle,x:4,z:-4},frame=layerFrame(lot,moved)
 for(let i=0;i<36;i++)for(const [x,z] of layerPolygon(lot,moved,i,frame))
  assert.ok(Math.abs(x)<=lot.w/2&&Math.abs(z)<=lot.d/2)
}
// A smaller upper corner no longer overlaps the same bay one level below.
const corner=newLayer()
corner.cells[0]=1
assert.equal(floatingCells({layers:[corner,{...corner,size:.5}]},lot).size,1)
const g=await loadGame('export {state,validCity,parseCity}')
Object.assign(g.state.lots[2],lot,{plan})
assert.ok(g.validCity(g.state))
const copy=g.parseCity(JSON.stringify(g.state))
assert.equal(copy.lots[2].plan.layers[1].size,.5)
transformFloor(layer,start,'size',85,0,null,lot)
assert.ok(!('size' in layer))
console.log('Floor handles respect camera direction, lot boundaries, support, area, rotation and city reload')
