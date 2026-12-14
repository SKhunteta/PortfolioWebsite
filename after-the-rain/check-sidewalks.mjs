import assert from 'node:assert/strict'
import {sidewalkBeat,sidewalkWalker} from '../public/after-the-rain/streetlife.js'

const people=Array.from({length:33},()=>({body:'body',leg:'leg',grip:1.15,
 farBody:'farBody',farLeg:'farLeg',cup:'cup',umbrella:'umbrella'}))
const actors={people,phone:'phone',bag:'bag',flowers:'flowers',book:'book'}
function draw(id,beat,rain=false,close=true){
 const parts=[]
 sidewalkWalker(actors,(...p)=>parts.push(p),id,beat,440,rain,close,7,.04,15,Math.PI,beat.clock*5)
 for(const [mesh,...transform] of parts){
  assert.ok(mesh&&transform.every(Number.isFinite))
 }
 return parts
}

for(let i=0;i<33;i++){
 let prior=sidewalkBeat(i,0),paused=false,resumed=false
 for(let n=1;n<=1200;n++){
  const q=sidewalkBeat(i,n*.05)
  const step=q.clock-prior.clock
  assert.ok(step>=-1e-9&&step<=.050001)
  if(!q.walking&&!prior.walking)assert.ok(Math.abs(step)<1e-9)
  if(q.turn===1&&!paused){
   paused=true
   const bodies=draw(i,q).filter(([mesh])=>mesh==='body')
   if(q.task==='chat'){
    assert.equal(bodies.length,2)
    const [[,x,,,a],[,u,,,b]]=bodies.sort((p,q)=>p[1]-q[1])
    assert.ok(x<u&&Math.sin(a)>.99&&Math.sin(b)<-.99)
   }
  }
  if(paused&&q.walking)resumed=true
  prior=q
 }
 assert.equal(resumed,['chat','look','book','phone'].includes(prior.task))
 const meshes=draw(i,prior).map(([mesh])=>mesh)
 if(['phone','book','bag','flowers'].includes(prior.task)){
  assert.ok(meshes.includes(prior.task)&&!meshes.includes('cup'))
  assert.ok(!draw(i,prior,false,false).some(([mesh])=>mesh===prior.task))
 }
 if(i%5===3){
  const rainy=draw(i,prior,true).map(([mesh])=>mesh)
  assert.ok(rainy.includes('umbrella')&&!rainy.includes(prior.task))
 }
}
console.log('Sidewalk stops, restarts, paired conversations, props, rain and distance passed')
