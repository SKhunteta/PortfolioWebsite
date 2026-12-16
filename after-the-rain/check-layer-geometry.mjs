import assert from 'node:assert/strict'
import {Ray,Vector3} from '../public/after-the-rain/three.js'
import {newLayer,syncLayers} from '../public/after-the-rain/layers.js'
import {layerFrame,layerPolygon,layerArea,layerBay,pointInLayer,shapes} from '../public/after-the-rain/layerTransform.js'
import {drawLayers} from '../public/after-the-rain/layerGeometry.js'
import {blueprint} from '../public/after-the-rain/layerModules.js'
import {apartmentBays,envelope,pickFacade,residentialLevels} from '../public/after-the-rain/apartmentEntry.js'
import {apartment} from '../public/after-the-rain/apartment.js'
import {unitNumber} from '../public/after-the-rain/home.js'
import {capacity} from '../public/after-the-rain/housing.js'

const site={id:0,x:19,z:-15,angle:-Math.PI/2}
const plot={style:3,w:17,d:14,bays:6,set:1}
const build=(...layers)=>({...plot,h:layers.length,plan:syncLayers({layers,trim:'#ffeebb',ground:Array(36).fill(1)})})
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' vs '+y)
const render=p=>{
 const faces=[]
 drawLayers(p,{quad:(...args)=>faces.push(args),materials:[11,12,13,0],win:[7,8]})
 return faces
}

const round={...newLayer(1),shape:'curve'}
const chamfer={...round,shape:'diagonal'}
near(layerArea(plot,newLayer(16)),plot.w*plot.d)
assert.ok(layerArea(plot,round)<layerArea(plot,chamfer))
assert.ok(layerArea(plot,chamfer)<plot.w*plot.d)
assert.equal(pointInLayer(round,plot,8.2,6.8),false)
assert.equal(pointInLayer(round,plot,0,0),true)
near(layerBay(plot,round,32,0).a,-layerBay(plot,round,33,0).a)
for(const shape in shapes)for(const angle of [0,12,30,45,90,115,-78,281])for(const x of [0,3,-6]){
 const l={...newLayer(1),angle,x,z:-2,shape,slope:3}
 l.cells=l.cells.map((_,i)=>i%3&&i%5?1+i%16:0)
 const p=build(l),f=layerFrame(p,l)
 assert.ok(f.scale>0&&f.scale<=1)
 let area=0
 for(let i=0;i<36;i++){
  const poly=layerPolygon(p,l,i,f)
  if(!l.cells[i]){assert.deepEqual(poly,[]);continue}
  if(i%6&&l.cells[i-1])assert.deepEqual(poly[0],layerPolygon(p,l,i-1,f)[1])
  poly.forEach(([x,z],j)=>{
   const [u,v]=poly[(j+1)%4]
   area+=(x*v-z*u)/2
  })
  const center=k=>poly.reduce((sum,q)=>sum+q[k]/4,0)
  assert.ok(pointInLayer(l,p,center(0),center(1)))
 }
 near(layerArea(p,l),area)
 for(const face of render(p))for(const [x,y,z] of face.slice(0,4)){
  assert.ok(Math.abs(x)<=plot.w/2+1e-7&&Math.abs(z)<=plot.d/2+1e-7&&Number.isFinite(y))
 }
}

// Rotated narrow roof corners may be too small for a bench or solar tile.
for(const shape in shapes)for(const roofUse of [1,2,3,4])for(const x of [0,6]){
 const l={...newLayer(2),angle:37,x,z:-x,shape}
 const p={...build(l),roof:true,roofUse,w:8,d:10}
 let boxes=0,kitOrigin
 drawLayers(p,{
  quad(){},materials:[11,12,13,0],win:[7,8],tree(){},
  turn(x,z,a,draw){
   this
   kitOrigin=[x,z,a]
   draw()
  },
  box(x,y,z,w,h,d){
   boxes++
   assert.ok(w>0&&h>0&&d>0)
   const [cx,cz,a]=kitOrigin
   for(const u of [x-w/2,x+w/2])for(const v of [z-d/2,z+d/2]){
    assert.ok(Math.abs(cx+u*Math.cos(a)+v*Math.sin(a))<=p.w/2+1e-6)
    assert.ok(Math.abs(cz+v*Math.cos(a)-u*Math.sin(a))<=p.d/2+1e-6)
   }
  }
 })
 if(!x)assert.ok(boxes>0)
}

// No slab through the cut. No side walls or duplicate floors inside a solid.
const closed=newLayer(2),ring=newLayer(3)
for(const k of [14,15,20,21])ring.cells[k]=0
assert.equal(pointInLayer(ring,plot,0,0),false)
const flat=face=>face.slice(1,4).every(q=>q[1]===face[0][1])
assert.equal(render(build(closed,closed)).filter(flat).length,72)
const pierced=render(build(ring,ring))
assert.equal(pierced.filter(flat).length,64)
assert.equal(pierced.filter(q=>q[5]===2).length,64)
const slope={...closed,slope:3}
const highest=faces=>Math.max(...faces.flatMap(q=>q.slice(0,4).map(pt=>pt[1])))
near(highest(render(build(slope))),4.2+3.18+3)
near(highest(render(build(slope,closed))),4.2+2*3.18)

// Trace against the renderer's actual triangles in the town's rotated frame.
for(const shape in shapes){
 const l={...newLayer(16),angle:30,shape,x:2,z:-1,slope:2}
 const p=build(l),{x,z,a}=envelope(p,site,0),data=[]
 const world=([u,y,v])=>[x+u*Math.cos(a)+v*Math.sin(a),y,z+v*Math.cos(a)-u*Math.sin(a),0,0]
 for(const [A,B,C,D,,m=0,t=0] of render(p)){
  for(const [i,j,k] of [[A,B,C],[C,D,A]])data.push(...world(i),...world(j),...world(k),255,255,255,m,t)
 }
 const scene=[{p:0,n:data.length/20,cx:x,cy:5.8,cz:z,rad:30,site:0}]
 const mem=new Float32Array(data).buffer
 for(let side=0;side<4;side++){
  const bays=apartmentBays(p,site,1,side)
  assert.equal(bays.length,6)
  for(const [bay,unit] of bays.entries()){
   const room=apartment(p,site,1,side,0,unit)
   const [fx,fz]=room.world(0,room.Z)
   const [px,,pz]=world([unit.pane.x,0,unit.pane.z])
   near(fx,px);near(fz,pz);near(room.a,a+unit.pane.a)
   const dx=Math.sin(room.a),dz=Math.cos(room.a)
   const ray=new Ray(new Vector3(fx+dx,5.8,fz+dz),new Vector3(-dx,0,-dz))
   assert.deepEqual(pickFacade(ray,scene,mem,[7,8],[],[p],[site]),{index:0,p,level:1,side,bay})
  }
 }
}

const plan=blueprint('village')
const village={...plot,h:plan.layers.length,plan}
assert.deepEqual(residentialLevels(village),[1,3,5,7,9])
for(const floor of residentialLevels(village))for(let side=0;side<4;side++){
 const bays=apartmentBays(village,site,floor,side)
 assert.equal(bays.length,2) // the shared walk between cottages is never a home
 for(const i of bays.keys())assert.ok(unitNumber(village,site,0,floor,side,i)<capacity(village,0))
}
const mixed=build(closed,...['deck','greenhouse','shops','bridge','canopy'].map(kind=>({...closed,kind})),closed)
mixed.plan.ground.fill(2,0,6)
mixed.offices=1
assert.deepEqual(residentialLevels(mixed),[7])
for(let i=1;i<7;i++)assert.deepEqual(apartmentBays(mixed,site,i,0),[])
console.log('Fitted floor meshes, open courts, sloped roofs, curved windows and residential levels passed')
