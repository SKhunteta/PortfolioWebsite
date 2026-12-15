import assert from 'node:assert/strict'
import {act,count,ids,render,sync} from '../public/after-the-rain/machineHistory.js'
import {byId} from '../public/after-the-rain/chanceArchive.js'

const s={longwater:{chance:{found:['wire','plates']}}}
const m={history:[]}
const ctx={s,m,btn:(id,label)=>'<button data-id="'+id+'">'+label+'</button>'}
assert.equal(count(m),0)
assert.equal(act(ctx,'school'),false)
assert.equal(sync(s,m),true)
assert.deepEqual(m.history,['plates'])
assert.equal(sync(s,m),false)
assert.match(render(ctx),/No. 2 hoist/)
assert.equal(act(ctx,'plates'),true)
assert.match(render(ctx),/Pip among the miners/)
assert.equal(act(ctx,'index'),true)
for(const id of ids){
 assert.ok(byId[id])
 assert.equal(act({...ctx,place:id},id),true)
 assert.match(render(ctx),/Back to the evidence/)
 assert.equal(act(ctx,'index'),true)
}
assert.equal(count(m),6)
assert.equal(act(ctx,'__proto__'),false)
m.history=['plates','plates','<script>']
m.historyPage='<script>'
assert.equal(count(m),1)
assert.doesNotMatch(render(ctx),/<script>/)
sync(s,m)
assert.deepEqual(m.history,['plates'])
assert.deepEqual(s.longwater.chance.found,['wire','plates'])
console.log('First Machine evidence passed')
