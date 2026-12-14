import assert from 'node:assert/strict'
import {action,kit,draw,observations,panel,watchClock,watchFocus} from '../public/after-the-rain/encounters.js'
import {tideOffset} from '../public/after-the-rain/tides.js'

let n=0
const pieces=kit({
 tri(...args){for(const point of args.slice(0,3))assert.ok(point.every(Number.isFinite))},
 box(){},end(...args){assert.equal(args.at(-1),false);return ++n}
})
const s={day:3,minute:580,weather:0},snapshot=JSON.stringify(s)
let pos,calls=0
const api={t:307.5,walkAt(x,z){pos={x,y:1.66,z}},note(){}}
function show(d,age,excursion){
 const shown=[]
 draw({s,d,t:api.t+age,pos,models:pieces,excursion,jayCall:()=>calls++,push(...args){
  assert.ok(args.every(Number.isFinite))
  shown.push(args)
 }})
 return shown
}
for(const [d,key,age,phase] of [[0,'seals',8,'alarm'],[3,'jay',4,'scatter'],[6,'eagle',6,'catch']]){
 assert.match(panel(s,d,x=>x),new RegExp('nature-encounters-'+key))
 action(s,d,key,api)
 assert.equal(observations(s,d,pos,api.t+age)[0].phase,phase)
 assert.ok(watchFocus(s,d,pos,api.t+age))
 assert.equal(observations(s,d,{x:0,z:0},api.t+age).length,0)
 assert.equal(observations(s,d,pos,api.t).length,0)
 for(let i=0;i<60;i++)show(d,i*.5)
 if(d===0){
  assert.equal(watchClock(s,api.t+57),0)
  const seal=frame=>frame.filter(([o])=>o===pieces.seal)
  for(const excursion of [null,{kind:'orca',start:api.t}]){
   const calm=seal(show(d,3,excursion)),alarm=show(d,9.41,excursion)
   assert.equal(calm.length,3)
   assert.equal(seal(alarm).length,3)
   assert.ok(seal(alarm).every(([,x,y],i)=>y-calm[i][2]>.6))
   assert.ok(!alarm.some(([o])=>o===pieces.fin))
   assert.ok(show(d,11.8,excursion).some(([o])=>o===pieces.fin))
  }
  const y=show(d,3)[0][2]-tideOffset(s,0)
  s.minute=0
  assert.equal(show(d,3)[0][2],y+tideOffset(s,0))
  s.minute=580
 }
 if(d===3){
  assert.equal(calls,2)
  assert.equal(show(d,1).length,5)
  assert.equal(show(d,6).length,2)
  assert.equal(show(d,16).length,5)
 }
 if(d===6){
  assert.ok(show(d,5.42).some(([o])=>o===pieces.fish))
  assert.ok(show(d,7).some(([o])=>o===pieces.fish))
 }
}
assert.equal(JSON.stringify(s),snapshot)
console.log('Orca signals, shore and boat tides, jay calls, eagle pursuit and field observations passed')
