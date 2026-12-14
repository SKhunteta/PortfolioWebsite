import assert from 'node:assert/strict'
import {parkingRow,groundTree} from '../public/after-the-rain/grounds.js'
import {lotFrame} from '../public/after-the-rain/plots.js'

function render(count,snow){
 const flats=[],boxes=[],trees=[],beds=[]
 const kit={snow,flat:(...p)=>flats.push(p),box:(...p)=>boxes.push(p),
  tree:(...p)=>trees.push(p),tri:(a,b,c)=>beds.push(a,b,c)}
 parkingRow(count,kit)
 for(let i=0;i<count;i++)groundTree(6,i,6.85,8,i%3,kit)
 return {flats,boxes,trees,beds}
}

for(const snow of [false,true]){
 const full=render(6,snow)
 for(let n=0;n<=6;n++){
  const {flats,boxes,trees,beds}=render(n,snow)
  const stripes=flats.filter(f=>f[3]<.1)
  const stops=boxes.filter(b=>b[3]<2)
  assert.equal(stripes.length,7)
  assert.equal(stops.length,6)
  assert.equal(trees.length,n)
  assert.deepEqual(trees,full.trees.slice(0,n))
  for(const [i,[x]] of stops.entries())
   assert.ok(Math.abs(x-(stripes[i][0]+stripes[i+1][0])/2)<1e-6)
  if(!n)continue
  const [x,,z,w,d]=flats.find(f=>f[3]>16&&f[4]>1)
  const back=stripes[0][2]-stripes[0][4]/2
  assert.equal(new Set(trees.map(t=>t[0])).size,n)
  for(const [u,v,,,height] of trees){
   assert.ok(height<.1)
   assert.ok(Math.abs(u-x)<w/2&&Math.abs(v-z)<d/2)
  }
  // A common transform is used for town previews and finished lots.
  for(const [width,depth] of [[18,17],[5,5],[32,5],[5,32],[32,32]]){
   const frame=lotFrame({style:6,w:width,d:depth})
   for(const [u,,v] of beds){
    assert.ok(Math.abs(u-x)<=w/2&&Math.abs(v-z)<=d/2)
    assert.ok(Math.abs(u*frame.scaleX)<width/2)
    assert.ok(v*frame.scaleZ > -depth/2&&v*frame.scaleZ<back*frame.scaleZ)
   }
  }
 }
}
console.log('Parking bays, aligned wheel stops and ground-level planting strips passed')
