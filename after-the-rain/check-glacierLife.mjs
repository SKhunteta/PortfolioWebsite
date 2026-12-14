import assert from 'node:assert/strict'
import {ice} from '../public/after-the-rain/ice.js'
import {daily,retreat,succession,exposure,restore,glacierGround,observations,action,panel,iceContour} from '../public/after-the-rain/glacierLife.js'

const day=y=>(Date.UTC(2042+y,10,13)-Date.UTC(2042,10,13))/86400000
for(const y of [1,2,8,18,32,60,112]){
 assert.equal(daily({day:day(y)}),true)
 assert.equal(daily({day:day(y)-1}),false)
 assert.equal(retreat(day(y)-1),retreat(day(y-1)))
 const edge=157+retreat(day(y))
 for(let z=112;z<=edge;z+=.1)assert(glacierGround(day(y),30,-z))
 assert(!glacierGround(day(y),30,-edge-.01))
 assert(!glacierGround(day(y),40.5,-129))
 assert(!glacierGround(day(y),10,-140))
}
assert.equal(retreat(day(100)),48)
assert(!glacierGround(0,30,-170))
assert(glacierGround(day(10),30,-170))
assert.equal(succession(exposure(12,176),26),'rubble')
assert.equal(succession(exposure(15,176),26),'fireweed')
assert.equal(succession(exposure(24,176),26),'alder')
assert.equal(succession(exposure(50,176),26),'cottonwood')
assert.equal(succession(exposure(110,176),26),'spruce')
assert.equal(succession(exposure(110,176),35),'outwash')

const s={day:day(8),cash:63,sound:{view:6},glacierLife:{deck:22345}}
restore(s)
assert.equal(s.glacierLife.deck,0)
const walks=[],api={walkAt:(...p)=>walks.push(p),build(){},note(){}}
assert(!action(s,4,'move',api))
s.cash=200
assert(!action(s,3,'move',api))
assert.match(panel(s,4,(id)=>id),/glacierLife-move/)
assert(action(s,4,'move',api))
assert.equal(s.cash,136)
assert(!action(s,4,'move',api))
assert.equal(s.cash,136)
assert.equal(s.glacierLife.deck,8)
const saved=structuredClone(s)
restore(saved)
assert.deepEqual(saved,s)
action(s,4,'visit',api)
assert(glacierGround(s.day,...walks[0]))
assert.match(iceContour(s),/2050/)
assert.equal(iceContour({day:1}), '')
assert.equal(observations(s,4,{x:30,z:-164})[1].kind,'water')
assert.equal(observations(s,4,{x:30,z:-21}).length,0)
assert.equal(observations(s,3,{x:30,z:-164}).length,0)

// Check actual geometry rather than the computed distance alone. The crest
// stays put, the ice moves, and the shelter follows only a paid relocation.
function geometry(id,y,deck=0){
 const triangles=[],marks={}
 const finite=(...vs)=>assert(vs.every(Number.isFinite))
 const tri=(a,b,c)=>{for(const v of [a,b,c])finite(...v);triangles.push([a,b,c])}
 ice({day:day(y),glacierLife:{deck},id,concrete:3,wood:4,tri,
  quad:(a,b,c,d)=>finite(...a,...b,...c,...d),box:finite,tree:finite,flat:finite,
  sign(){},end(){},landmark:(n,x,z)=>{marks[n]=[x,z]}})
 const vertices=triangles.flat().filter(v=>v.length===3&&v[1]===(id===3?-.96:-1))
 return {toe:Math.max(...vertices.map(v=>v[2])),ridge:triangles.slice(0,3960),marks}
}
for(const id of [3,4]){
 const old=geometry(id,0),now=geometry(id,40)
 assert.deepEqual(old.ridge,now.ridge)
 assert(old.toe-now.toe>35)
 assert.deepEqual(old.marks,now.marks)
}
assert.deepEqual(geometry(4,8,8).marks['Ice survey shelter'],[30,-166])
console.log('Stillwater ice surveys, lake, walkable moraine, succession, fixed ridge and shelter relocation passed')
