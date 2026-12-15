import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const changes=[],events={}
const query=document.querySelector
let replace=false,dialogCount=0
const dialog={...query('#importDialog'),showModal(){
 dialogCount++
 this.returnValue=replace?'replace':'cancel'
 this.onclose()
}}
document.querySelector=name=>name==='#importDialog'?dialog:query(name)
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

// Cancelling an ordinary valid import never touches the sole browser save.
await importFile(file)
assert.equal(dialogCount,1)
assert.equal(storage.get(key),baseline)
assert.equal(game.state,original)
replace=true
const write=localStorage.setItem,read=localStorage.getItem
localStorage.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}
let answer=false
const prompts=[]
globalThis.confirm=question=>{prompts.push(question);return answer}
await importFile('{}')
assert.equal(prompts.length,0)
assert.equal(dialogCount,1)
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

// When the browser can fit a new city but cannot duplicate damaged data,
// background saves and even an explicitly selected import must leave it alone.
changes.length=0
const corrupt='unreadable city'
storage.set(key,corrupt)
localStorage.setItem=(k,v)=>{
 if(k===key+'.unreadable')throw new DOMException('Full','QuotaExceededError')
 write(k,v)
}
const protectedCity=await loadGame(api+'; export {action} // recovery')
assert.equal(protectedCity.saveStatus,'recovery')
localStorage.setItem=write
onblur()
await importFile(file)
assert.equal(protectedCity.save(),false)
assert.equal(storage.get(key),corrupt)
answer=false
protectedCity.action('resetSlot')
assert.equal(storage.get(key),corrupt)
answer=true
localStorage.setItem=()=>{throw new Error('full')}
protectedCity.action('resetSlot')
assert.equal(storage.get(key),corrupt)
assert.equal(protectedCity.saveStatus,'recovery')
localStorage.setItem=write
protectedCity.action('resetSlot')
assert.equal(protectedCity.saveStatus,'ok')
assert(protectedCity.validCity(protectedCity.parseCity(storage.get(key))))
console.log('Damaged city survives quota failure, blur, import and reset cancellation')
