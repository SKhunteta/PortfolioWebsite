import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const changes=[],events={}
document.addEventListener=(name,fn)=>{if(name==='change')changes.push(fn)}
globalThis.addEventListener=(name,fn)=>{events[name]=fn}
const api='stick.firstChild={style:{}}; export {state,save,saveStatus,saveKey,parseCity,validCity,advanceDays}'
const game=await loadGame(api)
const original=game.state,key=game.saveKey
assert(game.save())
const baseline=storage.get(key)
const file=JSON.stringify({...original,cash:1234})
const importFile=async text=>{
 const target={id:'file',files:[{size:text.length,text:async()=>text}]}
 for(const change of changes)await change({target})
}

const write=localStorage.setItem,read=localStorage.getItem
localStorage.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}
let answer=false
const prompts=[]
globalThis.confirm=question=>{prompts.push(question);return answer}
await importFile('{}')
assert.equal(prompts.length,0)
await importFile(file)
assert.match(prompts[0],/session only/)
assert.equal(game.state,original)
assert.equal(storage.get(key),baseline)
answer=true
await importFile(file)
assert.equal(game.saveStatus,'session')
assert.equal(game.state.cash,1234)

// Recovering storage, navigating away or returning cannot commit this city.
localStorage.setItem=write
game.advanceDays(1)
onblur()
events.pagehide()
await events.pageshow({persisted:true})
assert.equal(game.save(),false)
assert.equal(storage.get(key),baseline)
assert.equal(game.saveStatus,'session')
const exported=JSON.stringify(game.state)
assert(game.validCity(game.parseCity(exported)))

changes.length=0
const next=await loadGame(api+' // reload')
assert.equal(next.state.day,original.day)
await importFile(exported)
assert.equal(next.state.day,1)
assert.equal(next.parseCity(storage.get(key)).day,1)
assert.equal(prompts.length,2)

// The fallback is also available when access to storage itself is denied.
changes.length=0
localStorage.getItem=()=>{throw new DOMException('Denied','SecurityError')}
const blocked=await loadGame(api+' // blocked')
await importFile(file)
assert.equal(blocked.saveStatus,'session')
assert.equal(blocked.state.cash,1234)
localStorage.getItem=read

// A competing writer requires reloading. Never offer to bypass this guard.
changes.length=0
const stale=await loadGame(api+' // stale')
storage.set(key,baseline)
await importFile(file)
assert.equal(stale.saveStatus,'conflict')
assert.equal(stale.state.day,1)
assert.equal(prompts.length,3)
assert.equal(storage.get(key),baseline)
console.log('Session-only imports, cancellation, recovery, exported progress and tab conflicts passed')
