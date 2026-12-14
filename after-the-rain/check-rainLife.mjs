import assert from 'node:assert/strict'
import {phase,restore,trackWeather,daily,observations,focus,lensArt,draw,action,kit} from '../public/after-the-rain/rainLife.js'
import {minutesPerSecond} from '../public/after-the-rain/calendar.js'
import {loadGame} from './headless-game.mjs'

const s={day:0,minute:1320,weather:2,seconds:0,sound:{view:0}}
restore(s)
assert.equal(phase(s),'before') // day 1 brings heavy rain
s.lockWeather=true
assert.equal(phase(s),'damp')
s.weather=0;trackWeather(s)
assert.equal(phase(s),'rain')
s.day++;s.weather=3;daily(s)
assert.equal(phase(s),'storm')
s.sound.view=1
s.weather=2;trackWeather(s)
assert.equal(phase(s),'dry')
assert.equal(s.rainLife.wet,true)
s.sound.view=0
trackWeather(s)
assert.equal(phase(s),'after')
s.seconds+=61/minutesPerSecond
assert.equal(phase(s),'damp')
s.seconds+=2880/minutesPerSecond
const copy=JSON.parse(JSON.stringify(s))
restore(copy)
assert.equal(phase(copy),'dry')
copy.rainLife.since=Infinity
restore(copy)
assert.ok(Number.isFinite(copy.rainLife.since))
s.weather=4
assert.equal(phase(s),'snow')
for(const weather of ['before','rain','storm','after','damp','dry','snow']){
 for(const rock of [false,true])assert.doesNotMatch(lensArt(rock,weather),/NaN|undefined|Infinity/)
}

const noop=()=>{}
const models=kit({tri:noop,box:noop,ball:noop,pole:noop,end:()=>({})})
for(const d of [0,2,3,4,5,6,7]){
 let pos
 action(s,d,'visit',{walkAt(x,z){pos={x,z,y:1.67}},note:noop})
 assert.ok(focus(s,d,pos))
 assert.equal(focus(s,d,{...pos,y:15}),'')
 assert.equal(observations(s,d,{x:0,y:1.6,z:0}).length,0)
 for(const w of [0,3,2,1,4]){
  s.weather=w;trackWeather(s)
  assert.equal(observations(s,d,pos)[0].phase,phase(s))
  let shown=0
  draw({s,d,pos,models,t:10,push:(mesh,...pose)=>{shown++;assert.ok(mesh&&pose.every(Number.isFinite))}})
  assert.ok(shown)
 }
}
// Check that placement survives wall collision and walkAt's bounded search.
const game=await loadGame('export function visitLens(d){town=d;mode=0;build();action("nature-rainLife-visit");return {x:pos.x,y:pos.y,z:pos.z}}')
for(const d of [0,2,3,4,5,6,7]){
 const pos=game.visitLens(d)
 assert.ok(focus(s,d,pos),'Missing hand lens point in district '+d)
}
console.log('Hand lens passed · weather, elapsed drying, preview isolation and seven street visits')
