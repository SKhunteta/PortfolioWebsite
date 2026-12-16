import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {makePlan} from '../public/after-the-rain/architecture.js'
import {toLayers} from '../public/after-the-rain/layers.js'
import {capacity,handover,initHousing} from '../public/after-the-rain/housing.js'
import {officeArea} from '../public/after-the-rain/premises.js'
import {obscuresDesign} from '../public/after-the-rain/designView.js'

const lot={style:1,mat:1,w:17,d:17,h:4}
const original={...lot,plan:makePlan(lot)}
const converted={...lot,plan:toLayers(original.plan)}
assert.equal(capacity(original,0),15)
assert.equal(capacity(converted,0),15)
const painted=structuredClone(converted)
painted.plan.ground=Array(36).fill(2)
assert.equal(capacity(painted,0),15)
const wings=structuredClone(original)
wings.h=6
wings.plan.cells.slice(0,12).forEach(c=>c[0]=6)
assert.equal(capacity(wings,0),19)
assert.equal(capacity({...wings,plan:toLayers(wings.plan)},0),19)

// Include half-unit rounding, lifted bays, offices and a single floor.
for(const [w,d] of [[9,14],[9,10],[17,17],[18,14]])for(const h of [1,2,4,12]){
 for(let j=0;j<36;j++){
  const p={...lot,w,d,h}
  p.plan=makePlan(p)
  for(const c of p.plan.cells.slice(0,j))c[0]=1
  if(h>3)p.plan.cells.at(-1)[3]=h-2
  for(const offices of [0,1,h-1,h]){
   p.offices=offices
   const q={...p,plan:toLayers(p.plan)}
   assert.equal(officeArea(q),officeArea(p))
   assert.equal(capacity(q,0),capacity(p,0))
  }
 }
}
const s=await loadGame(`
 export {state,restoreCity,coords,pos,world,visibleWorld,reflectedWorld,selectVisible,designTarget}
 export function orbit(p){
  selected=2;mode=1;panel='design';draft=p;sketching=true;resize()
  aim.set(19,(4.2+3.18*p.h)*.44,15)
  radius=17*1.1+(4.2+3.18*p.h)*.91
  azimuth=Math.PI/2+.63;tilt=.59;build()
 }
 export function drag(dx,dy,zoom){
  azimuth+=dx*.008
  tilt=clamp(tilt+dy*.006,.07,1.51)
  if(zoom)radius=zoom
  for(let i=0;i<26;i++)camera(.1)
  selectVisible(false)
 }
 export function close(){sketching=false;panel='';draft=null;selectVisible(false)}
`)
// A simple conversion leaves the lease book and the resettlement queue intact.
const city=structuredClone(s.state)
const old=city.housing.areas[0].sites[0].leases.map(h=>h.id)
const waiting=city.housing.queue.length
const built=city.lots[0]
built.plan=toLayers(makePlan(built))
handover(city,s.coords,1750,0,0,'Test')
assert.deepEqual(city.housing.areas[0].sites[0].leases.map(h=>h.id),old)
assert.equal(city.housing.queue.length,waiting)
// Previously saved layered designs can have more occupied homes. Keep those
// households on load, but don't copy the old allocation into a new design.
built.plan.ground=Array(36).fill(0)
city.housing=undefined
initHousing(city,s.coords,1750)
const occupants=city.housing.areas[0].sites[0].leases.map(h=>h.id)
delete built.plan.ground
assert.ok(occupants.length>capacity(built,0))
const restored=JSON.parse(JSON.stringify(city))
s.restoreCity(restored)
assert.deepEqual(restored.housing.areas[0].sites[0].leases.map(h=>h.id),occupants)
assert.equal(capacity(restored.lots[0],0),occupants.length)
assert.equal(capacity({...restored.lots[0]},0),15)

// Reproduce the rightward orbit in the Terminal Yard walkthrough.
const tower={...s.state.lots[2],...lot,h:5}
tower.plan=toLayers(makePlan(tower))
tower.plan.layers.forEach((l,i)=>l.angle=i*19)
s.orbit(tower)
const target=s.designTarget(),active=s.world.find(o=>o.site===2)
const shown=o=>s.visibleWorld.includes(o)||s.visibleWorld.includes(o.lod)
s.drag(196,-33)
const wall=s.world.find(o=>o.site===12)
assert.ok(obscuresDesign(s.pos,target,wall))
assert.ok(!shown(wall)&&!s.reflectedWorld.includes(wall.lod||wall))
assert.ok(shown(active))
s.close()
assert.ok(shown(wall),'Restore neighbouring buildings outside the desk')
s.orbit(tower)
for(const distance of [38,8])for(let i=0;i<32;i++){
 s.drag(Math.PI*2/32/.008,0,distance)
 assert.ok(shown(active))
 assert.ok(Math.abs(s.pos.x-target.x)>target.w||Math.abs(s.pos.z-target.z)>target.d||s.pos.y>target.h)
 for(const o of s.world){
  if(o===active||(!o.tower&&o.site==null))continue
  if(obscuresDesign(s.pos,target,o))assert.ok(!shown(o))
 }
}
console.log('Original and layered storefronts, lease migration, close zoom and Terminal Yard orbit passed')
