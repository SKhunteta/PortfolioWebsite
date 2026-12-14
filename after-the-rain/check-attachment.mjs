import assert from 'node:assert/strict'
import {newRegion} from '../public/after-the-rain/region.js'
import {preset} from '../public/after-the-rain/plots.js'
import {initHousing} from '../public/after-the-rain/housing.js'
import {initPeople,syncPeople,encounter,roster} from '../public/after-the-rain/people.js'
import {attachment} from '../public/after-the-rain/attachment.js'

const coords=Array.from({length:12},(_,i)=>({x:i*10,z:0,name:'House '+i}))
const s={day:0,transit:0,region:newRegion(),lots:coords.map(()=>preset(7))}
initHousing(s,coords,1800)
const lease=(state,i)=>state.housing.areas[0].sites[i].leases[0]
const single=lease(s,0),family=lease(s,11)
single.tenure=family.tenure=0
assert.equal(attachment(s,single,0),0)
initPeople(s,coords)
const [maya,,nell]=s.people.cast
const score=()=>attachment(s,family,0)
const fresh=score()
assert(fresh>attachment(s,single,0))
assert.equal(attachment(s,family,2),0,'family ties are local')
s.day=3653
family.tenure=s.day
const settled=score()
assert(settled>fresh)
const rehoused=attachment(s,{...family,tenure:0},0)
assert(rehoused>fresh&&rehoused<settled,'local rehousing preserves regional roots')
encounter(s,maya+2,single.id*4)
const acquainted=score()
assert(acquainted>settled)
for(let i=0;i<2;i++){
 s.day++
 encounter(s,maya+2,single.id*4)
}
const friends=score()
assert(friends>acquainted+.04)
encounter(s,maya,nell)
assert(score()>friends,'island friendships also matter')
const saved=JSON.parse(JSON.stringify(s))
initHousing(saved,coords,1800)
initPeople(saved,coords)
assert.equal(attachment(saved,lease(saved,11),0),score())
const firm={staff:[maya],owner:0}
s.lots[0].tenants=[firm]
const employed=score()
firm.owner=maya
assert(score()>employed&&employed>friends)
firm.opening=1
assert(score()<employed)
const before=score()
s.day=7305
syncPeople(s,coords)
assert(roster(s).get(maya+3)?.h)
assert(score()>before+.11,'third generation strengthens local roots')
const high=score()
s.day=36525
syncPeople(s,coords)
assert.equal(roster(s).get(maya).status,'remembered')
assert(score()<high&&score()>0,'living descendants retain ties')
assert(score()<1&&high<1)
console.log('Household attachment passed · tenure, family succession, friendships, local employers and saves')
