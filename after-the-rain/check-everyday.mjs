import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {busAt,retimeBus} from '../public/after-the-rain/bus.js'
import {busLife} from '../public/after-the-rain/busLife.js'
import {eveningGlow,together} from '../public/after-the-rain/everyday.js'
import {lobbyNotes} from '../public/after-the-rain/lobby.js'
import {venueActors} from '../public/after-the-rain/venue.js'
import {sidewalkBeat} from '../public/after-the-rain/streetlife.js'

const g=await loadGame(`
 export {actors,venueRooms}
 export function visit(){
  enterFlat({p:state.lots[0],index:0,level:1,side:0,bay:3})
  action('flatLobby')
  const room=viewing.room
  room.step(pos,50,-50)
  moveActors(0)
  const result=[room.enclosed,room.notes.length,world.length,moving.length,pos.x,pos.z]
  action('toFlat')
  result.push(viewing.bay,viewing.level)
  leaveFlat()
  return result
 }
`)
const a=g.actors,parts=[]
const push=(mesh,...position)=>{
 assert(mesh?.n&&position.every(Number.isFinite))
 parts.push([mesh,...position])
}
const has=mesh=>parts.some(([m])=>m===mesh)
const cafe=g.venueRooms.find(v=>v.cafe)
function reader(day,minute,occupied=[]){
 parts.length=0
 venueActors(cafe,minute,day,2,{...cafe.room,y:1.4},a,push,false,false,occupied)
 return parts.find(([mesh])=>mesh===a.everyday.glasses)
}
const friday=reader(1,510)
assert(friday)
assert.deepEqual(reader(4,510),friday)
assert(!reader(2,510)&&!reader(3,510)&&!reader(4,660)&&!reader(4,510,[3]))

const line={id:0,slot:0,path:[[0,-30],[0,30]],stops:[0,60],start:0}
const lap=2*(4.2+60/7),clock=lap*2+2.76
assert(!busAt(line,2).stopped&&!busAt(line,lap+2).stopped)
const bus=busAt(line,clock)
assert(bus.stopped&&Math.abs(bus.runner-2.76)<1e-6)
assert(!busAt(line,clock+1).stopped)
assert.equal(bus.period,Math.round(lap+1))
retimeBus(line,clock,true)
assert(Math.abs(busAt(line,clock,5,true).runner-bus.runner)<1e-7)
for(const onboard of [false,true]){
 for(const [i,strokes] of a.busLife.traces.entries()){
  parts.length=0
  busLife(a,push,bus,onboard,0,i*14+6.2,.86,850)
  assert(has(a.busLife.mist)&&strokes.every(s=>has(s.mesh)))
  assert.equal(has(a.busLife.child),onboard)
  assert.equal(has(strokes.at(-1).arm),onboard)
  assert(a.everyday.wave.some(has))
 }
}
parts.length=0
busLife(a,push,{...bus,runner:null},false,0,2,0,860)
assert.equal(parts.length,0)
busLife(a,push,{...bus,runner:1},false,0,2,.86,120)
assert(!has(a.busLife.mist)&&has(a.people[8].body))

const glow=eveningGlow(1070,2)
assert.equal(glow,1)
assert(!eveningGlow(1070,0)&&!eveningGlow(600,2))
function pair(t,rain){
 parts.length=0
 const beat=sidewalkBeat(28,t)
 assert(together(a,push,28,beat,rain,true,-60,.04,1,Math.PI,t*6,glow))
}
pair(0,true)
assert(has(a.everyday.canopy)&&!a.people.some(p=>has(p.umbrella)))
let t=0
while(Math.abs(sidewalkBeat(28,t).elapsed-.7)>.03&&t<30)t+=.05
pair(t,false)
const companion=()=>parts.find(([m])=>m===a.people[8].body)[4]
assert.equal(companion(),Math.PI)
pair(t+2,false)
assert(Math.sin(companion())<-.999)
assert(has(a.everyday.camera[8])&&!has(a.everyday.canopy))
assert.deepEqual(lobbyNotes(0,0,0).slice(1),lobbyNotes(0,0,2).slice(0,2))
assert.deepEqual(g.visit(),[true,3,1,0,2.27,-1.37,3,1])
console.log('Café seats, lobby visits, shared rain cover, sunsets, bus drawings, courtesy stops and waves passed')
