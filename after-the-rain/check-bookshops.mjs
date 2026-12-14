import assert from 'node:assert/strict'
import {bookRoom,bookWalls,bookseller,inBookRoom,bookFixtures,bookshopActors,browse,shopRoutes,spruce} from '../public/after-the-rain/bookshop.js'

// Sweep the design sliders, including the narrowest aisles and shallowest rear wall.
for(let w=11;w<=20;w++)for(let d=10;d<=18;d++){
 const walls=bookFixtures(w,d),routes=shopRoutes(w,d)
 for(const [index,route] of routes.entries()){
  let previous,walking=false,browsing=false
  for(let tick=0;tick<600;tick++){
   const q=browse(route,tick/10,1)
   assert.ok(Number.isFinite(q.heading)&&Math.abs(q.x)<w/2-.62&&q.z>-.5*d+.5&&q.z<d/2+(index===1?2.51:-.5))
   assert.ok(!walls.some(([x,z,a,b])=>Math.abs(x-q.x)<a+.3&&Math.abs(z-q.z)<b+.3))
   if(previous)assert.ok(Math.hypot(previous.x-q.x,previous.z-q.z)<=.101)
   previous=q
   if(q.walking)walking=true
   else browsing=true
  }
  assert.ok(walking&&browsing)
 }
}
const actors={people:Array.from({length:33},()=>({body:'body',leg:'leg',grip:1.15})),book:'book'}
function scene(minute,pos={x:-31,y:1.67,z:-14}){
 const result=[]
 bookshopActors(spruce,7,12,minute,pos,actors,(...args)=>result.push(args))
 return result
}
assert.equal(scene(479).length,0)
assert.equal(scene(480).filter(([mesh])=>mesh==='body').length,4)
assert.equal(scene(1320).length,0)
assert.equal(scene(720,{x:40,y:1.67,z:0}).length,0)
const people=scene(720).filter(([mesh])=>mesh==='body')
assert.equal(people.length,5)
assert.equal(scene(720).filter(([mesh])=>mesh==='book').length,2)
// Only the arriving customer can be beyond the rotated shop front.
for(const [i,[,x,,z]] of people.entries()){
 assert.ok(x>spruce.x-(i===1?7.51:5)&&x<spruce.x+5&&Math.abs(z-spruce.z)<6.5)
}

const unit={w:16,d:14,h:4,style:1,shop:1}
assert.equal(bookseller(unit,0),unit)
assert.ok(bookseller({...unit,style:8},7))
assert.ok(!bookseller({...unit,style:8},0)) // city grocery
for(const patch of [{style:6},{vacancy:1},{newWork:true},{tenants:[{k:20}]},
 {tenants:[{k:1,opening:1}]},{tenants:[null,{k:1}],offices:1}]){
 assert.ok(!bookseller({...unit,...patch},0))
}
for(const k of [1,24]){
 const b={k,name:'Second Stories'}
 assert.equal(bookseller({...unit,shop:2,layout:1,tenants:[null,b]},2),b)
}

// Follow the same shopper through a full trip, with world-space collision padding.
for(const r of [0,1,2,3])for(const cover of [true,false])for(const [w,d] of [[7,8],[11,10],[26,28]]){
 const room=bookRoom({x:18,z:-4,style:8,w,d,r,cover}),walls=bookWalls(room)
 const {x,z,angle,sx,sz}=room,c=Math.cos(angle),s=Math.sin(angle)
 const blocked=(X,Z)=>walls.some(([u,v,a,b])=>Math.abs(u-X)<a+.24&&Math.abs(v-Z)<b+.24)
 assert.ok(blocked(x-s*sz,z-c*sz))
 let outside=false,entered=false,paused=false,exited=false
 for(let tick=0;tick<700;tick++){
  const q=browse(shopRoutes(room.w,room.d)[1],tick*.1,1,sx,sz)
  const X=x+c*q.x*sx+s*q.z*sz,Z=z+c*q.z*sz-s*q.x*sx
  assert.ok(!blocked(X,Z))
  if(inBookRoom(room,{x:X,z:Z})){
   if(outside)entered=true
   if(entered&&!q.walking&&q.x<0)paused=true
  }else{
   outside=true
   if(paused)exited=true
  }
 }
 assert.ok(exited)
}
console.log('Bookstore tenants, entrance, browsing, checkout, exit, fixtures, hours and culling passed')
