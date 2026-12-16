import assert from 'node:assert/strict'
import {loadGame,storage} from './headless-game.mjs'
import * as story from '../public/after-the-rain/firstMachine.js'
import * as region from '../public/after-the-rain/machineRegion.js'
import * as contact from '../public/after-the-rain/machineContact.js'
import * as wider from '../public/after-the-rain/machineWider.js'
import * as policy from '../public/after-the-rain/machinePolicy.js'
const g=await loadGame('export {state,action,save,restoreCity,explorePlace,pos,town,nearby,machineLinks}')
const s=g.state
const start=s.cash
delete s.firstMachine
g.restoreCity(s)
const m=s.firstMachine
assert.equal(m.enabled,false)
assert.equal(g.machineLinks('stacks'),'')
assert.equal(story.daily(s),'')
assert.equal(s.cash,start)
s.longwater.chance.found.push('plates','school')
m.enabled=true
assert.ok(story.located(story.restore(structuredClone(s))))
assert.equal(story.located(m),false)
function visit(town,key){
 if(g.town!==town)g.explorePlace(town)
 g.action('walk-'+key)
 const near=g.nearby(g.town,g.pos.x,g.pos.z)?.key
 assert.equal(near,key)
 return {s,m,near,town:g.town,met:story.met(m)}
}
for(const [d,key,i] of [[0,'stacks',1],[5,'wings',2],[4,'iceprint',1],[7,'light',0],[6,'lift',2]]){
 const ctx=visit(d,key)
 assert.match(g.machineLinks(key),/machineRegion/)
 assert.ok(region.act(ctx,'read-'+key))
 assert.ok(region.act(ctx,'solve-'+key+'-'+i))
 assert.equal(story.located(m),region.count(m)>=2)
}
assert.equal(s.cash,start)
m.access=m.heart=true
m.mine.visited.push('heart')
for(const id of ['wake','echo','join'])assert.ok(contact.act({s,m,unmuted:false},id))
assert.equal(story.met(m),true)
for(const [d,key] of [[2,'berry'],[4,'iceprint'],[5,'salt']]){
 const ctx=visit(d,key)
 assert.match(g.machineLinks(key),/machineWider/)
 assert.ok(wider.act(ctx,'trace-'+key))
}
const ctx={s,m,met:true}
assert.ok(wider.act(ctx,'join'))
assert.ok(policy.act(ctx,'askmuseum'))
assert.equal(s.cash,start)
assert.ok(policy.act(ctx,'setmuseum'))
assert.ok(g.save())
const saved=JSON.parse(storage.get('atr.alderton.1'))
g.restoreCity(saved)
const after=saved.firstMachine
assert.equal(story.met(after),true)
assert.equal(after.policy.active,'museum')
assert.equal(after.wider.joined,true)
assert.equal(region.count(after),5)
assert.equal(after.history.length,2)
after.enabled=false
const cash=saved.cash
saved.day++
story.daily(saved)
assert.equal(saved.cash,cash)
assert.deepEqual(policy.hire(saved,5),[0])
after.enabled=true
assert.ok(policy.hire(saved,5)[0]>0)
after.mine.visited=[]
assert.equal(story.met(story.restore(saved)),false)
assert.equal(saved.firstMachine.policy.active,'')
console.log('First Machine in-game walks, city restore, pause and charter OK')
