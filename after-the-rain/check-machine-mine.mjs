import assert from 'node:assert/strict'
import {rooms,canStand,roomAt,restore} from '../public/after-the-rain/machineMine.js'

assert.deepEqual(restore({x:99,z:-10,read:['shaft','shaft','bogus'],visited:null,angle:'a'}),{x:0,z:3.9,angle:0,read:['shaft'],visited:['shaft']})
assert.deepEqual(restore(null),restore())
assert(!canStand(-14,-28)) // reservoir
assert(!canStand(0,-43)) // sender
assert(!canStand(14,-47)) // door
assert(!canStand(NaN,0))
assert(!canStand(4.6,1))
assert(!canStand(2,-6))
assert(canStand(0,-6))
assert.equal(rooms.length,8)
for(const r of rooms){
 assert.equal(roomAt(r.x,r.z+3.85),r)
 assert(canStand(r.x,r.z+3.85))
}
const start=restore()
const queue=[[start.x,4]], seen=new Set(['0,4'])
for(const [x,z] of queue){
 for(const [a,b] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]]){
  const key=a+','+b
  if(seen.has(key)||!canStand(a,b))continue
  seen.add(key)
  queue.push([a,b])
 }
}
// Every room must be reachable on foot, including the path around the lake.
for(const r of rooms)assert(seen.has(r.x+','+(r.z+4)),r.id+' is isolated')
for(const [x,z] of queue)assert.equal(restore({x,z}).z,z)
console.log('Mine survey passed · 8 rooms and '+seen.size+' reachable positions')
