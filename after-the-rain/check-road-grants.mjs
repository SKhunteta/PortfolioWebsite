import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

let input
document.addEventListener=(name,fn)=>{if(name==='input')input=fn}
const query=document.querySelector,forecast=query('#forecast')
document.querySelector=k=>k==='#forecast'?forecast:k==='#buildingName'?null:query(k)
const game=await loadGame('export {state,action,editor,submit,draft,simulate,survey,metrics,closePanel,saveKey,parseCity}')
const s=game.state
game.editor(2)
Object.assign(game.draft,{style:4,trees:3,light:true})
game.submit()
game.simulate(6)
game.action('transit')
assert.deepEqual(s.awards,['Alderton Quay'])
assert.equal(s.transit,1)

function preview(){
 game.editor(2)
 game.action('page1')
 input({target:{id:'street',type:'range',value:'4',nextElementSibling:{}}})
}
const before=game.survey()
preview()
assert.ok(forecast.innerHTML.includes('Walk &nbsp; '+before.walk+' → '+(before.walk+7)))
assert.deepEqual(game.survey(),before,'The draft must not affect the live ledger')
const cash=s.cash
game.simulate(.1,1,1440)
game.closePanel()
assert.equal(s.day,1)
assert.equal(s.street,5)
assert.equal(s.cash,cash+before.income)
assert.deepEqual(s.awards,['Alderton Quay'])
assert.deepEqual(game.metrics,game.survey())
const saved=()=>game.parseCity(storage.get(game.saveKey))
assert.deepEqual(saved().awards,s.awards)
assert.equal(saved().street,5)

preview()
game.action('road')
assert.equal(s.street,4)
assert.deepEqual(s.awards,['Alderton Quay','A long way home'])
assert.equal(s.cash,cash+before.income-90+410)
assert.equal(saved().street,4)
assert.deepEqual(saved().awards,s.awards)
console.log('Street previews remain visual until roadworks are paid for, including at midnight')
