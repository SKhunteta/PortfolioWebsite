import assert from 'node:assert/strict'
import {act,count,render,restore,kit,draw} from '../public/after-the-rain/machineWider.js'
import {byWalk} from '../public/after-the-rain/sound.js'
import {nearby} from '../public/after-the-rain/fieldBook.js'

const visits=[['salt',5,0,2,370],['berry',2,3,0,720],['iceprint',4,6,2,720]]
const m={enabled:true,wider:restore(null)}
const s={firstMachine:m,day:0,weather:1,minute:390,sound:{view:0}}
const ctx={m,s,town:5,near:'salt',met:false,btn:(id,label)=>'<button id="'+id+'">'+label+'</button>',walk:key=>'walk-'+key}
assert.equal(render(ctx),'')
assert.equal(act(ctx,'trace-salt'),false)
ctx.met=true
m.enabled=false
assert.equal(render(ctx),'')
assert.equal(act(ctx,'trace-salt'),false)
m.enabled=true
assert.equal(act(ctx,'join'),false)
assert.equal(act(ctx,'trace-berry'),false)
assert.deepEqual(restore({found:['salt','salt','fake'],live:['salt','berry'],joined:true}),{found:['salt'],live:['salt'],joined:false})

let mesh=0
const models=kit({box(){},ball(){},end:()=>++mesh})
assert.equal(mesh,5)
for(const [key,town] of visits){
 const p=byWalk[key]
 assert.equal(p.d,town)
 // The standard field walk lands 2.5 m back unless a collision puts us on the mark.
 assert.equal(nearby(town,p.x-2.5*Math.sin(p.yaw),p.z+2.5*Math.cos(p.yaw)).key,key)
 assert.equal(nearby(town,p.x,p.z).key,key)
 const action='trace-'+key
 Object.assign(ctx,{town,near:null})
 assert.ok(render(ctx).includes('walk-'+key))
 assert.equal(act(ctx,action),false)
 ctx.near=key
 assert.ok(render(ctx).includes(action))
 assert.equal(act(ctx,action),true)
 assert.equal(act(ctx,action),false)
 m.wider=restore(JSON.parse(JSON.stringify(m.wider)))
}
assert.equal(count(m),3)
assert.equal(m.wider.live.length,0)
assert.equal(act(ctx,'join'),true)
assert.equal(act(ctx,'join'),false)
assert.match(render(ctx),/fourth mark/)
for(const [key,town,view,weather,minute] of visits){
 Object.assign(ctx,{town,near:key})
 Object.assign(s,{sound:{view},weather,minute})
 const p=byWalk[key],meshes=[]
 draw(models,s,town,p,.25,(...args)=>meshes.push(args))
 assert.equal(meshes.length,2)
 assert.equal(meshes[1][0],models.lamps[1])
 assert.ok(meshes.flat().every(Number.isFinite))
 assert.match(render(ctx),/lights are pulsing/)
 assert.equal(act(ctx,'trace-'+key),true)
 assert.equal(act(ctx,'trace-'+key),false)
 m.wider=restore(JSON.parse(JSON.stringify(m.wider)))
 assert.equal(m.wider.joined,true)
}
assert.equal(m.wider.live.length,3)
assert.match(render(ctx),/fourth click/)
m.enabled=false
draw(models,s,4,byWalk.iceprint,.25,()=>assert.fail('Hidden sites must disappear on opt-out'))
console.log('Wider mystery · walk pins, remote guards, rare conditions, overlays, save recovery and world meshes passed')
