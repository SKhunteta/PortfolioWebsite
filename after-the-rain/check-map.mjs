import assert from 'node:assert/strict'
import {districtPlan} from '../public/after-the-rain/cartography.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {cityStops} from '../public/after-the-rain/quay.js'
import {roadsFor} from '../public/after-the-rain/bus.js'
import {ports} from '../public/after-the-rain/passage.js'
import {preset} from '../public/after-the-rain/plots.js'
import * as river from '../public/after-the-rain/millRiver.js'

const region=newRegion()
const state={region,street:5,jobs:[],lots:[{style:1,w:15,d:12,set:1}]}
const city=[{x:19,z:-15,angle:-Math.PI/2,name:'Alder & Ash'}]
function load(id){
 const i=id===-1?4:id
 const snapshot=structuredClone(state)
 const plan=districtPlan(id,state,city,{id,life:region.life[i],rail:region.rail[i],stage:0,estates:region.estates[i],project:0,minute:1067,day:0})
 assert.deepEqual(state,snapshot,'Map preview changed the city')
 return plan
}
const contains=(f,x,z)=>Math.abs(f.x-x)<=f.w/2+.001&&Math.abs(f.z-z)<=f.d/2+.001
const at=(p,kind,x,z)=>p.faces.some(f=>f.kind===kind&&contains(f,x,z))
const mark=(p,name)=>p.marks.find(m=>m.name===name)
for(const id of [0,2,3,4,5,6,7]){
 const p=load(id)
 const [l,t,r,b]=p.bounds
 for(const {name,x,z} of p.marks)assert.ok(x>=l&&x<=r&&z>=t&&z<=b,name+' outside map')
 if(ports[id]){
  const [x,z]=ports[id].berth
  assert.ok(at(p,'water',x,z))
  assert.ok(at(p,'deck',x+1,z)||at(p,'ground',x+1,z),'Missing ferry deck '+id)
 }
 if(id>=6)assert.equal(mark(p,'Cedar walk').x,126)
 if(id>1&&id<6)assert.equal(mark(p,'East road').x,151)
 if(id<6)for(const [x,z,u,v] of roadsFor(id)){
  assert.ok(u<=r&&v<=b&&x>=l&&z>=t)
  for(let j=0;j<=20;j++)assert.ok(at(p,'street',x+(u-x)*j/20,z+(v-z)*j/20),'Bus route off street in '+id)
 }
 if(id===4){
  assert.ok(at(p,'water',-154,0)&&at(p,'water',40.5,0))
  assert.ok(at(p,'street',-154,-21)&&at(p,'street',-154,57))
  assert.deepEqual(mark(p,'Red Bridge'),{name:'Red Bridge',x:40.5,z:12})
 }
 if(id===5)assert.deepEqual(mark(p,'Port Ellis Regional'),{name:'Port Ellis Regional',x:-36,z:-125})
 if(id===3||id===4)assert.ok(p.faces.some(f=>f.kind==='relief'&&f.y>30))
 if(id>=6)assert.ok(mark(p,id===6?'Cannery Light':'Spruce Point Light'))
}
const quay=load(0)
for(const [x,z] of cityStops)assert.ok(at(quay,'building',x,z))
assert.equal(quay.parcels[0].x,17.5) // 19 − 8.5 street line + 1 m setback + half the 12 m depth
assert.equal(quay.parcels[0].w,12)
assert.equal(quay.parcels[0].d,15)
state.street=7
assert.ok(!at(quay,'street',6,20)&&at(load(0),'street',6,20))
const initial=load(2)
region.estates[2]=2
region.rail[2]=true
region.plots[2].push({...preset(7),x:83,z:-42,r:1,customName:"Alder Cottage"})
const developed=load(2)
assert.ok(mark(initial,'Coach stop')&&mark(developed,'Alder Flats station'))
assert.ok(developed.houses.length>initial.houses.length)
assert.equal(mark(developed,'Alder Cottage').x,83)
assert.equal(developed.parcels[0].w,13)
assert.equal(developed.parcels[0].d,11)
assert.deepEqual(developed,load(2))
region.industry.yard=region.industry.plant=true
assert.ok(mark(load(4),'Stillwater Hydro')&&mark(load(6),'Bellhaven Shipyard'))
const route=load(-1)
assert.ok(route.faces.some(f=>f.pts&&f.pts.some(([,z])=>river.onBridge(z-12))&&f.color==='#17485e'))
assert.deepEqual(river.frame(0,river.track(0),0),cityStops[0])
assert.deepEqual(river.frame(4,river.track(river.length),river.length),[-11,12])
console.log('Map geometry, streets, ferries, landmarks, district updates and Mill River passed')
