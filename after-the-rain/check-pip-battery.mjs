import assert from 'node:assert/strict'
import {charge,level,restore} from '../public/after-the-rain/pipBattery.js'

const unit=(id,flying=true,year=2042)=>({profile:{id,flying,year},x:1,y:.075,z:0,loc:{x:1,z:0}})
const a=unit(4100000000),b=unit(17,false),c=unit(18,false,2024)
const s={seconds:200,day:0}
restore(s)
assert.deepEqual(s.pipBatteries,[])
const initial=level(s,a.profile)
assert(initial>0&&initial<=1)
const ctx={s,t:1,d:0,stations:[{x:4,z:0,label:'Quay',height:.85}]}
s.pipBatteries=[a,b,c].map(u=>[u.profile.id,.2,200])
s.pipBatteries.push(null,{},[15,2,50],[16,NaN,10],[19,.4,300])
restore(s)
assert.equal(s.pipBatteries.length,3)
assert.equal(charge(ctx,a).label,'Heading to Quay')
assert.equal(charge(ctx,b),null,'one Pip per socket')
s.seconds+=1
ctx.t+=.1
charge(ctx,a)
assert(level(s,a.profile)<.2,'no charging at a distance')
a.loc.x=4
s.seconds+=1
const intent=charge(ctx,a)
assert.equal(intent.label,'Charging at Quay')
assert.equal(intent.height,.85)
assert(level(s,a.profile)>.2)
const q=level(s,a.profile)
s.minute=1220
ctx.t+=.22
charge(ctx,a)
assert.equal(level(s,a.profile),q,'clock preview')
const copy=JSON.parse(JSON.stringify(s))
restore(copy)
assert.equal(level(copy,a.profile),q)
for(let i=0;i<28;i++){ctx.t++;s.seconds++;charge(ctx,a)}
assert(level(s,a.profile)>=.93)
assert.equal(charge(ctx,a),null)
assert.equal(charge(ctx,b).label,'Heading to Quay')
ctx.blocked=()=>true
assert.equal(charge(ctx,b),null)
b.inside=true
assert.equal(charge(ctx,b).label,'Charging indoors')
s.seconds+=540
assert.equal(level(s,b.profile),1)
assert.equal(level(s,c.profile),1,'offscreen sockets')
ctx.stations=[]
s.pipBatteries=[a,b,c].map(u=>[u.profile.id,.8,s.seconds])
restore(s)
s.seconds+=10
b.inside=false
for(const u of [a,b,c])charge(ctx,u)
assert(level(s,a.profile)<level(s,b.profile),'flight')
assert(level(s,c.profile)<level(s,b.profile),'age')
s.pipBatteries=[[17,.05,s.seconds]]
restore(s)
assert.equal(charge(ctx,b).label,'Resting on reserve')
for(let i=0;i<40;i++){ctx.t++;s.seconds++;charge(ctx,b)}
assert(level(s,b.profile)>.24)
assert.equal(charge(ctx,b),null)
for(let i=1;i<=1000;i++){s.seconds++;charge(ctx,unit(i))}
assert(s.pipBatteries.length<=320)
console.log('Pip power · shared sockets, travel, reserve, clock, age, storage and legacy saves passed')
