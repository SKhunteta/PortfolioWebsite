import assert from 'node:assert/strict'
import {drawTerrain,localToWorld,worldToLocal,places,seaPath} from '../public/after-the-rain/atlasGeo.js'
import {surveyForest,inside} from '../public/after-the-rain/longwater.js'
import {portsNorth,routesNorth} from '../public/after-the-rain/northernRoutes.js'
import {ports,crossings} from '../public/after-the-rain/passage.js'
import './headless-game.mjs'
import {cityStops} from '../public/after-the-rain/quay.js'

const {height,gates,sites}=surveyForest(),all=places()
assert.equal(new Set(all.map(p=>p.id)).size,all.length)
for(const {id,x,z} of all)assert.ok(inside(x,z)&&height(x,z)>0,id)
for(const {id,x,z} of [...gates.map((p,id)=>({...p,id})).filter(p=>p.id!==1),...portsNorth]){
 assert.deepEqual(localToWorld(id,0,0),{x,z})
 const p=all.find(p=>p.town===id)
 assert.deepEqual([p.x,p.z],[x,z])
 const q=localToWorld(id,11.5,-75.25)
 assert.deepEqual(worldToLocal(id,q.x,q.z),{x:11.5,z:-75.25})
}
const basin=all.find(p=>p.town===1)
assert.deepEqual(localToWorld(0,...cityStops[1]),{x:basin.x,z:basin.z})
sites.forEach(({x,z},i)=>{
 const p=all.find(p=>p.site===i)
 assert.deepEqual([p.x,p.z],[x,z])
})
// Harbour approaches include the onshore district. All legs between
// navigational marks must stay at sea, including around the outer islands.
for(const [a,b] of [...crossings,...routesNorth.filter(r=>r.sea&&r.from<r.to).map(r=>[r.from,r.to])]){
 const path=seaPath(a,b)
 assert.ok(path.length>=4)
 assert.deepEqual(path[0],localToWorld(a,...(ports[a]?.berth||[-81,0])))
 assert.deepEqual(path.at(-1),localToWorld(b,...(ports[b]?.berth||[-81,0])))
 assert.deepEqual(seaPath(b,a),path.slice().reverse())
 for(let i=2;i<path.length-1;i++){
  const {x,z}=path[i-1],dx=path[i].x-x,dz=path[i].z-z
  for(let t=0;t<1;t+=25/Math.hypot(dx,dz))
   assert.ok(height(x+t*dx,z+t*dz)<0,a+' to '+b)
 }
}
assert.deepEqual(seaPath(0,8),[])
const p={x:107000,z:405000,name:'Low Bank'}
const f={pins:[p],projects:[{...p,x:108000},{...p,x:109000,village:{population:19}}]}
const markers=places({longwater:f}).slice(all.length)
assert.deepEqual(markers.map(p=>p.kind),['pin','project','settlement'])
assert.equal(markers.at(-1).population,19)

// The first frame can request more terrain. Once visible tiles are cached,
// an idle map must settle and reuse them on subsequent draws.
const ctx=document.createElement('canvas').getContext('2d')
for(const [x,z,scale] of [[102000,255000,.001],[97500,409500,.01],[135500,416500,2.7],[0,0,1]]){
 let more=true,frames=0
 const v={x,z,scale,w:390,h:620,project:(u,w)=>[195+(u-x)*scale,310+(w-z)*scale],redraw:()=>more=true}
 while(more&&frames++<80){more=false;drawTerrain(ctx,v)}
 assert.equal(more,false)
 drawTerrain(ctx,v)
 assert.equal(more,false)
}
console.log('Unified atlas · survey, town frames, ferry channels, settlements and terrain cache passed')
