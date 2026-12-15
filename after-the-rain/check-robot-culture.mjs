import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {socialize} from '../public/after-the-rain/pipSocial.js'
import {correction,replyDelay} from '../public/after-the-rain/robotMotion.js'
import {drawFriend} from '../public/after-the-rain/fleet.js'
import {lunch,post,deliver} from '../public/after-the-rain/robotCulture.js'
import {stations,panel,action} from '../public/after-the-rain/pipInfrastructure.js'
import {patrol,rangers} from '../public/after-the-rain/forestRangers.js'

const g=await loadGame(`
 export {actors,state,pos,blocked,walkAt}
 export function sampleCrew(d,minute,clock){
  if(town!==d)explorePlace(d)
  state.minute=minute;t=clock
  moveActors(.03)
  return moving
 }
`)
const {actors,state,pos}=g
const {fleet,crew}=actors
const tones=[],meshes=[]
const tone=(...args)=>tones.push(args)
function push(model,...coords){
 assert.ok(model?.n>0)
 assert.ok(coords.every(Number.isFinite))
 meshes.push([model,...coords])
}

// Synchronize sound and physical reply. Muting sound does not suppress motion.
for(const sound of [tone,null]){
 const units=[0,1].map(i=>({p:{id:i+1},x:1.5*i,y:0,z:0,
  profile:{id:i+1,name:'Pip '+i,k:i,personality:{sociability:1}}}))
 const s={day:0}
 const sample=t=>socialize({s,t,d:0,units,pos:{x:0,z:0},tone:sound})
 sample(0);sample(.5)
 const first=sample(.7),second=sample(.7+replyDelay)
 assert.ok(first.get(1).tilt>.9)
 assert.equal(first.get(2).tilt,0)
 assert.ok(second.get(2).tilt>.9)
 assert.ok(second.get(1).tilt<.1)
 assert.equal(sample(1.3).get(2).tilt,0)
 assert.equal(s.pipFriends.length,1)
}
assert.equal(tones.length,2)
assert.equal(tones[1][3],replyDelay)
assert.ok(correction(.145)>correction(.48)&&correction(.48)>0)
assert.deepEqual([0,.31,1,5.9,6].map(t=>correction(t)),[0,0,0,0,0])
for(const k of fleet.friends.keys()){
 meshes.length=0
 drawFriend(fleet,push,k,0,0,0,0,.145,0,1)
 assert.equal(meshes.at(-1)[0],fleet.aerials[k][5])
 assert.equal(meshes.at(-1)[2],correction(.145))
 if(k%2===0)assert.equal(meshes[0][2],0)
}
for(const r of rangers){
 const q=patrol(r,{x:0,z:0},.145)
 assert.equal(q.lift,correction(.145,r.site*.7))
}

// Crew are scenic. No time skip, battery reservation, cash or save mutation.
const city={day:2,minute:750,cash:7},before=structuredClone(city)
const pad=stations(city,0)[0],eye={x:pad.x+1.68,y:1.6,z:pad.z+3}
const watch=(t,p=eye)=>lunch(city,t,pad,p,actors,push,tone)
tones.length=meshes.length=0
watch(8,{...eye,y:20})
assert.equal(tones.length,0)
meshes.length=0
watch(8)
assert.equal(tones.length,3)
assert.equal(meshes.filter(([model])=>model===crew.badge).length,3)
assert.ok(meshes.every(([,x])=>x>pad.x+.6))
watch(8.01)
assert.equal(tones.length,3)
assert.deepEqual(city,before)
for(const minute of [719.99,780]){
 city.minute=minute
 meshes.length=0;watch(16)
 assert.equal(meshes.length,0)
}

// Check the envelopes actually enter the slot, then leave the scene.
for(const t of [0,2.5,6.85,7,11,15.99]){
 meshes.length=0
 deliver(t,post,crew,push)
 const letter=meshes.find(([m])=>m===crew.letter)
 assert.equal(Boolean(letter),t<6.92)
 assert.equal(meshes.filter(([m])=>m===crew.boot).length,2)
 if(t===6.85){
  assert.ok(Math.abs(letter[1]-post.x)<.03)
  assert.equal(letter[2],post.y+1.047)
 }
}

// Exercise real navigation and actor submission in all three towns.
for(const [d,key] of [[0,'lunch'],[2,'planter'],[7,'post']]){
 g.sampleCrew(d,750,10)
 const id='pipWorks-'+key
 assert.ok(panel(state,d,pos,id=>id).includes(id))
 const cash=state.cash
 action(state,d,id,{pos,walkAt:g.walkAt,note:()=>{}})
 assert.ok(!g.blocked(pos.x,pos.z))
 assert.equal(state.minute,750)
 assert.equal(state.cash,cash)
 const visible=minute=>g.sampleCrew(d,minute,12).map(([m])=>m)
 if(d===0){
  assert.ok(visible(750).includes(crew.badge))
  assert.ok(!visible(780).includes(crew.badge))
 }
 if(d===7){
  assert.ok(visible(750).includes(crew.walker))
  assert.ok(!visible(1140).includes(crew.walker))
 }
}
console.log('Robot culture passed · greeting, suspension, lunch, post, scene routes and schedules')
