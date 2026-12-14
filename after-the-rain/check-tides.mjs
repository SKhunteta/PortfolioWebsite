import assert from 'node:assert/strict'
import {kit,draw,shoreline,shoreFloor,tideOffset,walk,observations,panel,action} from '../public/after-the-rain/tides.js'
import {ports} from '../public/after-the-rain/passage.js'

const low={day:0,minute:14*60},high={day:0,minute:20*60}
const mesh=()=>({}),models=kit({tri(){},quad(){},box(){},end:mesh})
const actors={people:Array.from({length:33},()=>({body:mesh(),leg:mesh()}))}
assert.equal(shoreline(low,4),undefined)
assert.equal(tideOffset(low,4),0)
assert.equal(shoreFloor(low,7,-63,0),undefined)
for(const d of [0,5,6,7]){
 for(let day=0;day<60;day++){
  const table=panel({day,minute:0},d,()=>''),times=Array.from(table.matchAll(/(\d\d):(\d\d) (low|high)/g))
  assert.deepEqual(times.map(m=>m[3]),['low','high','low','high'])
  const heights=times.map(([,hh,mm])=>tideOffset({day,minute:60*hh+Number(mm)},d))
  assert.ok(heights[0]>heights[2]&&heights[1]>heights[3])
  assert.ok(Math.abs(tideOffset({day,minute:1440},d)-tideOffset({day:day+1,minute:0},d))<1e-12)
 }
 assert.ok(tideOffset(low,d)<tideOffset({...low,day:7},d))
 const {x,z,width}=shoreline(low,d),origin=x+width
 assert.ok(width>13&&shoreline(high,d).width<5)
 let approach
 action(low,d,'visit',{walkAt:(x,z)=>{approach={x,z}}})
 assert.deepEqual(approach,{x:origin+2,z})
 for(let u=0;u<=width;u+=.1)assert.ok(shoreFloor(low,d,origin-u,z)>ports[d].water+tideOffset(low,d))
 assert.equal(shoreFloor(low,d,x-.1,z),undefined)
 const pos={x:x+.8,z:z+8}
 assert.equal(shoreFloor(high,d,pos.x,pos.z),undefined)
 walk({s:high,d,pos,mode:0})
 assert.ok(shoreFloor(high,d,pos.x,pos.z)>ports[d].water+tideOffset(high,d))
 for(const s of [low,high]){
  const meshes=new Set()
  draw({s,d,pos,t:2.17,actors,models,push:(m,...p)=>{assert.ok(m);assert.ok(p.every(Number.isFinite));meshes.add(m)}})
  for(const m of ['eagle','crow','seal','child','bucket'])assert.equal(meshes.has(models[m]),s===low)
  assert.ok(meshes.has(models.float)&&meshes.has(models.slat))
  assert.equal(observations(s,d,pos)[0].phase,s===low?'pools':'water')
 }
}
console.log('Four shores, 60-day tide tables, water and walking boundaries, safe retreat, animals and gathering parties passed.')
