import assert from 'node:assert/strict'
import {newRegion} from '../public/after-the-rain/region.js'
import {immigrant,access} from '../public/after-the-rain/immigration.js'
import {match} from '../public/after-the-rain/passage.js'

const s={region:newRegion(),transit:0}
const profile={occupation:'Planner',jobGrowth:0,factors:{Transit:35}}
const apply=(d,p=profile)=>Array.from({length:300},(_,i)=>immigrant(s,d,{id:i+1,pay:5000},p))
const modes=d=>new Set(apply(d).map(h=>h.route))
assert.deepEqual(modes(7),new Set(['Floatplane']))
assert.deepEqual(modes(6),new Set(['Floatplane','Ferry']))
assert.deepEqual(modes(5),new Set(['Flight','Ferry','Coach']))
const remote=access(s,7),i=match(0,7)
s.region.sea.levels[i]=1
const linked=access(s,7)
s.region.sea.levels[i]=3
assert(remote<linked&&linked<access(s,7)&&access(s,7)<1)
assert.deepEqual(modes(7),new Set(['Floatplane','Ferry']))
const before=access(s,2)
s.region.railWork[2]=50
assert.deepEqual(modes(2),new Set(['Coach']))
s.region.rail[2]=true
assert.deepEqual(modes(2),new Set(['Coach','Train']))
assert(access(s,2)>before)
const low=apply(2),high=apply(2,{...profile,jobGrowth:1,factors:{Transit:80}})
assert.deepEqual(apply(2),low)
assert(new Set(low.map(h=>h.background)).size>=5)
assert(high.filter(h=>h.occupation==='Planner').length>low.filter(h=>h.occupation==='Planner').length)
assert(low.every(h=>h.budgetShare>=.28&&h.budgetShare<=.355))
assert(low.some((h,i)=>h.budgetShare*h.pay<1700&&high[i].budgetShare*high[i].pay>=1700))
console.log('Immigration routes, ferry frequency, job matching and rental preferences passed')
