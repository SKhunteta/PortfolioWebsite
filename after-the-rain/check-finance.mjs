import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import {newFinance,restoreFinance,advanceIncome,closingForecast,settleFinance,
 projectQuote,issueBond,repayAll,debt,payback} from '../public/after-the-rain/finance.js'

const city=()=>({day:0,cash:2000,finance:newFinance()})
const s=city(),b={income:9}
for(const end of [360,720,1080]){
 assert.equal(advanceIncome(s,end-1,end,b),2.25)
 assert.equal(advanceIncome(s,0,end,b),0)
}
assert.equal(s.cash,2006.75)
assert.equal(closingForecast(s,{income:5}).net,-1.75)
s.day++
settleFinance(s,{income:5})
assert.equal(s.cash,2005)
assert.deepEqual(s.finance,newFinance())
assert.equal(advanceIncome(s,0,1080,{income:-100}),0)
const before={receipts:80,upkeep:50,services:22}
assert.deepEqual(payback(before,{...before,receipts:85,services:25},101),{days:51,change:2})
assert.equal(payback(before,before,101).days,null)

const loan=city(),q=projectQuote(loan,1001,true)
assert.equal(q.now,200.2)
assert.equal(q.full,1041.04)
loan.finance.loans.push(q.loan)
assert.equal(issueBond(loan,1000),true)
assert.equal(issueBond(loan,250),false)
assert.equal(loan.cash,3000)
assert.equal(repayAll({...loan,cash:1}),false)
for(let i=1;i<=120;i++){
 const projection=closingForecast(loan,{income:0})
 loan.day++
 assert.equal(settleFinance(loan,{income:0}),projection.paid)
 assert.equal(loan.finance.loans.length,i<90?2:i<120?1:0)
}
assert.equal(Math.round(loan.cash*1000),1079160)
assert.equal(debt(loan).balance,0)
const broke=city()
issueBond(broke,250)
broke.cash=1
broke.day++
settleFinance(broke,{income:0})
assert.equal(broke.cash,0)
assert.equal(debt(broke).overdue,1.25)
assert.ok(projectQuote(broke,80,true).blocked)
assert.equal(issueBond(broke,250),false)
broke.day++
assert.equal(settleFinance(broke,{income:4}),3.5)
assert.ok(issueBond(broke,500))
broke.cash=1000
assert.ok(repayAll(broke))
assert.equal(broke.cash,194.5)
assert.throws(()=>restoreFinance({...city(),finance:{...newFinance(),loans:[{}]}}))

const query=document.querySelector,panel=query('#panel'),card=query('#projectFunding'),warning=query('#paybackWarning')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:k==='#projectFunding'?card:k==='#paybackWarning'?warning:query(k)
let input
document.addEventListener=(event,fn)=>{if(event==='input')input=fn}
const api=`
 export {state,save,saveKey,parseCity,editor,price,simulate,action,submit,startLot,plotInput,plotAction,undoLocal,parcels,survey}
 export function visit(id){town=id;build()}
`
const g=await loadGame(api)
assert.equal(g.state.cash,2000)
g.action('economy')
assert.match(panel.innerHTML,/Municipal bonds & repayments/)
g.action('bondIssue-250')
assert.equal(g.state.cash,2000)
g.action('bondReview-250')
g.action('bondIssue-250')
g.action('bondIssue-250')
assert.equal(g.state.cash,2250)
g.action('close')
g.editor(2)
input({target:{id:'style',value:'1'}})
input({target:{id:'h',value:'24'}})
g.action('fundLoan')
assert.match(card.innerHTML,/20% now/)
assert.match(warning.textContent,/payback.*90 days/i)
const quote=projectQuote(g.state,g.price().cost,true)
assert.equal(g.state.finance.loans.length,1)
g.submit()
if(!g.state.jobs.length)g.action('hProceed')
assert.equal(g.state.jobs.length,1)
assert.equal(g.state.cash,2250-quote.now)
assert.equal(g.state.finance.loans.length,2)
g.simulate(60)
g.visit(2)
g.startLot({x:125,z:10})
g.plotInput('style',7)
g.action('fundLoan')
assert.match(card.innerHTML,/5% fee/)
const cash=g.state.cash
g.plotAction('apply')
assert.equal(g.parcels.length,1)
assert.equal(g.state.finance.loans.length,3)
g.undoLocal()
assert.equal(g.parcels.length,0)
assert.equal(g.state.finance.loans.length,2)
assert.ok(Math.abs(g.state.cash-cash)<.00001)
g.save()
const original=g.parseCity(storage.get(g.saveKey))
assert.equal(original.finance.through,3)
const restored=await loadGame(api+' // reload')
assert.deepEqual(restored.state.finance,original.finance)
restored.state.minute=1079
restored.simulate(.1,1,1080)
assert.equal(restored.state.cash,original.cash)
for(const oldCash of [0,6000]){
 const old=structuredClone(original)
 delete old.finance
 old.cash=oldCash
 old.lots[2].customName='City Lights'
 storage.set(g.saveKey,JSON.stringify(old))
 const upgraded=await loadGame(api+' // old '+oldCash)
 assert.equal(upgraded.state.cash,2000)
 assert.equal(upgraded.state.lots[2].customName,'City Lights')
 assert.deepEqual(upgraded.parseCity(storage.get(g.saveKey)).finance,newFinance())
 upgraded.state.cash=425.5
 upgraded.save()
 const next=await loadGame(api+' // reloaded '+oldCash)
 assert.equal(next.state.cash,425.5)
}
console.log('Treasury reset, installments, repayments, limits, payback, bonds and both building desks passed')
