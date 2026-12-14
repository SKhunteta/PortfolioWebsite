import assert from 'node:assert/strict'
import {auroraStrength} from '../public/after-the-rain/aurora.js'
import {loadGame} from './headless-game.mjs'

const strength=(minute,day=0)=>auroraStrength(day,minute,2,11)
for(const weather of [0,1,3,4])assert.equal(auroraStrength(0,1380,weather,11),0)
for(const minute of [330,720,1067,1230])assert.equal(strength(minute),0)
assert.ok(strength(1260)>0&&strength(1260)<strength(1380))
assert.ok(strength(300)>0&&strength(300)<strength(240))
assert.ok(strength(1380)>auroraStrength(0,1380,2,7))
assert.notEqual(strength(1380),strength(1380,1))
for(let day=0;day<366;day++){
 const peak=strength(1439,day)
 assert.ok(peak>0&&peak<=1)
 assert.equal(peak,strength(0,day+1))
}

const query=document.querySelector
document.querySelector=k=>k==='#buildingName'?null:query(k)
const game=await loadGame(`
 export {action,state,nightSky,lookouts,pos,pitch,yaw,ride}
 export function sky(){
  return new Uint8Array(mem,textures[0][0],2048*512*4).slice()
 }
 export function paint(dt){
  t+=dt;updateSoftwareSky(nightSky())
 }
`)
const {state,action}=game
assert.deepEqual(Object.keys(game.lookouts),['0','2','3','4','5','6','7'])
for(const p of Object.values(game.lookouts))assert.ok(p.name&&Number.isFinite(p.x)&&Number.isFinite(p.z))
const before=game.sky()
state.speed=0
action('weather')
action('aurora')
assert.equal(state.minute,1380)
assert.equal(state.weather,2)
assert.equal(state.day,0)
assert.equal(state.speed,0)
assert.equal(game.pos.x,game.lookouts[0].x)
assert.ok(game.pitch>0&&game.yaw<0)
game.paint(1)
const first=game.sky()
assert.ok(first.some((v,i)=>v!==before[i]))
assert.deepEqual(first.subarray(270*2048*4),before.subarray(270*2048*4))
game.paint(3)
assert.ok(game.sky().some((v,i)=>v!==first[i]))
action('dusk')
game.paint(.01)
assert.deepEqual(game.sky(),before)
action('board')
action('aurora')
assert.equal(game.ride,true)
console.log('Northern Lights timing, weather, lookouts, software sky restoration and train ride passed')
