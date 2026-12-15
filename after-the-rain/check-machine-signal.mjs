import assert from 'node:assert/strict'
import {act,count,render,restore,solved,stopSignal} from '../public/after-the-rain/machineSignal.js'

const readings=[['telegraph','strip','burst'],['station','west','east'],['observatory','south','sky']]
const ctx={m:{signal:restore(null)},s:{weather:3},btn:(id,label)=>'<button id="'+id+'">'+label+'</button>',unmuted:false}
assert.equal(solved(ctx.m),false)
assert.equal(act(ctx,'strip'),false)
assert.equal(act(ctx,'hoist'),false)
assert.equal(render(ctx).includes('No. 2'),false)
assert.deepEqual(restore({telegraph:1,observatory:true,solved:true,other:'junk'}),{telegraph:false,station:false,observatory:true,solved:false})
assert.equal(count(null),0)

// Muted sessions must never request audio, even on the final solve or a forged replay.
let opened=0,closed=0,tones=[]
globalThis.AudioContext=class {
 constructor(){opened++;this.currentTime=0}
 resume(){return Promise.resolve()}
 close(){closed++;return Promise.resolve()}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){}}}
 createOscillator(){return {frequency:{},start(t){tones.push(t)},stop(){},connect(x){return x}}}
}
for(const [first,second] of [[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]]){
 ctx.m={signal:{}}
 let found=0
 for(const i of [first,second,3-first-second]){
  const [where,right,wrong]=readings[i]
  ctx.place=where
  assert.match(render(ctx),/storm/)
  ctx.weather=4
  assert.match(render(ctx),/Snow/)
  delete ctx.weather
  assert.equal(act(ctx,wrong),true)
  assert.match(render(ctx),/role="status"/)
  assert.equal(count(ctx.m),found)
  assert.equal(act(ctx,right),true)
  assert.equal(act(ctx,right),false)
  ctx.m={signal:restore(JSON.parse(JSON.stringify(ctx.m.signal)))}
  assert.equal(count(ctx.m),++found)
 }
 ctx.place='journal'
 assert.equal(act(ctx,'trestle'),true)
 assert.equal(solved(ctx.m),false)
 assert.match(render(ctx),/Check both distances/)
 assert.equal(act(ctx,'hoist'),true)
 ctx.m={signal:restore(ctx.m.signal)}
 assert.equal(solved(ctx.m),true)
 assert.equal(act(ctx,'hoist'),false)
 assert.match(render(ctx),/P · I · P/)
 assert.equal(act(ctx,'replay'),false)
}
assert.equal(opened,0)
ctx.unmuted=true
act(ctx,'replay')
assert.equal(opened,1)
assert.deepEqual(tones.map(t=>Math.round((t-.02)*10)),[0,2,6,10,14,16,20,22,26,30])
act(ctx,'replay')
assert.equal(closed,1)
stopSignal()
assert.equal(closed,2)
delete globalThis.AudioContext
assert.doesNotThrow(()=>act(ctx,'replay'))
console.log('Machine signal · all six field orders, restoration, mute and Morse timing passed')
