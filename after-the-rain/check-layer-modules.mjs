import assert from 'node:assert/strict'
import {blueprint,blueprints,blueprintNotes,kinds} from '../public/after-the-rain/layerModules.js'
import {modulePlots} from '../public/after-the-rain/modulePlots.js'
import {drawLayers} from '../public/after-the-rain/layerGeometry.js'
import {layerKinds,newLayer,syncLayers} from '../public/after-the-rain/layers.js'
import {validPlan,turnPlan} from '../public/after-the-rain/architecture.js'

assert.deepEqual(Object.keys(kinds),layerKinds)
assert.deepEqual(Object.keys(blueprints),Object.keys(blueprintNotes))
assert.throws(()=>blueprint('__proto__'),RangeError)

// Track local frames the same way the facade renderer does. Verify that
// rotations, projection onto narrow parcels and cutouts work together.
function checkMeshes(p){
 let origin=[0,0],a=0,count=0
 const palette=new Set()
 const point=(x,z)=>[origin[0]+x*Math.cos(a)+z*Math.sin(a),origin[1]+z*Math.cos(a)-x*Math.sin(a)]
 function vertex([x,h,z]){
  const [u,v]=point(x,z)
  assert.ok(Number.isFinite(h)&&h>=4.19)
  assert.ok(Math.abs(u)<=p.w/2+.001&&Math.abs(v)<=p.d/2+.001,
   'outside '+p.w+' x '+p.d+' site at '+u+', '+v+' in '+p.plan.layers[0].kind)
  count++
 }
 const kit={
  wood:1,win:[2,3],materials:[4,5,6,7],
  turn(x,z,angle,draw){
   const before=origin,old=a
   origin=point(x,z);a+=angle;draw()
   origin=before;a=old
  },
  tree(x,z,h,t,y){vertex([x,y,z]);assert.ok(h>0&&t>=0&&t<3)},
  quad(...args){args.slice(0,4).forEach(vertex);palette.add(args[4])},
  tri(...args){args.slice(0,3).forEach(vertex)},
  box(x,y,z,w,h,d,color){
   palette.add(color)
   assert.ok(w>0&&d>0&&h>0)
   for(const sign of [-1,1])for(const end of [-1,1])vertex([x+sign*w/2,y-h/2,z+end*d/2])
  },
  wall(x,y,z,w,h){
   assert.ok(w>0&&h>0)
   for(const sign of [-1,1])vertex([x+sign*w/2,y-h/2,z])
  }
 }
 drawLayers(p,kit)
 assert.ok(count>0)
 assert.deepEqual(origin,[0,0]);assert.equal(a,0)
 return [...palette]
}
for(const key of Object.keys(blueprints)){
 const original=blueprint(key),clone=JSON.parse(JSON.stringify(original))
 for(const [w,d] of [[8,10],[18,10],[8,17],[17,14]]){
  const p={w,d,plan:original}
  for(let j=0;j<4;j++){
   assert.ok(validPlan(p.plan,p.plan.layers.length,false,p),key)
   checkMeshes(p)
   p.plan=turnPlan(p.plan)
  }
  assert.deepEqual(p.plan,clone)
 }
 assert.deepEqual(blueprint(key),clone)
 assert.notEqual(blueprint(key).layers[0].cells,original.layers[0].cells)
}
const village=blueprint('village')
assert.equal(village.layers.filter(l=>l.kind==='cottages').length,5)
assert.equal(village.layers.filter(l=>l.kind==='cottages').flatMap(modulePlots).filter(b=>b.nz>1).length,10)
assert.equal(blueprint('gardens').layers.filter(l=>l.kind==='bridge').length,3)
assert.equal(blueprint('market').layers[0].kind,'canopy')

// A crooked cut, a dotted pattern, a single small corner module and a
// full floor must keep identical occupied bays when decomposed into runs.
for(const kind of layerKinds.slice(1)){
 const palettes=[1,5,9,13].map(code=>{
  const plan=syncLayers({ground:Array(36).fill(0),layers:[{...newLayer(code),kind}],trim:'#597f7f'})
  return JSON.stringify(checkMeshes({w:14,d:14,plan}))
 })
 assert.equal(new Set(palettes).size,4,kind+' finishes should all look different')
 for(const mask of [i=>i%3||i<3,i=>(i+Math.floor(i/6))%2,i=>i===35,()=>true]){
  const l={...newLayer(1),kind,slope:3}
  l.cells=l.cells.map((_,i)=>mask(i)?i%16+1:0)
  const covered=Array(36).fill(0)
  for(const {u,v,nx,nz} of modulePlots(l)){
   for(let x=u;x<u+nx;x++)for(let z=v;z<v+nz;z++)covered[z*6+x]++
  }
  assert.deepEqual(covered,l.cells.map(c=>+!!c))
  for(const angle of [0,45,90,225]){
   const plan=syncLayers({ground:Array(36).fill(0),layers:[{...l,angle,x:6,z:6}],trim:'#597f7f'})
   checkMeshes({w:8,d:10,plan})
  }
 }
}
console.log('Modular architecture · presets, transforms, cutouts and parcel bounds passed')
