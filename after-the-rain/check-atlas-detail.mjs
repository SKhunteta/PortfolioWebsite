import assert from 'node:assert/strict'
import './headless-game.mjs'
import {drawDetail,drawDetailLabels} from '../public/after-the-rain/atlasDetail.js'
import {places,localToWorld} from '../public/after-the-rain/atlasGeo.js'
import {districtPlan} from '../public/after-the-rain/cartography.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {preset} from '../public/after-the-rain/plots.js'
import {charter} from '../public/after-the-rain/atlasSettlementModel.js'

const r=newRegion(),coords=[{x:19,z:-15,angle:-Math.PI/2,name:'Alder & Ash'}]
const village=charter({name:'Fir Bay',use:4,x:115000,z:300000},0,{market:true,school:true})
const s={region:r,street:5,jobs:[],lots:[{...preset(0),customName:'Cliffside Café'}],longwater:{projects:[village]}}
r.plots[2].push({...preset(7),x:83,z:-42,r:1,customName:'Alder Cottage'})
r.grid[2]=[[130,-21,130,57,'road']]
r.coast[0]=6
const list=places(s),g=document.createElement('canvas').getContext('2d')
const cache=new Map(),before=structuredClone(s)
let plans=0
function planFor(id){
 plans++
 return districtPlan(id,s,coords,{id,life:r.life[id],rail:r.rail[id],stage:0,estates:r.estates[id],project:0,minute:1067,day:0})
}
function draw(pt,scale=1.6){
 const v={x:pt.x,z:pt.z,w:1024,h:620,scale,coords,planFor,detailCache:cache,
  project:(x,z)=>[(x-pt.x)*scale+512,(z-pt.z)*scale+310]}
 const hits=drawDetail(g,v,s,list)
 const markers=[]
 drawDetailLabels(g,v,hits,markers)
 for(const m of markers)assert.ok(hits.includes(m.place))
 for(const p of hits)assert.ok(Number.isFinite(p.x+p.z)&&p.name)
 assert.ok(cache.size<=3)
 return {hits,markers}
}
const origin=localToWorld(0,0,0)
assert.equal(draw(origin,.003).hits.length,0)
assert.equal(plans,0,'National view should never generate local scenes')
const {markers,hits}=draw(origin)
assert.equal(hits.find(p=>p.lot===0).name,'Cliffside Café')
assert.ok(markers.some(m=>m.place.name==='Alderton Quay'))
assert.ok(hits.some(p=>p.name==='North Basin'))
draw(origin,2)
assert.equal(plans,1,'Repaint should reuse the local raster')
for(const [id,name] of [[2,'Alder Cottage'],[3,'Foxglove Creamery'],[4,'Red Bridge'],[5,'Port Ellis Regional'],
 [6,'Cannery Light'],[7,'Spruce Point Light'],[8,'Mercy Harbor Regional'],[9,'Black Bear Regional'],[10,'Widow’s Inlet Airfield']]){
 const found=draw(localToWorld(id,0,0)).hits
 assert.ok(found.some(p=>p.name===name&&p.town===id),name)
 if(id===2)assert.deepEqual(found.find(p=>p.lot===0).x,localToWorld(2,83,-42).x)
 if(id>=8)assert.ok(found.some(p=>p.name==='Marine Highway landing'))
}
const road=draw({x:origin.x+266,z:origin.z+1328}).hits
assert.ok(road.some(p=>p.coast===0&&p.name==='Office tower'))
const local=draw(village).hits
for(const name of ['School','General store'])assert.ok(local.some(p=>p.name===name))
assert.deepEqual(s,before,'Viewing another district should not modify the simulation')
console.log('Atlas detail verified across the Sound, coast, northern ports and custom settlements')
