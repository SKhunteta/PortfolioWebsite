import assert from 'node:assert/strict'
import {width,length,area,region,key,centre,surveyForest,checkSite,commission,restoreForest,income,uses} from '../public/after-the-rain/longwater.js'
const {sites,gates,zone,height,land}=surveyForest()
assert.equal(length,510)
assert.equal(land.length,area)
assert.deepEqual([0,1,2,3].map(c=>zone.filter(n=>n===c).length),[26100,14500,11600,5800])
assert.equal(sites.length,8)
assert.equal(gates.filter(Boolean).length,7)
for(const [i,p] of sites.entries()){
 assert.equal(region(p.x,p.z),i)
 assert.ok(height(p.x,p.z)>0)
 assert.ok(Number.isFinite(height(p.x+5,p.z-5)))
}
const s={cash:1500}
const f=restoreForest(s)
assert.equal(income(f),0)
for(const p of [...sites,...gates.filter(Boolean),{x:0,z:0},{x:NaN,z:1},{x:width*1000,z:0}]){
 assert.ok(commission(s,p,0,'Cabin'))
}
for(const k of land){
 const p=centre(k)
 assert.equal(key(p.x,p.z),k)
 if(zone[k]<2)assert.ok(checkSite(f,p,0))
 if(zone[k]<3)assert.ok(checkSite(f,p,4))
}
assert.equal(s.cash,1500)
for(const [i,[title,cost,net,required]] of uses.entries()){
 const p=centre(land.find(k=>zone[k]===required&&!checkSite(f,centre(k),i)))
 const balance=s.cash,before=income(f)
 if(i===4){
  assert.match(commission(s,p,i,title),/Connect this site/)
  assert.equal(s.cash,balance)
  continue
 }
 assert.equal(commission(s,p,i,title),'')
 assert.ok(commission(s,p,i,title))
 assert.equal(s.cash,balance-cost)
 assert.equal(income(f),before+net)
}
s.cash=0
assert.ok(commission(s,centre(land.find(k=>!checkSite(f,centre(k),0))),0,'test'))
f.last=centre(12);f.seen=[3,2];f.pins=[{...f.last,name:'Alder'}]
const a=structuredClone(s)
a.longwater.projects.push(null,{...sites[3],use:4},{x:-1,z:0,use:1},f.projects[0])
a.longwater.seen.push(null,3,97)
assert.deepEqual(restoreForest(a),f)
console.log('Longwater · eight regions, all 58,000 land cells, protection, funding, project limits and save recovery passed')
