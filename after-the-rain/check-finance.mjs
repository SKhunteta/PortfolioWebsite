import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {newFinance,restoreFinance,settleFinance,budgetSnapshot,setUnlimited} from '../public/after-the-rain/finance.js'

const old={cash:740,finance:{version:1,advanced:6.75,through:3,loans:[{kind:'bond',principal:250000,paid:100,start:0}]}}
assert.equal(restoreFinance(old),true)
assert.equal(old.cash,Infinity)
assert.equal(budgetSnapshot(old).cash,740)
setUnlimited(old,false)
assert.equal(restoreFinance(old),false)
settleFinance(old,{income:10})
assert.equal(old.cash,743.25)
assert.deepEqual(old.finance,newFinance(false))
settleFinance(old,{income:-750})
assert.equal(old.cash,0)
assert.throws(()=>restoreFinance({finance:{version:2,unlimited:'no',credited:0}}))

const query=document.querySelector,panel=query('#panel'),card=query('#projectFunding')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:k==='#projectFunding'?card:query(k)
panel.querySelector=()=>null
let input
document.addEventListener=(event,fn)=>{if(event==='input')input=fn}
const api=`
 export {state,save,saveKey,parseCity,validCity,editor,price,simulate,action,submit,startLot,plotInput,plotAction,undoLocal,parcels,survey,advanceDays,spend}
 export function visit(id){town=id;build()}
`
const g=await loadGame(api)
assert.equal(g.state.cash,2000)
g.action('economy')
assert.match(panel.innerHTML,/City budget/)
assert.doesNotMatch(panel.innerHTML,/bond|payback|loan|repayment/i)
g.action('close')
for(const end of [360,720,1080]){
 g.state.minute=end-1
 g.simulate(.1,1,end)
 assert.equal(g.state.cash,2000)
}
g.action("firstSite")
g.action("proposal-0")
assert.match(panel.innerHTML,/Customize/)
assert.match(card.innerHTML,/26<\/b>/)
g.action("yardCancel")
assert.equal(g.state.cash,2000)
g.action("proposal-0")
g.action("yardCustomize")
assert.match(panel.innerHTML,/Cladding/)
g.action("resetDraft")
g.editor(2)
input({target:{id:'style',value:'1'}})
input({target:{id:'h',value:'24'}})
assert.match(card.innerHTML,/Remaining funds/)
assert.match(card.innerHTML,/New homes/)
assert.doesNotMatch(card.innerHTML,/payback|bond|loan/i)
const cost=g.price().cost
g.submit()
if(!g.state.jobs.length)g.action('hProceed')
assert.equal(g.state.jobs.length,1)
assert.equal(g.state.cash,2000-cost)
g.simulate(60)
g.visit(2)
g.startLot({x:125,z:10})
g.plotInput('style',7)
assert.match(card.innerHTML,/Construction cost/)
const cash=g.state.cash
g.plotAction('apply')
assert.equal(g.parcels.length,1)
assert.ok(g.state.cash<cash)
g.undoLocal()
assert.equal(g.parcels.length,0)
assert.ok(Math.abs(g.state.cash-cash)<.00001)
g.action('economy')
g.action('unlimitedBudget')
assert.equal(g.state.finance.unlimited,true)
assert.equal(g.spend(9999999),true)
g.advanceDays(2)
assert.equal(budgetSnapshot(g.state).cash,cash)
assert.ok(g.save())
const original=g.parseCity(storage.get(g.saveKey))
assert.ok(g.validCity(original))
assert.equal(original.cash,cash)
const restored=await loadGame(api+' // reload')
assert.equal(restored.state.cash,Infinity)
restored.action('economy')
restored.action('unlimitedBudget')
assert.equal(restored.state.cash,cash)
assert.equal(restored.spend(cash+1),false)
for(const oldCash of [0,6000]){
 const legacy=structuredClone(original)
 delete legacy.finance
 legacy.cash=oldCash
 legacy.lots[2].customName='City Lights'
 storage.set(g.saveKey,JSON.stringify(legacy))
 const upgraded=await loadGame(api+' // old '+oldCash)
 assert.equal(upgraded.state.cash,Infinity)
 assert.equal(budgetSnapshot(upgraded.state).cash,oldCash)
 assert.equal(upgraded.state.lots[2].customName,'City Lights')
 assert.deepEqual(upgraded.parseCity(storage.get(g.saveKey)).finance,newFinance())
}
console.log('Midnight earnings, migration, both design previews, undo and unlimited budgets passed')
