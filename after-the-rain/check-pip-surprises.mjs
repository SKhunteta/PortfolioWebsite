import assert from 'node:assert/strict'
import {kit,surprise,targets} from '../public/after-the-rain/pipSurprises.js'
import {step} from '../public/after-the-rain/pipBehavior.js'
import {catKit} from '../public/after-the-rain/cats.js'

const model={tri(){},ball(){},end(){return {}}}
const residents={crow:{},raccoon:{body:{}},dogs:[{body:{}},{body:{}}]}
const actors={pipWild:kit(model),cats:catKit(model),residents}
const draw=[],push=(...args)=>draw.push(args)
const s={day:0,minute:600,weather:2,sound:{view:2}}
const ctx={s,d:0,t:0,dt:.05,units:[],actors,push,pos:{x:8,z:9},blocked:()=>false,
 moving:[[residents.crow,5,1,2,0],[residents.crow,8,6,12,0],
  [residents.dogs[0].body,7,.1,8,.5],[residents.raccoon.body,9,.04,11,.8]]}
const points=targets(ctx)
assert.deepEqual(points.map(p=>p.kind),['bird','dog','raccoon','butterfly'])
assert.equal(points[1].x,7)
assert.ok(draw.some(a=>actors.pipWild.wings.includes(a[0])))
assert.ok(!draw.some(a=>actors.cats.some(c=>Object.values(c).includes(a[0]))),
 'No pet cat meshes spawn in the outdoor encounter scene')
assert.ok(draw.every(a=>a[0]&&a.slice(1).every(Number.isFinite)))
ctx.s.weather=3
assert.ok(!targets(ctx).some(p=>p.kind==='butterfly'))
assert.ok(!targets({...ctx,blocked:()=>true}).some(p=>p.kind==='cat'))
const unit=id=>({x:7,z:9,a:0,y:.075,profile:{id,name:'Jade',flying:true,
 personality:{curiosity:.7,affection:.4,independence:.5}},loc:{}})
function watch(subject,extra={},id=11){
 const u=unit(id),c={...ctx,...extra,t:0,units:[u,...(extra.units||[])],targets:subject?[subject]:[]}
 const labels=new Set()
 let active=0
 for(let i=0;i<320;i++){
  c.t+=c.dt
  const intent=surprise(c,u)
  if(intent){
   labels.add(intent.label);active++
   assert.equal(surprise(c,{...u,inside:true}),null)
   assert.equal(surprise(c,{...u,charging:true}),null)
  }
  const loc=step(c,u,intent)
  assert.ok([loc.x,loc.y,loc.z,loc.a].every(Number.isFinite))
 }
 assert.ok(active<115,'stays for a brief visit')
 return [...labels].join()
}
for(const p of points)assert.ok(watch({...p,x:8,z:9}).includes(p.kind==='bird'?'crow':p.kind))
assert.match(watch({x:8,z:9,kind:'musician',key:'music0'}),/musician/)
const shore={s,d:0,t:0,pos:{x:-67,z:-40},units:[],targets:[{x:-103,z:-41,key:'sailing',kind:'ferry'}]}
const quay={...unit(33),x:-67,z:-40}
surprise(shore,quay)
shore.t=8
const sendoff=surprise(shore,quay)
assert.equal(sendoff.x,quay.x)
assert.equal(sendoff.lookX,-103)
assert.match(watch(null,{s:{...s,minute:1380,weather:2}}),/northern lights/)
let photos=false,rain=false
for(let i=1;i<15;i++){
 photos||=watch(null,{units:[{...unit(80),x:9.2}]},i).includes('portrait')
 rain||=watch(null,{wet:.85},i).includes('reflections')
}
assert.ok(photos&&rain)
assert.ok(draw.some(p=>p[0]===actors.pipWild.flash))
console.log('Pip encounters passed · indoor-only pets, dogs, birds, raccoons, butterflies, portraits, light and rain')
