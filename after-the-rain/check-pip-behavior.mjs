import assert from 'node:assert/strict'
import {step} from '../public/after-the-rain/pipBehavior.js'

function test(id,targets=[]){
 const ctx={s:{},d:0,t:0,dt:.05,wet:0,wind:0,snow:false,blocked:()=>false,targets,stations:[]}
 const u={p:{id},profile:{id,k:id%6,flying:!!(id%2),personality:{curiosity:.93,independence:.91,affection:.5}},
  x:0,y:.075,z:0,a:0,inside:false,loc:{}}
 ctx.units=[u]
 const tick=(intent,teleport=false)=>{
  ctx.t+=ctx.dt
  const {x,y,z,a}=u.loc
  const q=step(ctx,u,intent)
  assert.equal(q,u.loc)
  assert.ok([q.x,q.y,q.z,q.a].every(Number.isFinite))
  assert.ok(q.kind&&q.label)
  if(x!==undefined&&!teleport){
   assert.ok(Math.hypot(q.x-x,q.z-z)<.5,'independent motion jumped')
   assert.ok(Math.abs(q.a-a)<.26,'turn snapped')
   assert.ok(Math.abs(q.y-y)<.11,'height snapped')
  }
  return q
 }
 return {ctx,u,tick}
}
const seen=new Set()
for(let id=1;id<=12;id++){
 const {tick,u}=test(id,id<6?[{x:2,z:1,label:'the harbor bell',kind:'bell'}]:[])
 for(let i=0;i<900;i++){
  const q=tick()
  seen.add(q.kind)
  assert.ok(Math.hypot(q.x-u.x,q.z-u.z)<5.2)
  if(q.kind==='investigate')assert.ok(q.label.includes('harbor bell'))
 }
}
for(const kind of ['rest','explore','follow','investigate','wait','return'])assert.ok(seen.has(kind),kind)
const {u,ctx,tick}=test(13)
for(let n=0;n<240;n++){
 const q=tick({x:4,z:0,kind:'social',label:'Greeting a friend',lookX:4,lookZ:1})
 assert.equal(q.kind,'social')
}
assert.ok(u.loc.x>3.5)
assert.equal(tick().kind,'return')
for(let n=0;n<70;n++)tick()
assert.equal(u.loc.kind,'follow')
for(let n=0;n<800;n++){
 u.z+=.08
 const q=tick()
 assert.ok(Math.hypot(q.x-u.x,q.z-u.z)<7.2)
}
u.x=74
assert.ok(Math.abs(tick(null,true).x-u.x)<1.4)
ctx.blocked=(x,z)=>x!==u.x||z!==u.z
ctx.d++
assert.equal(tick(null,true).x,u.x)
console.log('Companion outings, independent motion, interruption, catch-up and relocation passed')
