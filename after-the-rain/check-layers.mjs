import assert from 'node:assert/strict'
import {makePlan,validPlan,peak,dominant,unsupported,turnPlan,corner,floorArea,residentialArea} from '../public/after-the-rain/architecture.js'
import {newLayer,toLayers,syncLayers,cellCode,material,glass,cutRange,floatingCells,layerCounts,floorCells,occupiedFloorArea,validLayers} from '../public/after-the-rain/layers.js'
import {blueprint,blueprints} from '../public/after-the-rain/layerModules.js'
import {drawLayers} from '../public/after-the-rain/layerGeometry.js'
import {layerPolygon} from '../public/after-the-rain/layerTransform.js'

const p={style:2,mat:2,w:18,d:12,h:8}
for(let m=0;m<4;m++)for(let g=0;g<4;g++){
 const code=cellCode(m,g)
 assert.equal(material(code),m);assert.equal(glass(code),g)
}
const classic=makePlan(p)
const plan=toLayers(classic)
assert.ok(validPlan(plan,8,false,p))
assert.equal(floorArea({...p,plan}),floorArea({...p,plan:classic}))
assert.equal(floorArea({...p,plan},true),floorArea({...p,plan:classic},true))
assert.equal(dominant(plan),p.mat)
assert.ok(!validPlan(plan,8,true,p))
assert.notEqual(plan.cells,classic.cells)
assert.equal(classic.layers,undefined)
assert.ok(!validPlan({...classic,ground:Array(36).fill(0)},8))

// Two separate bridges with open air between them. An envelope reader
// would incorrectly count eight floors instead of two in the center.
cutRange(plan,1,2,1,34)
cutRange(plan,6,4,34,1)
cutRange(plan,8,8,1,34)
assert.ok(validPlan(plan,8,false,p))
assert.deepEqual(layerCounts(plan),[12,12,36,12,12,12,36,12])
assert.deepEqual(floorCells(plan,3),floorCells(classic,3))
assert.equal(floorCells(plan,4)[2],0)
assert.equal(floorArea({...p,plan}),144*6)
assert.equal(occupiedFloorArea({...p,plan},4),72)
assert.equal(floorCells(classic,4)[2],cellCode(2,2))
assert.equal(unsupported(plan,p).size,0)
assert.deepEqual(JSON.parse(JSON.stringify(plan)),plan)

// The camera must not select an opening below a higher floor.
const terrace=toLayers(classic)
cutRange(terrace,2,4,5,35)
assert.deepEqual(corner(terrace,3,0),[5/6,1])
assert.deepEqual(corner(terrace,5,0),[1,1])

// A suspended room attached to a supported bridge higher up is valid.
const hanging=makePlan({...p,h:0})
hanging.cells[0]=[8,1,1,0]
hanging.cells[1]=[8,2,2,6]
hanging.cells[2]=[8,3,3,4]
assert.ok(validPlan(hanging,8))
const raised=toLayers(hanging)
assert.ok(validPlan(raised,8,false,p))
cutRange(raised,7,8,1)
assert.deepEqual([...unsupported(raised,p)],[2])
assert.equal(floatingCells(raised,p).size,4)
assert.ok(!validPlan(raised,8,false,p))

// No row wrap, diagonal support or false contacts after a transform.
const first=newLayer(),second=newLayer()
const two={layers:[first,second],trim:'#123456'}
const valid=()=>validPlan(syncLayers(two),2,false,p)
first.cells[5]=second.cells[5]=second.cells[6]=1
assert.ok(!valid())
second.cells[6]=0;second.cells[10]=1
assert.ok(!valid())
second.cells.fill(0);second.cells[30]=1
second.angle=180
assert.ok(valid())
second.angle=0;second.cells.fill(0);second.cells[5]=1
second.x=-3
assert.ok(!valid()) // Adjacent edges only
second.x=-2.99
assert.ok(valid())
two.ground=Array.from({length:36},(_,i)=>i%6)
two.layers[1].z=.5
two.link={target:1,level:2,style:1}
let rotated=two
for(let turn=0;turn<4;turn++)rotated=turnPlan(rotated)
assert.deepEqual(rotated,two)
rotated.link.style=0
assert.equal(two.link.style,1)
assert.ok(validPlan(two,2,false,p))
assert.ok(!validPlan({...two,link:{...two.link,level:3}},2,false,p))

// A quarter turn of a non-square parcel preserves the occupied corners
// when the parcel dimensions turn with it, including on fitted floors.
for(const shape of ['square','curve','diagonal']){
 const l={...newLayer(1),angle:31,x:2,z:-1,shape}
 l.cells[3]=l.cells[17]=l.cells[24]=0
 const turned=turnPlan(syncLayers({layers:[l],trim:'#112233'})).layers[0]
 for(let i=0;i<36;i++){
  const index=i%6*6+5-Math.floor(i/6)
  const poly=layerPolygon({w:p.d,d:p.w},turned,index)
  layerPolygon(p,l,i).forEach(([x,z],j)=>{
   const [u,v]=poly[(j+1)%4]
   assert.ok(Math.hypot(u+z,v-x)<1e-6)
  })
 }
}

// Stale projections, malformed layers, sparse arrays and out-of-range
// transforms are rejected without invoking any building meshes.
for(const layers of [null,0,{},[],Array(25).fill(newLayer(1)),Array(8),[null],['x']]){
 assert.equal(validPlan({...plan,layers},layers?.length),false)
}
for(const bad of [{slope:4},{angle:-361},{x:NaN},{z:6.01},{shape:'__proto__'},{kind:'x'},
 {cells:Array(36).fill(17)},{cells:Array(36).fill(-1)},{cells:Array(36).fill(2.5)},{cells:Array(36)},
 {cells:Array(36).fill(0)},{cells:[1]},{extra:7}]){
 const broken=structuredClone(plan)
 Object.assign(broken.layers[0],bad)
 assert.equal(validPlan(broken,8),false,JSON.stringify(bad))
}
for(const bad of [{other:[]},{cells:classic.cells},{ground:null},{ground:Array(36).fill(6)},{link:null},{link:{}}]){
 assert.equal(validPlan({...plan,...bad},8),false)
}
for(const site of [null,{}, {w:0,d:12},{w:8,d:NaN},{w:-8,d:10},{w:8,d:'10'}]){
 assert.equal(validPlan(plan,8,false,site),false)
 assert.equal(validPlan(blueprint('twist'),13,false,site),false)
}
for(const bad of [{...plan.cells[0]},[...plan.cells[0],0]]){
 assert.equal(validLayers({...plan,cells:[bad,...plan.cells.slice(1)]},8,p),false)
}

// The renderer draws four double-sided foliage planes, wider for deciduous
// trees. Check the canopy tips, not just the trunk or planter center.
for(const shape of ['square','curve','diagonal'])for(const angle of [0,31]){
 const w=8,d=10,l={...newLayer(1),shape,angle}
 const lot={w,d,roof:true,plan:syncLayers({layers:[l],trim:'#112233'})}
 let origin,count=0
 drawLayers(lot,{
  materials:[],win:[],box(){},quad(){},
  turn(x,z,a,draw){origin={x,z,a};draw()},
  tree(x,z,h,type){
   count++
   const r=h*(type?.41:.24)
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4-origin.a
    assert.ok(Math.abs(origin.x+r*Math.cos(a))<=w/2+1e-6)
    assert.ok(Math.abs(origin.z+r*Math.sin(a))<=d/2+1e-6)
   }
  }
 })
 assert.ok(count)
}
for(const key of Object.keys(blueprints)){
 for(const [w,d] of [[8,17],[18,10],[17,14]]){
  const plan=blueprint(key,{w,d})
  const parcel={w,d,plan}
  assert.ok(validPlan(plan,peak(plan),false,parcel),key)
  assert.ok(floorArea(parcel)>=residentialArea(parcel))
  if(['market','orchard'].includes(key))assert.equal(residentialArea(parcel),0)
 }
}
console.log('Layered architecture · cuts, support, rotation, area, invalid saves and all blueprints passed')
