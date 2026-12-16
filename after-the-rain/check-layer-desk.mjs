import assert from 'node:assert/strict'
import {storage} from './headless-game.mjs'
import {openDesk} from '../public/after-the-rain/architectDesk.js'
import {makePlan,validPlan} from '../public/after-the-rain/architecture.js'
import {cellCode} from '../public/after-the-rain/layers.js'

// Exercise the desk's real click, input and change handlers without a renderer.
const element=document.createElement
let desk,preview,result
globalThis.cancelAnimationFrame=()=>{}
globalThis.Option=class {}
document.createElement=type=>{
 if(type!=='dialog')return element()
 const nodes=new Map()
 desk=Object.assign(element(),{
  showModal(){},close(){},remove(){},
  querySelector(key){
   if(!nodes.has(key))nodes.set(key,Object.assign(element(),{replaceChildren(){}}))
   return nodes.get(key)
  },
  querySelectorAll:key=>key==='[data-cell]'?Array.from({length:36},element):[]
 })
 return desk
}
const p={w:17,d:14,h:3,style:0,mat:0}
p.plan=makePlan(p)
const start=siteContext=>openDesk(p,{
 siteContext,frame(){},preview:q=>{preview=q},finish:q=>{result=q}
})
const node=key=>desk.querySelector(key)
const press=dataset=>desk.onclick({target:{closest:()=>({dataset})},detail:0,stopPropagation(){}})
const action=id=>press({do:id})
const change=target=>desk.onchange({target,stopPropagation(){}})
const city={index:0,coords:[],lots:[p]}

start(city)
action('ideas')
await Promise.resolve()
assert.deepEqual(preview.plan,p.plan,'Browsing starter ideas leaves the plan intact')
press({preset:'village'})
action('undo')
await Promise.resolve()
assert.deepEqual(preview.plan,p.plan)

action('layers')
action('copyFloor')
action('addFloor')
assert.ok(node('[data-do="use"]').disabled)
press({cell:'2'})
assert.ok(!node('[data-do="use"]').disabled)
action('deleteFloor')
press({tool:'cut'})
const cut=node('.cutThrough select')
cut.value='0'
change(cut)
press({cell:'3'})
await Promise.resolve()
assert.equal(preview.h,4)
assert.ok(preview.plan.layers.every(l=>!l.cells[3]))
action('undo')
assert.ok(node('[data-do="redo"]').disabled===false)
action('redo')
action('undo')
press({tool:'finish'})
press({mat:'3'})
press({cell:'3'})
press({tab:'form'})
change({dataset:{field:'shape'},value:'curve'})
const angle={dataset:{adjust:'angle'},value:'15'}
desk.oninput({target:angle,stopPropagation(){}})
change(angle)
action('repeatTurn')
node('[type=text]').value='Turning rotunda'
action('save')
action('use')
assert.ok(validPlan(result.plan,4,false,p))
assert.deepEqual(result.plan.layers.map(l=>l.angle),[0,15,30,45])
assert.deepEqual(result.plan.layers.map(l=>l.cells[3]),[1,1,1,cellCode(3,0)])
assert.equal(result.plan.layers[3].shape,'curve')
assert.deepEqual(p.plan,makePlan(p),'Edits must never modify the original')
assert.deepEqual(JSON.parse(storage.get('atr.sketchbook.1'))[0].plan,result.plan)

start(null)
assert.ok(node('.layerIntro').hidden)
node('.saved').value='0'
action('load')
assert.match(node('[role=status]').textContent,/Alderton/)
action('use')
assert.deepEqual(result.plan,p.plan)
console.log('Layer desk, independent floors, history, starter browsing and regional blueprint restrictions passed')
