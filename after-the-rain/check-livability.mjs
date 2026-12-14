import assert from 'node:assert/strict'
import {livability} from '../public/after-the-rain/livability.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {match} from '../public/after-the-rain/passage.js'

const r=newRegion(),s={region:r,lots:[],economy:{policy:[]}}
const report=d=>livability(s,d)
for(const d of [0,2,3,4,5,6,7]){
 for(const {score,factors} of [report(d),livability({},d)]){
  assert.equal(Object.keys(factors).length,7)
  for(const n of [score,...Object.values(factors)])assert.ok(Number.isInteger(n)&&n>=0&&n<=100)
 }
}
assert.deepEqual(report(1),report(0))
assert.ok(report(3).factors.Education>report(2).factors.Education)
assert.ok(report(7).factors.Nature>report(5).factors.Nature)
const valley=report(2),next=report(3)
r.life[2].traffic=138
assert.deepEqual(report(2),valley)
Object.assign(r.life[2],{crossing:true,rack:true,dry:true,filtered:true})
r.rail[2]=true
r.lines.push({id:2,path:[[0,0],[0,80]],stops:[0,40,80]})
s.economy.policy[2]=[true,false,true]
const clinic={k:16,opening:1}
r.plots[2].push({style:8,tenants:[clinic]},{style:4,trees:4},{style:11},{style:8,tenants:[{k:35}]})
const pending=report(2)
clinic.opening=0
const improved=report(2)
for(const [name,n] of Object.entries(improved.factors))assert.ok(n>valley.factors[name],name)
assert.ok(improved.factors.Healthcare>pending.factors.Healthcare)
assert.ok(improved.score>valley.score)
assert.deepEqual(report(3),next)
r.plots[2][3]={style:8,vacancy:1}
assert.ok(report(2).factors.Culture<improved.factors.Culture)
assert.ok(report(2).factors['Street safety']<improved.factors['Street safety'])
const island=report(7)
r.sea.levels[match(0,7)]=3
assert.ok(report(7).score>island.score)
const city=report(0)
s.gardens=[{style:10,health:0}]
assert.deepEqual(report(0),city)
s.gardens[0].health=90
assert.ok(report(0).factors.Nature>city.factors.Nature)
assert.ok(livability(s,0,{walk:93,culture:97}).score>city.score)
console.log('Local schools, clinics, street safety, walking, greenery, venues and transit passed')
