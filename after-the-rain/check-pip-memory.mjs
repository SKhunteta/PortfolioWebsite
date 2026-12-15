import assert from 'node:assert/strict'
import * as memory from '../public/after-the-rain/pipMemory.js'
import {decodeCity,encodeCity} from '../public/after-the-rain/save.js'

const s={day:0,location:0,lots:[{}],gifts:[],region:{rail:[true,true,false,false,false,false],plots:Array.from({length:8},()=>[])}}
memory.restore(s)
assert.match(memory.panel(s,0),/Meet someone/)
const old={customName:'Rain &amp; Shine',style:0,h:5}
const next={customName:'Petal',style:4,original:'Pip'}
memory.project(s,0,old,next,'Quay','Brick lofts','Public park')
old.customName='Other'
assert.match(memory.site(s,0),/Petal used to be Rain &amp; Shine/)
assert.match(memory.site(s,0),/Brick lofts.*Public park/)
memory.arrive(s,4)
const removed=memory.local(s,4,{customName:'Fish & Chips'},null,'Shop','Fish & Chips')
assert.match(memory.panel(s,4),/Fish &amp; Chips/)
const p={id:4000000400,name:'Ola',habit:'Watches birds.'}
memory.meet(s,p,4)
memory.meet(s,p,4)
memory.undo(s,removed)
assert.doesNotMatch(memory.panel(s,4),/Fish &amp; Chips/)
assert.equal(s.pipMemory.notes.filter(n=>n.person===p.id).length,1)
s.day=365
memory.meet(s,p,5)
assert.match(memory.person(s,p.id),/Ola again.*Stillwater.*2042/)
s.region.rail[4]=true
memory.arrive(s,4)
assert.match(memory.panel(s,4),/train didn’t reach this far/)
memory.arrive(s,0)
assert.match(memory.panel(s,0),/North Basin/)
s.day++
s.region.plots[4].push({style:7},{style:7})
memory.arrive(s,4)
assert.match(memory.panel(s,4),/counted 0 homes.*counted 2/)
for(let i=0;i<50;i++)memory.meet(s,{id:500+i,name:'Person '+i},0)
assert.equal(s.pipMemory.notes.length,32)
s.gifts=[{site:'A &amp; B',date:'2042',img:'data:image/jpeg;base64,QQ=='},{img:'bad" onload="x'}]
const copy=decodeCity(encodeCity(s))
memory.restore(copy)
assert.equal(memory.panel(copy,0),memory.panel(s,0))
assert.match(memory.site(copy,0),/Rain &amp; Shine/)
assert.match(memory.panel(copy,0),/A &amp; B.*QQ==/)
assert.doesNotMatch(memory.panel(copy,0),/onload=/)
copy.pipMemory={visits:{0:null,9:[]},notes:[null,{}, {d:0,day:0,text:'<svg> &lt;b&gt;'}, {d:0,day:9999,text:'future'}]}
memory.restore(copy)
assert.doesNotMatch(memory.panel(copy,0),/<svg>|<b>|future/)
console.log('Pip memories · projects, visits, resident recall, photographs, undo, retention and imports passed')
