import assert from 'node:assert/strict'
import {bookFixtures,bookshopActors,browse,shopRoutes,spruce} from '../public/after-the-rain/bookshop.js'

// Sweep the design sliders, including the narrowest aisles and shallowest rear wall.
for(let w=11;w<=18;w++)for(let d=10;d<=17;d++){
 const walls=bookFixtures(w,d),routes=shopRoutes(w,d)
 for(const route of routes){
  let previous,walking=false,browsing=false
  for(let tick=0;tick<600;tick++){
   const q=browse(route,tick/10,1)
   assert.ok(Number.isFinite(q.heading)&&Math.abs(q.x)<w/2-.62&&Math.abs(q.z)<d/2-.5)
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
for(const [,x,,z] of people)assert.ok(Math.abs(x-spruce.x)<5&&Math.abs(z-spruce.z)<6.5)
console.log('Bookshop routes, fixture clearance, hours, rotated storefront and distance culling passed')
