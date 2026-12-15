import assert from 'node:assert/strict'
import {station,range,solid,shift,tapes,reel} from '../public/after-the-rain/listening.js'
import {region,surveyForest,checkSite} from '../public/after-the-rain/longwater.js'
import {restore,trackWeather,daily} from '../public/after-the-rain/rainLife.js'
import {schedule,jobs,repairKit,drawRepairs} from '../public/after-the-rain/repairs.js'
import {loadGame} from './headless-game.mjs'

assert.equal(region(station.x,station.z),1)
assert.equal(surveyForest().sites.length,8)
assert.match(checkSite({projects:[]},station,0),/protection/)
assert.equal(range(station),0)
assert.ok(solid(station.x,station.z-4)&&!solid(station.x,station.z+3))
assert.deepEqual([420,600,750,1100,1300].map(shift),['arrival','work','lunch','departure','night'])
assert.equal(new Set(tapes.map(t=>t.id)).size,3)
for(const tape of tapes){
 const data=reel(tape,8000)
 assert.equal(data.length,72000)
 assert.ok(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.25))
 for(const [start,length] of tape.pulses)for(const cycle of [0,3,6]){
  const i=(cycle+start)*8000
  assert.ok(data.subarray(i,i+length*8000).some(x=>x>.09))
 }
}
const s={weather:0,seconds:0,sound:{view:0}}
restore(s)
const route=()=>schedule(s,0,5,0)
assert.deepEqual(route(),[])
s.weather=3;daily(s)
s.sound.view=1;s.weather=2;trackWeather(s)
assert.deepEqual(route(),[])
s.sound.view=0;s.weather=3;trackWeather(s)
s.weather=0;trackWeather(s)
assert.equal(route()[0].time,0)
s.seconds=12;restore(s)
assert.equal(route()[0].time,12)
s.seconds=52;assert.equal(route()[0].kind,'drain')
s.seconds=110;assert.deepEqual(route(),[])
s.rainLife.repairAt=190;restore(s);assert.deepEqual(route(),[])
s.weather=3;daily(s);s.weather=1;daily(s)
assert.equal(route().length,3)
const kit=repairKit({box(){},end:()=>({})})
for(const job of [...jobs(0,5),jobs(4,5)[2]]){
 for(const time of [-1,0,2,6,12,20,26,29,30]){
  const parts=[]
  drawRepairs([{...job,time}],job,kit,(part,...pose)=>{
   assert.ok(part&&pose.every(Number.isFinite));parts.push(part)
  })
  assert.equal(parts.includes(kit.body),time>1.4&&time<28.6)
  if(job.kind==='drain')assert.equal(parts.includes(kit.leaves),time<22)
  if(job.kind==='crack')assert.equal(parts.includes(kit.fracture),time<21)
 }
}

const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const game=await loadGame(`
 export function checkVisit(d){
  town=d;mode=0;build()
  const before=JSON.stringify([state.weather,state.minute,state.speed,state.cash,state.rainLife])
  const visits=repairJobs(d,streetWidth).map((j,i)=>{
   action('repairs')
   action('repair-'+i)
   t+=12;moveActors(.05)
   const seen=moving.some(([m])=>m===actors.repairs.body)
   const dist=hypot(j.x-pos.x,j.z-pos.z)
   t+=19;moveActors(.05)
   return {seen,dist,expired:!repairPreview}
  })
  return {visits,same:before===JSON.stringify([state.weather,state.minute,state.speed,state.cash,state.rainLife])}
 }
`)
for(const d of [0,2,3,4,5,6,7]){
 const {visits,same}=game.checkVisit(d)
 assert.ok(same)
 for(const v of visits)assert.ok(v.seen&&v.dist<3&&v.expired,JSON.stringify({d,v}))
}
console.log('Listening station, archive signals, storm lifecycle and 21 repair visits passed')
