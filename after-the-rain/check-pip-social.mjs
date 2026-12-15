import assert from 'node:assert/strict'
import {restore,socialize,friends} from '../public/after-the-rain/pipSocial.js'

const s={day:0},calls=[]
function pip(id,x,name,flying=true){
 return {p:{id},x,y:0,z:0,loc:{x,z:0},profile:{id,name,k:flying?1:2,flying,personality:{sociability:1}}}
}
const a=pip(1,0,'Jet'),b=pip(4000000200,1.5,'Juno')
const ctx={s,d:3,t:0,units:[a,b],pos:{x:0,z:0},tone:hz=>calls.push(hz)}
const at=t=>socialize({...ctx,t})
restore(s)
assert.deepEqual(friends(s,1),[])
const hello=at(0)
assert.equal(hello.get(1).label,'Greeting Juno')
assert.equal(hello.get(b.p.id).lookX,0)
assert.deepEqual(friends(s,1),[])
at(.5)
assert.equal(calls.length,2)
assert.equal(friends(s,1)[0].name,'Juno')
assert.equal(friends(s,b.p.id)[0].name,'Jet')
const spin=at(2)
assert.match(spin.get(1).label,/Circling/)
assert.ok(Math.abs(spin.get(1).z)>.2)
assert.equal(spin.get(1).z,-spin.get(b.p.id).z)
for(let i=3;i<=6;i++)at(i)
assert.equal(at(7).size,0)
for(let i=8;i<=16;i++)at(i)
assert.equal(friends(s,1)[0].count,1) // Same civic day
const next=JSON.parse(JSON.stringify(s))
restore(next)
next.day++
ctx.s=next
ctx.units.reverse()
at(20)
at(21)
assert.equal(friends(next,b.p.id)[0].count,2)
assert.equal(friends(s,1)[0].count,1)
next.pipNames={1:'Nettle'}
assert.equal(friends(next,b.p.id)[0].name,'Nettle')
a.charging=true
assert.equal(at(22).size,0)
a.charging=false
ctx.blocked=()=>true
assert.equal(at(30).size,0)
ctx.blocked=()=>false
a.inside=true
assert.equal(at(31).size,0)
a.inside=false
b.profile.flying=false
at(32)
at(33)
assert.match(at(34).get(1).label,/Keeping pace/)
ctx.units=[a]
assert.equal(at(35).size,0)
ctx.units=[a,b]
b.x=b.loc.x=10
assert.equal(at(40).size,0)
next.pipFriends.unshift(null,{},...next.pipFriends,{...next.pipFriends[0],b:0},{...next.pipFriends[0],b:2,day:55})
restore(next)
assert.equal(next.pipFriends.length,1)
next.pipFriends=Array.from({length:400},(_,i)=>({...next.pipFriends[0],b:i+2,a:1}))
restore(next)
assert.equal(next.pipFriends.length,192)
console.log('Pip meetings, return greetings, charging priority, friendships and save bounds passed')
