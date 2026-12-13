import assert from 'node:assert/strict'
import {sketch,lengthOf,valid,locate,closest,coverage,curb,restored,busAt,cost,looped,stopsOf} from '../public/after-the-rain/bus.js'
import {normalizeRegion,network,carShare} from '../public/after-the-rain/region.js'
import {westFork,spanSeconds,erect,stage} from '../public/after-the-rain/works.js'
const path=sketch(0,[[-50,-51],[-25,-48],[-1,-51],[1,-23],[1,0],[46,0]])
assert.deepEqual(path,[[-50,-50],[0,-50],[0,0],[46,0]])
const route={id:0,slot:0,path,stops:[0,75,146],start:42}
assert.ok(valid(route))
assert.equal(cost(route),71)
assert.equal(closest(path,[-2,-25]).s,75)
assert.equal(locate(path,75).z,-25)
assert.equal(curb(route,75,5).x,-5.68)
const loop={...route,path:[[0,0],[51,0],[51,50],[0,50],[0,0]],stops:[0,27,111,202]}
assert.ok(valid(loop)&&looped(loop))
assert.equal(stopsOf(loop).length,3)
assert.equal(lengthOf(loop.path),202)
assert.deepEqual(restored([null,{},route,route,{...route,slot:2,path:[[1,2],[9,9]]},{...route,slot:4,stops:[0,146,146]}]),[route])
for(const id of [2,3,4,5]){
 const path=sketch(id,[[-53,-21],[-2,-22],[0,-10],[0,50],[1,57],[88,58]])
 assert.deepEqual(path,[[-53,-21],[0,-21],[0,57],[88,57]])
 assert.ok(valid({...route,id,path,stops:[0,lengthOf(path)]}))
}
assert.deepEqual(sketch(4,[[-210,57],[-90,58],[105,57]]),[[-210,57],[105,57]])
for(const line of [route,loop]){
 const dwell=new Set()
 let b
 for(let n=0;n<2000;n++){
  const q=busAt(line,line.start+n*.05)
  if(b)assert.ok(Math.hypot(b.x-q.x,b.z-q.z)<.9,'vehicle cannot jump between streets')
  if(q.stopped)dwell.add(q.stop)
  b=q
 }
 assert.equal(dwell.size,stopsOf(line).length)
}
const city={transit:0};normalizeRegion(city)
const share=()=>carShare(city,network(city.region),5,[])
const was=share()
city.region.lines=[route]
assert.ok(share()<was)
assert.equal(coverage([route,route]),coverage([route]))
const load=JSON.parse(JSON.stringify(city));normalizeRegion(load);assert.deepEqual(load,city)
const parts=new Proxy({},{get:(_,k)=>k})
for(const t of [0,10,24,spanSeconds,55]){
 const seen=new Set()
 westFork(parts,(name,...p)=>{assert.ok(p.every(Number.isFinite));seen.add(name)},t,'train',t,false)
 assert.equal(seen.has('train'),t>=spanSeconds)
 assert.equal(seen.has('crane'),t<spanSeconds*.96)
}
const mesh={p:0,n:5},buffer=new Float32Array(100)
for(let i=0;i<5;i++)buffer[i*20+1]=5-i
stage(mesh,buffer.buffer,0,0,16,16)
erect(parts,mesh,()=>{},.5,0);assert.equal(mesh.count,2)
erect(parts,mesh,()=>{},1,0);assert.equal(mesh.count,5)
console.log('Bus sketches, loops, dwell times, coverage, save migration, rail works and floor staging passed')
