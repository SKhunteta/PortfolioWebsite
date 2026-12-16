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
const input=target=>desk.oninput({target,stopPropagation(){}})
const city={index:0,coords:[],lots:[p]}

start(city)
node('[type=range]').value=5
press({tool:'finish'})
action('ideas')
await Promise.resolve()
assert.deepEqual(preview.plan,p.plan,'Browsing starter ideas leaves the plan intact')
press({preset:'village'})
action('undo')
await Promise.resolve()
assert.deepEqual(preview.plan,p.plan)
action('redo')
action('undo')
press({mat:'2'})
press({cell:'0'})
await Promise.resolve()
assert.equal(preview.plan.cells[0][1],2)
assert.equal(preview.plan.cells[0][0],3,'Undoing a starter must restore Reclad, not paint a new height')
action('undo')
press({tool:'build'})

action('layers')
action('copyFloor')
action('addFloor')
assert.ok(node('[data-do="use"]').disabled)
assert.ok(node('[data-do="save"]').disabled)
press({tab:'street'})
assert.equal(node('.streetPage').hidden,false)
assert.ok(node('[data-do="use"]').disabled,'Changing tabs must not bypass empty floor validation')
press({tab:'draw'})
press({cell:'2'})
assert.ok(!node('[data-do="use"]').disabled)
action('deleteFloor')
press({tool:'cut'})
const cut=node('.cutThrough select')
cut.value='0'
change(cut)
press({tool:'finish'})
press({tool:'cut'})
assert.equal(+cut.value,3,'Returning to Erase displays its reset range')
press({cell:'3'})
await Promise.resolve()
assert.deepEqual(preview.plan.layers.map(l=>l.cells[3]),[1,1,1,0])
action('undo')
cut.value='0'
change(cut)
press({tool:'cut'}) // Tapping an already selected tool keeps the displayed range.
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
const angle={dataset:{adjust:'angle'},value:'15'}
// Chromium omits change when the slider returns to its initial value.
input(angle)
input({...angle,value:'0'})
desk.onpointerup()
change({dataset:{field:'shape'},value:'curve'})
input(angle)
change(angle)
action('undo')
await Promise.resolve()
assert.equal(preview.plan.layers[3].shape,'curve','A cancelled drag cannot absorb the next edit')
assert.equal(preview.plan.layers[3].angle,0)
action('redo')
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

// Bad records must not mask a valid blueprint or make an invalid design usable.
const key='atr.sketchbook.1'
const [saved]=JSON.parse(storage.get(key))
storage.set(key,JSON.stringify([null,{...saved,h:2},saved]))
start(city)
node('.saved').value='0'
action('load')
await Promise.resolve()
assert.deepEqual(preview.plan,saved.plan)
press({tab:'street'})
action('undo')
assert.ok(node('.streetPage').hidden)
assert.ok(!node('.drawingPage').hidden)
action('redo')
action('blank')
assert.ok(node('[data-do="use"]').disabled)
action('undo')
action('use')
assert.deepEqual(result.plan,saved.plan,'Loaded plans survive tab changes and undo')

start(null)
assert.ok(node('.layerIntro').hidden)
node('.saved').value='0'
action('load')
assert.match(node('[role=status]').textContent,/Alderton/)
action('use')
assert.deepEqual(result.plan,p.plan)

const linked=structuredClone(saved.plan)
linked.link={target:1,level:4,style:0}
const site={...p,h:4,plan:linked}
const adjacent={index:0,lots:[site,site],coords:[15,-15].map(z=>({x:19,z,angle:-Math.PI/2}))}
openDesk(site,{siteContext:adjacent,frame(){},preview(){},finish(){}})
assert.ok(!node('[data-do="use"]').disabled)
action('deleteFloor')
await Promise.resolve()
assert.ok(node('[data-do="use"]').disabled)
assert.match(node('.live').textContent,/Skywalk/)
assert.ok(!node('[data-do="save"]').disabled)
node('[type=text]').value='Short tower'
action('save')
const portable=JSON.parse(storage.get(key))[0]
assert.equal(portable.h,3)
assert.equal(portable.plan.link,undefined)
assert.ok(validPlan(portable.plan,portable.h,false,p))
action('undo')
assert.ok(!node('[data-do="use"]').disabled)
action('cancel')

// A zero-degree twist must not consume an undo step. Changing the
// rotation by five degrees is one undoable edit and the stack is another.
start(city)
action('layers')
press({tab:'form'})
assert.ok(node('[data-do="repeatTurn"]').disabled)
assert.match(node('#twistHint').textContent,/rotation first/)
action('repeatTurn')
action('nextDegree')
assert.ok(!node('[data-do="repeatTurn"]').disabled)
action('repeatTurn')
await Promise.resolve()
assert.deepEqual(preview.plan.layers.map(l=>l.angle),[0,5,10])
assert.ok(node('[data-do="repeatTurn"]').disabled)
action('undo')
await Promise.resolve()
assert.deepEqual(preview.plan.layers.map(l=>l.angle),[0,0,5])
action('backDegree')
input({...angle,value:'361'})
assert.match(node('#twistHint').textContent,/between/)
desk.onfocusout({target:angle})
assert.equal(angle.value,0)
action('cancel')
console.log('Layer desk, precise rotation, history, starter browsing and regional blueprint restrictions passed')
