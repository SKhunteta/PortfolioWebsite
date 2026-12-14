import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

const game=await loadGame(`
 export function frame(scene,dt,pan){
  t+=dt
  yaw+=pan
  panel=scene==='journal'?'pip':''
  ride=scene==='train'
  roadTrip=scene==='regional'?{train:true,scenery:true}:null
  if(roadTrip)pos.set(-11,9.34,300)
  moveActors(dt)
  const shell=moving.find(([m])=>m===actors.pip)
  const visor=moving.find(([m])=>Object.values(actors.eyes).includes(m))
  const [,x,,z,angle]=shell
  return {shell:shell.slice(1),visor:visor.slice(1),angle,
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
for(const ride of ['train','regional']){
 game.speak()
 facePlayer(ride)
 lookAway(ride)
}
console.log('Pip turns, reactions, journal and train rides passed')
