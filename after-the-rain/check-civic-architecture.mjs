import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {facility,facilities,civicFloors} from '../public/after-the-rain/communitySites.js'
import {localDay} from '../public/after-the-rain/community.js'
import {preset,restore,priceOf} from '../public/after-the-rain/plots.js'
import {makePlan,validPlan} from '../public/after-the-rain/architecture.js'
import {matchesSite} from '../public/after-the-rain/commission.js'
import {encodeCity,decodeCity} from '../public/after-the-rain/save.js'

// Support the desk's DOM controls while exercising its real click handlers.
const query=document.querySelector,element=document.createElement
document.querySelector=k=>k==='#buildingName'?null:query(k)
let desk
document.body.append=()=>{}
globalThis.cancelAnimationFrame=()=>{}
document.createElement=type=>{
 const el=element()
 if(type!=='dialog')return el
 const nodes=new Map()
 desk=Object.assign(el,{
  showModal(){},close(){},remove(){},
  querySelector(key){
   if(!nodes.has(key))nodes.set(key,Object.assign(element(),{replaceChildren(){},remove(){}}))
   return nodes.get(key)
  },
  querySelectorAll:()=>Array.from({length:36},()=>element()),
  press(dataset){this.onclick({stopPropagation(){},target:{closest:()=>({dataset})},detail:0})}
 })
 return desk
}
const g=await loadGame(`
 export {state,coords,draft,editor,sketch,submit,simulate,validCity,restoreCity,communityAction,selected}
`)
const s=g.state
g.communityAction('0')
g.communityAction('build1')
const i=g.selected
g.draft.customName='Cedar Elementary'
g.sketch()
await Promise.resolve()
assert.equal(g.draft.h,1)
assert.equal(g.draft.style,11)
assert.ok(desk.querySelector('.live').textContent.includes('160 places'))
desk.press({tool:'finish'})
desk.press({mat:'3'})
desk.press({cell:'3'})
desk.press({do:'use'})
assert.deepEqual(g.draft.plan.cells[3],[1,3,0,0])
assert.equal(storage.get('atr.architect.tool.1'),'finish')
g.sketch()
assert.match(desk.querySelector('.how').textContent,/keeping their height/)
desk.press({tool:'build'})
desk.querySelector('[type=range]').value=4
desk.press({cell:'0'})
desk.press({do:'use'})
const expected=structuredClone(g.draft.plan)
assert.deepEqual(expected.cells[0],[4,1,0,0])
assert.deepEqual(expected.cells[3],[1,3,0,0])
g.submit()
assert.equal(s.jobs[0].p.style,11)
assert.ok(g.validCity(decodeCity(encodeCity(s))))
g.simulate(7)
assert.ok(localDay(s,0,g.coords).campuses.some(p=>p.i===i))
const saved=decodeCity(encodeCity(s))
assert.ok(g.validCity(saved))
g.restoreCity(saved)
const school=saved.lots[i]
assert.equal(school.customName,'Cedar Elementary')
assert.equal(facility(school,0).seats,160)
assert.deepEqual(school.plan,expected)
assert.ok(!matchesSite(school,{...school,plan:undefined}))
g.editor(i)
g.sketch()
desk.press({do:'blank'})
desk.press({do:'cancel'})
assert.deepEqual(g.draft.plan,expected)
for(const [index,f] of facilities.entries()){
 const p={...preset(17+index),h:civicFloors(f)}
 p.plan=makePlan(p,f)
 assert.deepEqual(restore([p]),[p])
 assert.equal(priceOf(p),f.cost)
 p.plan.cells[0][0]=p.h=8
 assert.ok(priceOf(p)>f.cost)
 assert.deepEqual(restore([p]),[p])
 p.plan.cells[2][0]=0
 assert.ok(!validPlan(p.plan,p.h,f))
 assert.deepEqual(restore([p]),[])
}
console.log('Civic architecture, recladding, tool recall, commissioning and save restoration passed')
