import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'

// Reuse the existing journey bar when the countdown or view changes.
const view={},pace={dataset:{}},track={style:{}},label={}
const existing={querySelector:key=>({'small':label,'button':pace,'.distance div':track,'[data-act=view]':view})[key]}
const query=document.querySelector
document.querySelector=k=>k==='#near .journey'?existing:query(k)
const g=await loadGame(`
 export {action,status,roadTrip,marineAction,journeyStep,town}
 export function board(){
  travelTo=5;action('fastTravel')
  marineAction({op:'sail',from:5,to:6})
  roadTrip.wait=47
 }
`)
g.board()
g.status()
assert.equal(view.textContent,'Deck')
assert.match(label.textContent,/47 s/)
g.journeyStep(1)
g.status()
assert.match(label.textContent,/46 s/)
g.action('view')
g.status()
assert.equal(view.textContent,'Follow')
g.action('depart')
g.status()
assert.equal(pace.dataset.act,'pace')
g.action('view')
g.status()
assert.equal(view.textContent,'Deck')
g.action('skip')
g.journeyStep(.1)
for(let i=0;i<500&&g.town!==6;i++)await new Promise(r=>setTimeout(r,20))
g.journeyStep(.1)
assert.equal(g.town,6)
assert.equal(g.roadTrip,null)
console.log('Port Ellis to Bellhaven countdown, deck, follow and arrival passed')
