import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {claimCitySlot} from '../public/after-the-rain/save.js'

// Two documents opened before either has saved must never write concurrently.
let held=false
const locks={
 async request(key,options,run){
  assert.equal(key,'atr.alderton.1')
  assert.equal(options.ifAvailable,true)
  if(held)return run(null)
  held=true
  try{return await run({name:key})}finally{held=false}
 }
}
for(const navigator of [{},{get locks(){throw new Error('Blocked')}},{locks:{request(){throw new Error('Blocked')}}},{locks:{async request(){throw new Error('Blocked')}}}]){
 assert.equal(typeof await claimCitySlot('atr.alderton.1',{navigator}),'function')
}
const claim=()=>claimCitySlot('atr.alderton.1',{navigator:{locks}})
const release=await claim()
assert.equal(typeof release,'function')
assert.equal(await claim(),null)
release()
await Promise.resolve()
const next=await claim()
assert.equal(typeof next,'function')
next()

// Exercise the actual game without Web Locks or timely storage events.
// Distinct module URLs represent tabs sharing the same browser save.
const api='stick.firstChild={style:{}};export {save,saveStatus,saveKey,state,storeCity,advanceDays,simulate,parseCity,init,resumed}'
const a=await loadGame(api+' // A')
assert(a.save())
const events={}
document.addEventListener=(name,fn)=>{(events[name]??=[]).push(fn)}
const b=await loadGame(api+' // B')
assert(b.resumed)
assert.equal(b.state.day,0)
a.advanceDays(7)
assert(a.save())
const saved=storage.get(a.saveKey)
assert.equal(a.parseCity(saved).day,7)
onblur()
assert.equal(b.saveStatus,'conflict')
document.hidden=true
for(const fn of events.visibilitychange)fn()
document.hidden=false
b.simulate(23)
assert.equal(b.save(),false)
assert.equal(b.storeCity(b.init(),true),false)
assert.equal(storage.get(a.saveKey),saved)
assert(a.save())

// Reload must resume the writer's copy. A stale import without an earlier
// blur or storage notification must check the baseline independently.
const c=await loadGame(api+' // C')
assert.equal(c.state.day,7)
a.advanceDays(1)
assert(a.save())
assert.equal(c.storeCity(c.init(),true),false)
assert.equal(c.saveStatus,'conflict')
assert.equal(a.parseCity(storage.get(a.saveKey)).day,8)
console.log('Exclusive saves, blur, hidden tabs, autosave, import and reload passed')
