import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const query=document.querySelector,guide=query('#guide')
document.querySelector=k=>k==='#guide'?guide:k==='#buildingName'?null:query(k)
const g=await loadGame(`
 export {action,lesson,tutorial,state,save,saveKey,draft,panel,town,explorePlace}
`)
const escape=()=>onkeydown({code:'Escape',key:'Escape',target:{matches:()=>false}})
const original=g.state
original.cash=1734
const site=structuredClone(original.lots[2])
for(let step=0;step<7;step++){
 g.action('lesson')
 assert.notEqual(g.state,original)
 assert.equal(guide.hidden,false)
 g.lesson(step)
 g.state.cash=100
 g.state.lots[2].h=12
 g.save()
 assert.equal(JSON.parse(storage.get(g.saveKey)).cash,1734)
 if(step%2)g.action('endlesson')
 else escape()
 assert.equal(g.tutorial,null)
 assert.equal(guide.hidden,true)
 assert.equal(g.state,original)
 assert.equal(g.state.cash,1734)
 assert.deepEqual(g.state.lots[2],site)
}
g.action('lesson')
g.action('guidesite')
g.action('guidecedar')
assert.equal(g.draft.h,5)
escape()
assert.equal(g.panel,'')
assert.equal(g.draft,null)
assert.equal(g.state,original)
assert.deepEqual(g.state.lots[2],site)
g.explorePlace(5)
g.action('lesson')
assert.equal(g.town,0)
g.action('guidesite')
g.action('guidecedar')
assert.equal(g.draft.h,5)
assert.equal(g.tutorial.step,3)
escape()
assert.equal(g.town,5)
assert.equal(g.state,original)
assert.equal(g.state.location,5)
assert.equal(g.draft,null)
console.log('Practice exits restore the original city at all steps and discard unfinished drafts')
