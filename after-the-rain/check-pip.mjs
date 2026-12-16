import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

const game=await loadGame(`
 export function start(){walkAt(0,65,0,0)}
 export function frame(scene,dt,pan,speed=0){
  pos.z-=speed*dt
  t+=dt
  yaw+=pan
  panel=scene==='journal'?'pip':''
  ride=scene==='train'
  roadTrip=scene==='regional'?{train:true,scenery:true}:null
  if(roadTrip)pos.set(-11,9.34,300)
  moveActors(dt)
  const shell=moving.find(([m])=>m===actors.pip)
  const visor=moving.find(([m])=>Object.values(actors.eyes).includes(m))
  const [,x,y,z,angle]=shell
  const [u,v,d]=project(x,y,z)
  return {shell:shell.slice(1),visor:visor.slice(1),angle,
   bearing:angleDelta(Math.atan2(x-pos.x,pos.z-z),yaw),
   visible:d>0&&u>=0&&u<W&&v>=0&&v<H,range:hypot(x-pos.x,z-pos.z),
   offset:angleDelta(angle,Math.atan2(pos.x-x,pos.z-z))}
 }
 export function speak(){react('pleased',1.18)}
`)

const dt=1/20
let previous
function step(scene,pan=0){
 const {shell,visor,angle,offset}=game.frame(scene,dt,pan)
 assert.deepEqual(shell,visor,'Eyes must stay on the visor')
 assert(shell.every(Number.isFinite))
 if(previous!=null)assert(Math.abs(angle-previous)<.25,'Pip snapped around')
 previous=angle
 return offset
}
function lookAway(scene){
 for(let i=0;i<200;i++)if(Math.abs(step(scene))>1)return
 assert.fail('Pip never turned away in '+scene)
}
function facePlayer(scene){
 for(let i=0;i<20;i++)step(scene)
 assert(Math.abs(step(scene))<.15,'Pip should turn back in '+scene)
}

lookAway('street')
// Once the turn settles, panning the camera shouldn't drag Pip's gaze along.
for(let i=0;i<12;i++)step('street')
const heading=previous
for(let i=0;i<12;i++)step('street',.06)
assert(Math.abs(previous-heading)<.2)
facePlayer('journal')
lookAway('street')
game.speak()
facePlayer('street')
// A stationary camera should see Pip leave and come back without a cut.
game.start()
let out=0,returned=false,prior
for(let i=0;i<160;i++){
 const {shell,range,visible}=game.frame('street',.1,0)
 assert(range>=1.19&&range<=3.401)
 if(prior)assert(Math.hypot(shell[0]-prior[0],shell[2]-prior[2])<.6,'Pip jumped')
 if(!visible)out++
 else{if(out>=20)returned=true;out=0}
 prior=shell
}
assert(returned,'Pip should wander out of view for a while and return')
// Turning to find a hovering Pip should not move it around the player.
game.start()
let last
for(let i=0;i<60;i++)last=game.frame('street',.1,0)
assert(!last.visible)
const found=game.frame('street',.1,last.bearing)
assert(found.visible)
assert(Math.hypot(found.shell[0]-last.shell[0],found.shell[2]-last.shell[2])<.05)
game.start()
for(let i=0;i<60;i++)last=game.frame('street',.1,0,1.84)
assert(!last.visible)
for(let i=0;i<10;i++)last=game.frame('journal',.1,0)
assert(last.visible&&last.range<2,'Opening the notebook calls Pip back')
for(let i=0;i<36;i++){
 const {range}=game.frame('street',.25,0,8.2)
 assert(range<=3.401,'Pip fell behind at cycling speed')
}
previous=null
for(const ride of ['train','regional']){
 game.speak()
 facePlayer(ride)
 lookAway(ride)
}
console.log('Pip roaming, turns, reactions, journal and train rides passed')
