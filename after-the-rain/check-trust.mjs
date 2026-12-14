import assert from 'node:assert/strict'
import {changeTrust,driftTrust,demolitionWarning,losesLandmark,preservationTrust,projectTrust} from '../public/after-the-rain/trust.js'

const s={day:0,trust:19,scandal:0}
for(s.day=1;s.day<7;s.day++)driftTrust(s)
assert.equal(s.trust,19)
s.scandal=1
driftTrust(s)
assert.equal(s.trust,19)
s.scandal=0
for(s.day=8;s.day<=365;s.day++)driftTrust(s)
assert.equal(s.trust,60)
s.trust=71
for(s.day=1;s.day<=365;s.day++)driftTrust(s)
assert.equal(s.trust,60)
assert.equal(changeTrust(s,39),39)
assert.equal(changeTrust(s,3),1)
assert.equal(s.trust,100)
s.trust=2
assert.equal(changeTrust(s,-5),-2)
assert.equal(s.trust,0)

const old={age:20,value:8,style:1,w:14,d:12,h:5},park={style:4},plaza={style:5}
const lot={style:6},affordable={...old,reserve:6}
for(const p of [park,lot,{...old,style:0}]){
 assert.ok(losesLandmark(old,p))
 assert.match(demolitionWarning(old,p),/Residents love this building · −5 trust/)
}
assert.equal(demolitionWarning(old,affordable),'')
assert.equal(demolitionWarning({...old,age:19},lot),'')
assert.equal(demolitionWarning({...old,value:7},lot),'')
for(const id of [0,3,7]){
 assert.equal(projectTrust(undefined,park,id),2)
 assert.equal(projectTrust(lot,plaza,id),2)
 assert.equal(projectTrust(plaza,park,id),0)
 assert.equal(projectTrust(park,null,id),-2)
 assert.equal(projectTrust(plaza,lot,id),-2)
 assert.equal(projectTrust(park,affordable,id),projectTrust(lot,affordable,id)-2)
 assert.equal(projectTrust(lot,park,id,true)+projectTrust(park,plaza,id,true)+projectTrust(plaza,lot,id,true),0)
 assert.equal(projectTrust(lot,old,id,true),1)
 assert.ok(projectTrust(old,affordable,id)>0)
 assert.equal(projectTrust(affordable,old,id),0)
 assert.equal(projectTrust(affordable,{...affordable,light:true},id),0)
}
assert.match(demolitionWarning(park,lot),/Loss of public space · −2 trust/)
assert.equal(demolitionWarning(park,plaza),'')
assert.equal(preservationTrust(old),0)
assert.equal(preservationTrust({...lot,protected:true,age:20}),0)
old.protected=true
assert.equal(preservationTrust({...old,age:19}),0)
assert.equal(preservationTrust(old),1)
old.protected=false
assert.equal(preservationTrust(old),0)
assert.equal(preservationTrust({...JSON.parse(JSON.stringify(old)),protected:true}),0)
console.log('Trust recovery, project rewards, preservation and demolition warnings passed.')
