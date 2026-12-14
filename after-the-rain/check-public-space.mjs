import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const g=await loadGame(`
 export {state,parcels,startLot,plotAction,plotInput,undoLocal,parseCity,saveKey,restoreCity,editor,draft,submit,simulate}
 export function visit(id){town=id;build()}
`)
const query=document.querySelector,remove=query('button'),apply=query('button')
document.querySelector=k=>k==='#buildingName'?null:k==='[data-act="lot-remove"]'?remove:k==='[data-act="lot-apply"]'?apply:query(k)
const s=g.state,initial=s.trust
// The same rule applies to the city architect's desk and free placement.
for(const style of [4,5,6]){
 g.editor(2)
 Object.assign(g.draft,{style,trees:0,light:false})
 g.submit()
 g.simulate(6)
 assert.equal(s.lots[2].style,style)
 assert.equal(s.trust,initial+(style===6?0:2))
}
g.visit(2)
for(let n=0;n<3;n++){
 g.startLot({x:125,z:10})
 g.plotInput('style',4)
 for(const [k,v] of Object.entries({w:5,d:5,trees:0,light:false}))g.plotInput(k,v)
 g.plotAction('apply')
 assert.equal(s.trust,initial+2)
 g.startLot(null,0)
 g.plotAction('remove')
 assert.match(remove.textContent,/Confirm removal · −2 trust/)
 assert.equal(s.trust,initial+2)
 g.plotAction('remove')
 assert.equal(g.parcels.length,0)
 assert.equal(s.trust,initial)
}
const copy=g.parseCity(storage.get(g.saveKey))
g.restoreCity(copy)
assert.equal(copy.trust,initial)
assert.equal(copy.region.plots[2].length,0)
g.undoLocal()
assert.equal(g.parcels[0].style,4)
assert.equal(s.trust,initial+2)
g.startLot(null,0)
g.plotInput('style',6)
assert.match(apply.textContent,/−2 trust/)
g.plotAction('apply')
assert.equal(g.parcels[0].style,6)
assert.equal(s.trust,initial)
g.undoLocal()
assert.equal(s.trust,initial+2)
console.log('Park and plaza trust balances across construction, conversion, removal, save and undo')
