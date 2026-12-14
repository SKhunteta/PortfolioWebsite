import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {circuits,walkingLoop,reel,frameShot} from '../public/after-the-rain/sightseeing.js'

const game=await loadGame(`
 export {action,blocked,pos,state}
 export function visit(id){
  town=id;build()
  pos.set(-7,1.67,13)
 }
 export function tick(dt){
  t+=dt;camera(dt)
  return sightseeing
 }
 export function snapshotView(){return [mode,pos.x,pos.y,pos.z,yaw,pitch]}
 export function barrier(){
  const p=sightseeing.path.at(sightseeing.metres+1.1)
  walls.push([p.x,p.z,.02,.02])
 }
`)
const {visit,action,blocked,tick,pos,snapshotView,state}=game
const active=()=>tick(0)
const key=code=>onkeydown({code,target:{matches:()=>false}})
assert.deepEqual(Object.keys(circuits),['0','2','3','4','5','6','7'])
for(const id of Object.keys(circuits).map(Number)){
 visit(id)
 for(const i of circuits[id].keys()){
  action('loop-'+i)
  const s=active()
  assert.ok(s?.path?.length>90)
  const start=pos.clone()
  // Complete an entire lap at normal speed, including long frames.
  for(let n=0;n<Math.ceil(s.path.length/(.32*1.84));n++){
   assert.equal(tick(.32),s)
   assert.ok(!blocked(pos.x,pos.z))
   assert.ok(snapshotView().every(Number.isFinite))
  }
  assert.ok(start.distanceTo(pos)<.61)
  action('watchStop')
  assert.equal(active(),null)
 }
 const back=snapshotView(),speed=state.speed
 action('screensaver')
 let last
 for(let i=0;i<8;i++){
  const s=tick(.15)
  assert.notEqual(s.shot,last)
  last=s.shot
  const start=pos.clone()
  for(let j=0;j<55;j++){
   tick(.32)
   assert.ok(snapshotView().every(Number.isFinite))
  }
  assert.ok(pos.distanceTo(start)>8)
  tick(.32)
 }
 action('watchNext')
 assert.notEqual(active().shot,last)
 key('Escape')
 assert.deepEqual(snapshotView(),back)
 assert.equal(state.speed,speed)
}
visit(0)
action('loop-1')
const s=tick(.1)
action('walkPace')
tick(.1)
assert.ok(Math.abs(s.metres-.552)<1e-7)
key('KeyW')
assert.equal(active(),null)
onkeyup({code:'KeyW'})
action('loop-0')
game.barrier()
assert.equal(tick(.32),null)
assert.ok(!blocked(pos.x,pos.z))
action('orbit')
tick(.3)
const orbit=snapshotView()
action('screensaver')
tick(1)
action('watchStop')
assert.deepEqual(snapshotView(),orbit)
const next=reel(()=>0)
const built={x:50,z:15,built:true}
const street=[{x:0,z:0}]
assert.equal(next(street,[]).spot,street[0])
assert.equal(next(street,[{x:20,z:20},built]).spot,built)
// A ring of high buildings must lift the entire shot, in both orientations.
const towers=[0,1,2,3].map(i=>({x:Math.sin(i*Math.PI/2)*27,z:Math.cos(i*Math.PI/2)*27,
 halfX:12,halfZ:12,height:94}))
const shot={spot:street[0],sites:towers,angle:0,outward:true}
for(const portrait of [1,1.65])for(let i=0;i<=300;i++){
 const view=frameShot(shot,i/300,portrait,blocked)
 assert.ok(towers.every(p=>Math.abs(view.x-p.x)>p.halfX||Math.abs(view.z-p.z)>p.halfZ||view.y>p.height))
}
const split=(x,z)=>Math.abs(x)<1||Math.abs(z)>5||Math.abs(x)>15
assert.equal(walkingLoop([[-10,0],[10,0]],split,[],[]),null)
console.log(Object.values(circuits).flat().length,'walking loops, collision stops, pace, manual takeover, live views and camera restoration passed')
