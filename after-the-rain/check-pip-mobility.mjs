import assert from 'node:assert/strict'
import {motion,trainCompanions} from '../public/after-the-rain/pipMobility.js'

const ctx={s:{community:{towns:[{access:0}]}},d:0,t:1,dt:.2,blocked:()=>false}
const unit=flying=>({x:0,z:0,a:0,y:.075,profile:{id:+flying,flying},loc:{x:0,z:0,y:flying?1.46:.081}})
const wheel=unit(false),fly=unit(true)
const aim={x:1,z:0,kind:'follow'}
const travel=(u,env={},goal=aim)=>motion({...ctx,...env},u,goal)
const rolling=travel(wheel),air=travel(fly)
assert.ok(air.y>1.3&&Math.abs(rolling.y-.081)<.001)
assert.ok(travel(wheel,{snow:true}).speed<rolling.speed)
assert.equal(travel(fly,{snow:true}).speed,air.speed)
assert.ok(travel(fly,{wind:.85}).y<travel(fly,{wet:.7}).y)
assert.ok(travel(fly,{wet:.7}).y<air.y)
assert.ok(travel({...fly,inside:true},{wind:1}).y<air.y)
assert.deepEqual(travel({...wheel,inside:true},{snow:true}),rolling)
assert.ok(travel(wheel,{floor:()=>-.44}).y<-.35)
assert.equal(travel(fly,{wind:.8,targets:[{x:2,z:1,kind:'shelter'}]},{...aim,kind:'wait'}).x,2)
assert.match(travel({...wheel,steps:true}).note,/steps/)
ctx.s.community.towns[0].access=8
assert.match(travel({...wheel,steps:true}).note,/step-free/)
assert.equal(travel({...fly,steps:true}).x,aim.x)
// An outstretched low bench blocks wheels. Low flight can clear it, but
// neither model should clip through a glass wall in a single long step.
const obstacle={blocked:x=>x>.22&&x<.62,clearance:(x,z,y)=>x>.22&&x<.62&&y<.82}
assert.ok(travel(wheel,obstacle).x<.22)
assert.equal(travel(fly,obstacle).x,1)
assert.ok(travel(fly,{...obstacle,clearance:obstacle.blocked}).x<.22)
const actors={fleet:{friends:['wheel',null,null,'flying']},seated:'seat'}
for(const regional of [false,true]){
 const pieces=[]
 trainCompanions(actors,(...q)=>pieces.push(q),1,54,22,Math.PI/2,regional)
 const [seat,w,f]=pieces
 assert.deepEqual(pieces.map(a=>a[0]),['seat','wheel','flying'])
 assert.ok(w[2]<seat[2]&&seat[2]<f[2])
 assert.ok(pieces.every(a=>a.slice(1).every(Number.isFinite)&&Math.abs(a[3]-22)<1.4))
}
console.log('Pip terrain, visibility, weather, access and cabin seating passed')
