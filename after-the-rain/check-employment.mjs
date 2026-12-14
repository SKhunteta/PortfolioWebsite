import assert from 'node:assert/strict'
import {employment,jobPull} from '../public/after-the-rain/employment.js'
import {newRegion} from '../public/after-the-rain/region.js'
import {order} from '../public/after-the-rain/industry.js'
import {preset} from '../public/after-the-rain/plots.js'

const s={lots:[],region:newRegion(),cash:2000}
const count=d=>employment(s,d).jobs
for(const d of [0,2,3,4,5,6,7]){
 assert.ok(count(d)>0)
 assert.ok(employment({},d).occupation)
}
assert.equal(count(1),0)
assert.match(employment(s,5).sector,/Aviation/)
const opening={k:7,jobs:34,opening:1}
const clinic={k:16,jobs:17}
const before=count(0)
s.lots.push({...preset(1),offices:1,layout:6,tenants:[clinic,opening]})
assert.deepEqual(employment(s,0),{jobs:before+17,sector:'Clinic',occupation:'Nurse'})
opening.opening=0
const snapshot=structuredClone(s)
assert.deepEqual(employment(s,0),{jobs:before+51,sector:'Software',occupation:'Designer'})
assert.deepEqual(s,snapshot)
opening.jobs=8
assert.equal(count(0),before+25)
s.lots[0].tenants=[]
assert.equal(count(0),before)
assert.equal(jobPull(before,before+25),-25/80)
assert.equal(jobPull(before,before),0)
assert.equal(jobPull(before,undefined),0)
assert.equal(jobPull(200,0),1)
assert.equal(jobPull(0,200),-1)

const island=count(6),mill=count(4)
order(s,'yard')
const yard=count(6)
assert.ok(yard>island)
assert.equal(employment(s,6).occupation,'Marine engineer')
order(s,'shop')
assert.ok(count(6)>yard)
assert.equal(count(4),mill)
order(s,'plant')
assert.ok(jobPull(count(4),mill)>0)
assert.equal(employment(s,4).sector,'Hydropower')
const port=count(5)
s.region.plots[5].push({...preset(16),costco:true})
const store=count(5)
assert.ok(store>port)
s.region.rail[5]=true
assert.ok(count(5)>store)
const village=count(7)
s.region.sea.levels[1]=2
assert.ok(count(7)>village)
console.log('Employment responds to payroll, layoffs, civic investment and transport.')
