import assert from 'node:assert/strict'
import {grounds,watchFrame,watchView,sailing,launchPose,duration,watchLink} from '../public/after-the-rain/whaleWatch.js'
import {ports} from '../public/after-the-rain/passage.js'
import {tideOffset} from '../public/after-the-rain/tides.js'
import {loadGame} from './headless-game.mjs'

const ids=Object.keys(grounds).map(Number)
assert.deepEqual(ids,[0,5,6])
for(const id of [2,3,4,7])assert.equal(watchLink(id,()=>true),'')
const state={day:0,minute:720}
for(const id of ids){
 const {berth:[x,z],water}=ports[id],g=grounds[id]
 const start=launchPose(id,0),end=launchPose(id,duration)
 assert.equal(start.x,end.x)
 assert.equal(start.z,end.z)
 assert.ok(Math.hypot(start.x-x,start.z-z)<12)
 assert.deepEqual(launchPose(id,18),launchPose(id,48))
 assert.ok(Math.hypot(g.x-launchPose(id,24).x,g.z-launchPose(id,24).z)<34)
 for(let i=0;i<=duration*10;i++){
  const age=i/10,b=launchPose(id,age)
  assert.ok(b.x<=x+5&&b.z>=z+9)
  for(const d of [62,110,158,206])assert.ok(Math.hypot(b.x-x+d,b.z-z-21)>7)
 }
 const tally=month=>{
  let feeding=0,channel=0,empty=0,breaches=0
  for(let seed=0;seed<400;seed++){
   const passes=sailing(id,month,seed)
   if(!passes.length)empty++
   for(const p of passes){
    if(p.feeding){
     feeding++
     assert.ok(Math.hypot(p.x-g.x,p.z-g.z)<4)
    }else channel++
    if(p.breach)breaches++
   }
  }
  assert.ok(breaches>0&&breaches<feeding)
  assert.ok(channel>0&&feeding/3>channel/2)
  return {feeding,empty}
 }
 const winter=tally(1),summer=tally(7)
 assert.ok(winter.empty>0&&summer.feeding>winter.feeding)
 const passes=sailing(id,11,0)
 for(let age=0;age<duration;age+=.32){
  const frame=watchFrame(state,id,age,0,passes)
  assert.equal(frame.water,water+tideOffset(state,id))
  for(const view of ['deck','glass','follow']){
   const camera=watchView(frame,id,age,view)
   assert.ok(Object.values(camera).every(Number.isFinite))
   assert.ok(camera.y>frame.water)
  }
 }
}

const game=await loadGame(`
 export {action,blocked,pos,excursion,photo,f}
 export function dock(id){town=id;build();visitDock()}
 export function tick(dt){
  t+=dt;outingCamera(dt);moveActors(dt)
  return moving.filter(([mesh])=>mesh===actors.watch.boat).length
 }
 export function ambient(){
  moveActors(0)
  return moving.some(([mesh])=>mesh===actors.watch.boat)
 }
`)
for(const id of ids){
 game.dock(id)
 assert.ok(game.ambient())
 game.action('humpbacks')
 assert.equal(game.excursion.kind,'humpbacks')
 const f=game.f
 game.action('glass')
 assert.ok(game.f>f)
 assert.equal(game.tick(22),1)
 game.action('watchBoat')
 assert.equal(game.f,f)
 assert.equal(game.tick(3),1)
 game.action('camera')
 assert.ok(game.photo)
 game.tick(duration-25+.01)
 assert.equal(game.excursion,null)
 assert.equal(game.photo,false)
 const [x,z]=ports[id].berth
 assert.ok(Math.hypot(game.pos.x-x,game.pos.z-z)<6)
 assert.ok(!game.blocked(game.pos.x,game.pos.z))
 game.action('humpbacks')
 game.action('glass')
 game.action('leaveOuting')
 assert.equal(game.excursion,null)
 assert.equal(game.f,f)
}
game.dock(7)
assert.ok(!game.ambient())
game.action('humpbacks')
assert.equal(game.excursion,null)
console.log('Humpback launch routes, seasonal encounters, camera modes and return to all three piers passed')
