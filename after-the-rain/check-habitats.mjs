import assert from 'node:assert/strict'
import {action,draw,observations,panel,restore} from '../public/after-the-rain/habitats.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {preset} from '../public/after-the-rain/plots.js'
import {loadGame} from './headless-game.mjs'

const s={region:newRegion(),day:0,minute:720,weather:2,sound:{view:0},cash:5}
restore(s)
const model=new Proxy({},{get:(_,name)=>name})
const seen=new Set()
function visit(d){
 let pos
 action(s,d,'visit',{walkAt(x,z){pos={x,y:1.67,z}},note(){}})
 return pos
}
function scene(d,pos=visit(d)){
 const out=[]
 draw({s,d,pos,t:3,models:model,push:(key,...coords)=>{
  assert.ok(coords.every(Number.isFinite))
  out.push(key)
 }})
 return out
}
const towns=[0,2,3,4,5,6,7]
for(const d of towns){
 const pos=visit(d)
 assert.match(panel(s,d,x=>x),/nature-habitats-visit/)
 assert.deepEqual(observations(s,d,{x:0,z:0,y:1.67}),[])
 seen.add(observations(s,d,pos)[0].id)
 assert.ok(scene(d).length>0)
}
assert.equal(seen.size,7)
s.sound.view=1
assert.ok(scene(5).some(k=>k.startsWith('bird')))
s.sound.view=2
assert.ok(scene(2).some(k=>k.startsWith('fly')))
assert.ok(scene(3).some(k=>k.startsWith('bee')))
assert.ok(scene(4).includes('lupine'))
assert.equal(scene(7).filter(k=>k.startsWith('doe')).length,1)
assert.ok(scene(6).length>12)
s.sound.view=6
assert.equal(scene(7).filter(k=>k.startsWith('doe')).length,4)
assert.ok(scene(6).length<9)
const api={note(){}}
action(s,7,'fence',api)
action(s,7,'fence',api)
assert.equal(s.cash,3)
assert.ok(scene(7).includes('fence'))
assert.ok(!scene(7).includes('willow1'))
s.day=90
restore(s)
assert.ok(scene(7).includes('willow1'))
s.day=365
assert.ok(scene(7).includes('willow2'))
s.habitats.fence=366
restore(s)
assert.equal(s.habitats.fence,null)
s.sound.view=2
const plot={...preset(3),x:44,z:-7}
s.region.plots[3].push(plot)
assert.ok(!scene(3,plot).length)
assert.match(observations(s,3,plot)[0].phase,/built/)
const garden={...preset(10),x:74,z:75,species:3,health:80,growth:71}
s.region.plots[3].push(garden)
assert.equal(scene(3,garden).length,1)
garden.health=43
assert.equal(scene(3,garden).length,0)

// The walk button must land on legal terrain within journal range in-game.
const game=await loadGame(`
export function testTown(d){
 town=state.location=d
 build()
 mode=0
 action('nature-habitats-visit')
 moveActors(.1)
 return {town,blocked:blocked(pos.x,pos.z),pos:pos.clone(),seen:nearbyLife().map(item=>item.id)}
}`)
for(const d of towns){
 const info=game.testTown(d)
 assert.equal(info.town,d)
 assert.ok(!info.blocked&&info.seen.includes('habitat-'+d),JSON.stringify(info))
}
console.log('Seven habitat walks, seasons, orchard loss, pollinator visits and deer exclusion passed')
