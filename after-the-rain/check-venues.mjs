import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {venueHours,conversation,venueActors,venueMusic} from '../public/after-the-rain/venue.js'
import {venueType,point} from '../public/after-the-rain/workplaces.js'
import {bookRoom,inBookRoom} from '../public/after-the-rain/bookshop.js'
import {preset} from '../public/after-the-rain/plots.js'
import {pullPose} from '../public/after-the-rain/hoodMotion.js'
import {walkBody} from '../public/after-the-rain/streetlife.js'
import {steps} from '../public/after-the-rain/workerScene.js'

const game=await loadGame(`
 stick.firstChild={style:{}}
 export {actors,venueRooms,blocked,state,indoorProgress,coords,office}
 export function visit(d){town=d;build()}
 export function flatVisit(minute){
  state.minute=minute
  enterFlat({p:state.lots[0],index:0,level:1,side:0,bay:3})
  moveActors(0)
  const p=viewing.resident,m=p&&(actors.regulars[p.role]||actors.people[p.model])
  const atHome=!!m&&moving.some(([mesh])=>mesh===m.smock)
  const hood=m&&moving.some(([mesh,,y])=>mesh===(m.keep?m.up:m.down)&&y>=viewing.room.y-.03)
  leaveFlat()
  return {atHome,hood,hoodie:!!m?.up}
 }
`)
const {actors:a}=game
const hoodies=a.people.concat(a.regulars).filter(m=>m.up)
const keep=hoodies.filter(m=>m.keep).length
assert(keep>0&&keep<hoodies.length/3)
// The free hand reaches the rim before the hood starts moving, then
// releases it behind the head. Both halves of the arm stay connected.
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const poses=Array.from({length:37},(_,i)=>pullPose(i))
assert.deepEqual(poses[0].hand,poses.at(-1).hand)
assert(poses[11].hand[1]>1.55&&poses[11].hand[2]>0&&poses[24].hand[2]<0)
for(const [i,{shoulder,hand,elbow,fold}] of poses.entries()){
 for(const joint of [shoulder,hand])assert(Math.abs(distance(joint,elbow)-.29)<1e-6)
 if(i>0){
  assert(distance(hand,poses[i-1].hand)<.19)
  assert(fold>=poses[i-1].fold)
 }
 if(i<=11)assert.equal(fold,0)
 if(i>=24)assert.equal(fold,1)
}
const draw=(p,progress,near=true)=>{
 const parts=[]
 walkBody(p,near,m=>parts.push(m),0,0,0,0,progress)
 return parts
}
for(const p of hoodies){
 if(p.keep){
  for(const f of [0,.5,1])assert.deepEqual(draw(p,f),[p.body,p.up])
 }else{
  assert.deepEqual(draw(p,0),[p.body,p.sleeve,p.up])
  assert.deepEqual(draw(p,1),[p.body,p.sleeve,p.down])
  assert.deepEqual(draw(p,1,false),[p.farInside])
  assert.deepEqual(draw(p,0,false),[p.farBody])
 }
}
assert.deepEqual([59,60,959,960,1050,1380].map(m=>venueHours(true,m)),[1,0,0,1,2,1])
assert.deepEqual([479,480,750,1130,1320].map(m=>venueHours(false,m)),[0,2,2,1,0])
const unit={...preset(8),shop:6}
assert.equal(venueType(unit,2),'bar')
assert.equal(venueType({...unit,vacancy:2},2),undefined)
for(const [k,kind] of [[0,'cafe'],[5,'bar'],[6,undefined],[28,'bar'],[35,'bar']]){
 const tenant={k,name:'Test'}
 assert.equal(venueType({...unit,tenants:[tenant]},2),kind)
 assert.equal(venueType({...unit,tenants:[{...tenant,opening:1}]},2),undefined)
}
const bar=game.venueRooms.find(v=>v.id===11),cafe=game.venueRooms.find(v=>v.id===0)
assert(bar.bar&&!cafe.bar)
const desk=game.state.lots.findIndex(game.office)
assert(desk>=0)
function doorway(room){
 for(const [depth,expected] of [[-.2,0],[.69,.5],[1.6,1]]){
  const {x,z}=point(room,0,room.d/2-depth/room.sz)
  assert(Math.abs(game.indoorProgress(x,z,1)-expected)<1e-6)
 }
}
for(const r of [bookRoom(game.state.lots[desk],game.coords[desk]),bar.room,cafe.room])doorway(r)
const sample=(v,minute,time)=>{
 const items=[],eye={...point(v.room,0,v.room.d/2+3),y:1.67}
 venueActors(v,minute,0,time,eye,a,(...args)=>items.push(args),false)
 for(const [mesh,...position] of items)assert(mesh?.n&&position.every(Number.isFinite))
 return items
}
assert.equal(sample(bar,500,0).length,0)
assert.equal(sample(cafe,1350,0).length,0)
let smoke=0,quiet=0,lips=0,toast=0
const travel=new Set(),enter=new Set(),leave=new Set()
for(let i=0;i<240;i++){
 const t=i/4,items=sample(bar,1110,t)
 const cig=items.find(([m])=>m===a.work.smoke)
 if(cig){
  smoke++
  assert(!inBookRoom(bar.room,{x:cig[1],z:cig[3]}))
 }else quiet++
 if(items.some(([m])=>m===a.drinks[1][steps]))lips++
 const left=conversation(t,42,-1,true),right=conversation(t,42,1,true)
 if(left.lift<0){assert.equal(left.lift,right.lift);toast++}
 assert(conversation(t,42,1,false).lift>=0)
 const walker=items.find(([m])=>a.people.some(p=>p.body===m))
 if(walker){
  const [mesh,x,,z]=walker,p=a.people.find(p=>p.body===mesh)
  const inside=inBookRoom(bar.room,{x,z})
  assert(!game.blocked(x,z),[x,z].join(", "))
  const progress=game.indoorProgress(x,z,1)
  assert.equal(progress>0,inside)
  const pose=p.pull[Math.round(progress*(p.pull.length-1))]
  const expected=pose?.fabric||(progress>=.5?p.down:p.up)
  assert(items.some(([m,X,,Z])=>m===expected&&X===x&&Z===z))
  if(pose){
   assert(items.some(([m])=>m===pose.arm)&&items.some(([m])=>m===p.hand))
   assert(!items.some(([m])=>m===p.sleeve))
   if(pose.fabric)(Math.cos(walker[4]-bar.room.angle)<0?enter:leave).add(pose.fabric)
  }
  travel.add(inside)
 }
 const coffee=sample(cafe,570,t)
 assert(coffee.some(([m])=>a.drinks[0].includes(m)))
 assert(!coffee.some(([m])=>a.drinks[1].includes(m)||m===a.work.smoke))
}
assert(smoke&&smoke<quiet&&lips&&toast&&travel.size===2)
assert(enter.size>=2&&leave.size>=2)
const guests=(v,m)=>sample(v,m,1).filter(([mesh])=>a.drinks.flat().includes(mesh)).length
assert(guests(bar,1110)>guests(bar,975))
assert(guests(cafe,510)>guests(cafe,930))

// Listen at a doorway, down the street and behind the building.
const music=(v,z,minute,closed=false)=>{
 const notes=[]
 for(let j=0;j<96;j++)venueMusic([v],minute,j*.4875,{...point(v.room,0,z),y:1.5},0,()=>closed,[110,165,220,330],
  (...note)=>notes.push(note))
 return notes
}
const door=bar.room.d/2
const loudest=notes=>Math.max(...notes.map(n=>n[1]))
assert(loudest(music(bar,0,1100))>loudest(music(bar,door+1,1100)))
assert(loudest(music(bar,door+1,1100))>loudest(music(bar,door+7,1100)))
assert(music(cafe,0,630).length<music(bar,0,1100).length)
for(const z of [door+14,-door-1])assert.equal(music(bar,z,1100).length,0)
assert.equal(music(bar,0,700).length+music(bar,0,1100,true).length,0)
const evening=game.flatVisit(1280)
assert(evening.atHome&&(!evening.hoodie||evening.hood))
assert(!game.flatVisit(810).atHome)

// The smallest regional venue and all four orientations admit the player.
for(const r of [0,1,2,3]){
 const lot={...unit,w:7,d:8,r,x:100,z:-66,cover:true}
 game.state.region.plots[2]=[lot]
 game.visit(2)
 const room=bookRoom(lot)
 assert.deepEqual(game.venueRooms[0].room,room)
 doorway(room)
 for(let u=.6;u<room.d/2+2;u+=.1){
  const {x,z}=point(room,0,u)
  assert(!game.blocked(x,z),[x,z].join(", "))
 }
 assert(sample(game.venueRooms[0],1110,2).length)
}
console.log('Venue hours, tenants, doorway hood animations, homes, drinks, conversations, outdoor smoke, music and rotated doors passed')
