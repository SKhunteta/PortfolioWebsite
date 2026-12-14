import assert from 'node:assert/strict'
import {restoreForest,surveyForest} from '../public/after-the-rain/longwater.js'
import {daily,standReader,reclaim,describe} from '../public/after-the-rain/forestLife.js'
import {section} from '../public/after-the-rain/millRiver.js'

const s={day:0,weather:3,sound:{view:1}}
const f=restoreForest(s)
const {sites:[p,grove]}=surveyForest()
const at=(x=0,z=0)=>standReader(f).at(p.x+x,p.z+z,0,120,p)
const west=at(-64),east=at(64)
assert.equal(west.age,east.age)
assert(west.closed&&east.alder&&west.light<east.light&&west.browse<east.browse)
assert(standReader(f).at(grove.x,grove.z,1,546,p).old)
assert.equal(standReader(f).at(0,0,5,50,p),null)
assert.deepEqual(standReader(f).rail(64,1200),east)
function rail(){
 const draws=[]
 const noop=()=>{}
 for(let layer=0;layer<3;layer++)section({forest:f,rail:true,quad:(...args)=>draws.push(args),tri:noop,
  box:noop,sign:noop,facade:noop,leaves:[1,2,3]},13,layer)
 return draws
}
const before=rail()
daily(s)
assert.deepEqual(f.storms,{})
s.sound.view=0
s.day=3
daily(s)
assert.equal(at(0,-64).windDay,3)
assert(!at().down)
assert.notDeepEqual(rail(),before)
s.day=2191
daily(s)
assert(at().down&&at().open&&at().logs>west.logs)
assert.match(describe(at()),/Windthrow/)
s.day+=365*4+1
daily(s)
assert(at().browse>.7&&at().height>1)
reclaim(f,{x:p.x+256,z:p.z})
assert.equal(at(256).origin,'Restoration')
assert.equal(at(256).age,0)
assert.equal(at(294).origin==='Restoration',false)
const copy=JSON.parse(JSON.stringify(s))
copy.longwater.storms.bad=s.day+1
copy.longwater.returning.push(null,{x:1,z:3,day:-1})
assert.deepEqual(restoreForest(copy),f)
assert.deepEqual(standReader(copy.longwater).rail(0,1200),at())
for(let i=0;i<750;i++){
 s.day+=365
 daily(s)
}
assert(Object.keys(f.storms).length<=384)
assert(at(256).old)
console.log('Longwater paired logging plots, rail scenery, preview isolation, winter windthrow, regrowth and bounded saves passed')
