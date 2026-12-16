import assert from 'node:assert/strict'
import {apartment} from '../public/after-the-rain/apartment.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {capacity,grant,protectedCount,initHousing,renew,totals,hearing,decide,handover,serviceAt,asking} from '../public/after-the-rain/housing.js'
import {preset} from '../public/after-the-rain/plots.js'

const coords=[{x:19,z:15,angle:-Math.PI/2},{x:19,z:35,angle:-Math.PI/2}]
const tower={...preset(1),w:17,d:17,h:8,set:1,bays:5}
const s={region:newRegion(),transit:0,lots:[tower,preset(6)]}
delete tower.reserve
const cycle=()=>renew(s,coords,2100,(_,i)=>'Address '+i)
initHousing(s,coords,2100)
const city=s.housing.areas[0],before=totals(s,0)
assert.equal(tower.reserve,0)
assert.ok(before.occupied>20)
assert.equal(before.homes,capacity(tower,0))
assert.equal(hearing(s,0,0,preset(6)).lost,before.occupied)
assert.ok(hearing(s,0,1,tower).signatures>0)
const inclusive={...tower,reserve:2}
assert.equal(hearing(s,0,1,inclusive).signatures,0)
assert.equal(grant(inclusive,null,0),protectedCount(inclusive,0)*6)
assert.equal(city.displaced,0)
cycle();cycle()
assert.equal(totals(s,0).petitions,1)
s.region.lines=[{id:0,path:[[0,-100],[0,50]],stops:[0,150],slot:0}]
assert.equal(serviceAt(s,0,19,15),false)
s.region.lines[0].stops.splice(1,0,115)
assert.equal(serviceAt(s,0,19,15),true)
cycle()
assert.equal(city.wins,1)
assert.equal(totals(s,0).petitions,0)
const ids=city.sites[0].leases.map(h=>h.id)
decide(s,0,0,preset(6),'Address 0')
assert.equal(city.overruled,1)
assert.match(s.housing.news[0].msg,/residents opposed/)
s.lots[0]=preset(6)
handover(s,coords,2100,0,0,'Address 0')
assert.equal(city.displaced,ids.length)
s.lots[1]=inclusive
handover(s,coords,2100,0,1,'Address 1')
assert.equal(totals(s,0).occupied,0)
for(let i=0;i<10;i++)cycle()
const r=city.sites[1],discounted=r.leases.filter(h=>h.limited)
assert.ok(discounted.length>0&&discounted.every(h=>h.pay<=4800&&h.rent<=Math.min(1200,Math.round(h.pay*.3))))
assert.ok(city.returned>0&&r.leases.some(h=>ids.includes(h.id)))
assert.equal(city.displaced,city.returned+city.left+s.housing.queue.length)
assert.equal(city.trend.length,12)
const rural={...preset(2),reserve:3,x:24,z:20,r:3}
s.region.plots[4].push(rural)
handover(s,coords,2100,4,0,'Stillwater','insert')
cycle()
assert.ok(totals(s,4).occupied>0)
const copy=JSON.parse(JSON.stringify(s))
normalizeRegion(copy);initHousing(copy,coords,2100)
assert.equal(copy.region.plots[4][0].reserve,3)
assert.deepEqual(copy.housing,s.housing)
s.region.plots[4].splice(0,1)
handover(s,coords,2100,4,0,'Stillwater','remove')
assert.equal(totals(s,4).homes,0)
// One market-rate home with a high asking rent. At 39% the lease is safe,
// even if a prior save carried a few days of stress.
const test={region:newRegion(),transit:0,lots:[preset(7)]}
initHousing(test,coords,2100)
const tick=(days,base=2100)=>{
 for(let i=0;i<days;i++)renew(test,coords,base,()=>'House')
}
const lease=()=>test.housing.areas[0].sites[0].leases[0]
Object.assign(lease(),{pay:5000,rent:1950,tenure:0,stress:2})
tick(364)
assert.equal(lease().rent,1950)
assert.equal(lease().stress,0)
tick(1)
assert.equal(lease().rent,2047,'Annual increase must stay within 5%')
assert.equal(lease().stress,1)
tick(44)
assert.equal(lease().rent,2047)
assert.equal(lease().stress,45)
const saved=JSON.parse(JSON.stringify(test))
tick(6,900)
assert.ok(lease().rent<=1950,'Lower asking rents should relieve the burden')
assert.equal(lease().stress,0)
test.housing=saved.housing
initHousing(test,coords,2100)
assert.equal(lease().stress,45)
tick(44)
const tenantId=lease().id
assert.equal(lease().stress,89)
assert.equal(test.housing.queue.length,0)
tick(1)
assert.equal(test.housing.areas[0].displaced,1)
assert.equal(test.housing.queue[0].id,tenantId)
tick(7)
assert.equal(test.housing.queue[0].id,tenantId)
tick(1)
assert.equal(test.housing.queue.length,0)
assert.equal(test.housing.areas[0].left,1)
assert.ok(asking(s,coords,1800,0,1,inclusive)<asking(s,coords,2200,0,1,inclusive))
for(const [site,p] of [[coords[0],tower],[null,rural],[null,{...rural,w:9,d:10,cover:true}]]){
 for(let side=0;side<4;side++){
  const a=apartment(p,site,1,side),b=apartment(p,site,3,side)
  assert.ok(Math.abs(b.y-a.y-6.36)<.001)
  const [x,z]=a.world(.14,-a.Z+1.33),pos={x,z}
  const noop=()=>{}
  a.draw({facade:(x,z,r,fn)=>fn(),box:noop,ball:noop,flat:noop,pole:noop,end:()=>({})})
  for(let j=0;j<120;j++)a.step(pos,.1*Math.sin(a.a),.1*Math.cos(a.a))
  const v=(pos.x-a.x)*Math.sin(a.a)+(pos.z-a.z)*Math.cos(a.a)
  assert.ok(v>a.Z-.5&&v<a.Z-.33)
 }
}
console.log('Apartment bounds, affordability, leases, rehousing, rent stress, petitions, transit stops and save migration passed')
