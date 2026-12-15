import assert from 'node:assert/strict'
import {act,restore,render,companion,met,stopContact} from '../public/after-the-rain/machineContact.js'

const btn=(id,label)=>`<button data-id="${id}">${label}</button>`
for(const raw of [undefined,null,{},false,[],{stage:'reply',reply:'<a>',first:1,sample:'constructor',quiet:true}]){
 assert.deepEqual(restore(raw),{first:'',stage:'sleep',reply:'',sample:'',quiet:false})
}
const m={contact:restore(),heart:false}
const ctx={m,btn,unmuted:false}
const click=id=>act(ctx,id)
assert.doesNotMatch(render(ctx),/data-id=|brass arms/)
assert.equal(met(m),false)
for(const id of ['wake','echo','join','wait','quiet','again','repeat','crew'])assert.equal(click(id),false)
assert.equal(companion(m,'city',1),null)
assert.ok(companion(m,'wire',.2).amber)
assert.ok(!companion(m,'wire',.5).amber)
assert.equal(companion(m,'plates',.2).mood,'watch')
assert.equal(companion(m,'unknown',1),null)

const oldAudio=globalThis.AudioContext
let active=0,created=0,tones=[]
class Audio{
 constructor(){this.currentTime=0;this.destination={};created++;active++}
 async resume(){}
 async close(){this.state='closed';active--}
 createOscillator(){
  return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(freq){tones.push(freq)}},connect:g=>g,start(){},stop(){}}
 }
 createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
}
globalThis.AudioContext=Audio
try{
 m.heart=true
 const step=id=>{
  assert.match(render(ctx),new RegExp('data-id="'+id+'"'))
  assert.equal(click(id),true)
  assert.deepEqual(restore(JSON.parse(JSON.stringify(m.contact))),m.contact)
 }
 step('wake')
 assert.equal(click('join'),false)
 step('repeat')
 step('wait')
 assert.equal(created,0)
 assert.equal(met(m),false)
 ctx.unmuted=true
 step('join')
 assert.equal(active,1)
 assert.deepEqual(tones,[330,495,660,990,330,495,660,990])
 assert.equal(met(m),true)
 assert.equal(m.contact.first,'wait')
 assert.match(render(ctx),/gave them time/)
 assert.equal(companion(m,'city',89.27).amber,true)
 assert.equal(companion(m,'city',34),null)
 step('quiet')
 assert.equal(active,0)
 assert.equal(companion(m,'city',89.27),null)
 step('quiet')
 step('again')
 assert.equal(met(m),true)
 step('return')
 step('again')
 step('echo')
 assert.match(render(ctx),/fingers/)
 step('join')
 assert.equal(m.contact.first,'wait')
 for(const id of ['cart','ranger','crew']){
  step(id)
  assert.equal(active,1)
  assert.equal(m.contact.sample,id)
 }
 assert.equal(click('__proto__'),false)
 assert.equal(click('constructor'),false)
 stopContact()
 stopContact()
 assert.equal(active,0)
 globalThis.AudioContext=class {constructor(){throw Error('audio unavailable')}}
 step('repeat')
 m.heart=false
 assert.equal(met(m),false)
 assert.equal(click('again'),false)
}finally{
 stopContact()
 if(oldAudio===undefined)delete globalThis.AudioContext
 else globalThis.AudioContext=oldAudio
}
console.log('First Machine · contact, recognition, mute, replay and restore passed')
