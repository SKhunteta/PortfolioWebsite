import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'

const query=document.querySelector,panel=query('#panel')
document.querySelector=k=>k==='#buildingName'?null:k==='#panel'?panel:query(k)
const api=`
 export {state,editor,draft,price,submit,simulate,advanceDays,action,save,saveKey,available}
 export function team(name){preferred=name;page=2;show()}
`
const g=await loadGame(api),s=g.state
const initial=s.trust
s.cash=9000
// Compare quotes on the same parcel before sending the work to a crew.
g.editor(2)
Object.assign(g.draft,{style:0,h:2,layout:1,trees:2})
const personal=g.price()
g.team('Pip')
const pip=g.price()
g.team('Robotics')
const bureau=g.price()
assert.ok(bureau.cost<pip.cost&&pip.cost<personal.cost)
assert.ok(bureau.seconds<pip.seconds&&pip.seconds<personal.seconds)
assert.match(panel.innerHTML,/Uses one robotics crew/)
assert.doesNotMatch(panel.innerHTML,/id="credit"/)
g.submit()
assert.equal(g.available(),s.fleet-1)
g.simulate(bureau.seconds)
assert.equal(g.available(),s.fleet)
assert.equal(s.lots[2].author,'Robotics bureau')
assert.equal(s.lots[2].value,5)
assert.equal(s.trust,initial)
for(const name of ['Pip','Self','Studio','Artist']){
 g.editor(2)
 g.draft.light=!g.draft.light
 g.team(name)
 const q=g.price()
 g.submit()
 g.simulate(q.seconds)
 assert.equal(s.lots[2].original,name)
 assert.equal(s.lots[2].value,5)
 assert.equal(s.trust,initial)
}
s.fleet=3
s.tier=3
g.action('delegate')
assert.equal(s.jobs.length,3)
for(const {p} of s.jobs){
 assert.equal(p.original,'Robotics')
 assert.equal(p.value,5)
 assert.ok(!('risk' in p))
}

// Load a pre-change city with disclosed, hidden, exposed and delegated designs.
Object.assign(s.lots[0],{author:'Autonomous works',original:'Pip',value:7,risk:0,age:10})
Object.assign(s.lots[1],{author:'Vale Studio',original:'Robotics',value:4,risk:3,age:10,exposed:true})
Object.assign(s.jobs[0].p,{author:'Atelier of the Sound',original:'Pip',value:12,risk:4})
Object.assign(s.jobs[1].p,{author:'Autonomous works',original:'Self',value:2,risk:0})
Object.assign(s.previous.p,{author:'Unsigned',original:'Robotics',value:-8,risk:2,exposed:true})
const site=s.jobs[0].i
assert.ok(g.save()&&storage.has(g.saveKey))
const restored=await loadGame(api+' // reload'),city=restored.state
assert.equal(city.trust,s.trust)
assert.equal(city.lots[0].value,11)
assert.equal(city.lots[1].value,11)
assert.equal(city.previous.p.value,5)
assert.equal(city.jobs[1].p.original,'Robotics')
for(const p of [...city.lots,...city.jobs.map(j=>j.p),city.previous.p]){
 assert.ok(!('risk' in p||'exposed' in p))
}
restored.simulate(15)
assert.equal(city.lots[site].author,'Pip')
assert.equal(city.lots[site].value,5)
restored.advanceDays(6)
assert.equal(city.lots[site].value,11)
assert.equal(city.scandal,0)
assert.ok(restored.save())
const again=await loadGame(api+' // second reload')
assert.equal(again.state.lots[site].value,11)
console.log('Design team parity, crew use, delegation, legacy scores and pending projects passed')
