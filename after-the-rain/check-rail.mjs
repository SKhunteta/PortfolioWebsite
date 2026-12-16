import assert from 'node:assert/strict'
import {fundRail,newRegion,normalizeRegion,network,towns} from '../public/after-the-rain/region.js'
import {grow,settleRailDay,stationAgeFromSeconds,stationLoss,stationHomes,settlement} from '../public/after-the-rain/growth.js'
import {trafficRestricted,railDays,railDuration,railPhase,railProgress,dailyDraw,railForecast,payRailWorks,railTotal,keepOpen} from '../public/after-the-rain/rail.js'
import {serviceAt} from '../public/after-the-rain/housing.js'
import {districtPlan} from '../public/after-the-rain/cartography.js'

const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' ≉ '+b)
const fresh=()=>({region:newRegion(),cash:2000,scandal:0})

// A save from before civic-day rail keeps each station's stage and each
// contract's share of work complete.
const old={region:{rail:[true,true,true,false],age:[0,0,137,0],railWork:[null,null,null,600]}}
normalizeRegion(old)
near(old.region.age[2],stationAgeFromSeconds(137))
assert.ok(old.region.age[2]>150&&old.region.age[2]<365)
near(old.region.railWork[3],railDays[3]/2)
assert.equal(old.region.railClock,'days')
assert.equal(network(old.region).links,1)
near(stationAgeFromSeconds(198),365)
near(stationAgeFromSeconds(44),45)
const current={region:{railClock:'days',rail:[true,true,true],age:[0,0,137]}}
normalizeRegion(current)
assert.equal(current.region.age[2],137)
assert.deepEqual(current.region.railWork,Array(6).fill(null))
const damaged={region:{rail:[true,true,true],railWork:[0,1,0,-1,'4',Infinity,90]}}
normalizeRegion(damaged)
assert.deepEqual(damaged.region.railWork,Array(6).fill(null))
for(const i of [0,1,6,7,-1,2.5]){
 const s=fresh()
 assert.ok(fundRail(s,i))
 assert.deepEqual(s,fresh())
}

for(const i of [2,3,4,5]){
 let s=fresh()
 const duration=railDuration(s.region,i),price=towns[i][5],events=[]
 assert.ok(duration>=90,'Construction should take months, not hours')
 assert.equal(duration,railDays[i])
 s.cash=price-1
 assert.ok(fundRail(s,i))
 assert.equal(s.cash,price-1)
 assert.equal(s.region.railWork[i],null)
 s.cash=2000
 assert.equal(fundRail(s,i),null)
 assert.ok(fundRail(s,i))
 assert.equal(s.cash,2000-price)
 const tick=days=>grow(s.region,days,(id,event)=>events.push([id,event]))
 tick(0)
 assert.equal(railProgress(s.region,i).percent,0)
 assert.equal(railProgress(s.region,i).days,duration)
 for(const [phase,percent] of [0,15,55,90].entries()){
  tick(duration*percent/100-s.region.railWork[i])
  const loaded=JSON.parse(JSON.stringify(s))
  normalizeRegion(loaded)
  assert.deepEqual(loaded,s)
  s=loaded
  const r=s.region
  assert.equal(railPhase(r,i),phase)
  assert.equal(r.rail[i],false)
  assert.equal(r.age[i],0)
  assert.equal(network(r).links,0)
  assert.equal(serviceAt(s,i,-11,12),false)
  const plan=districtPlan(i,s,[],{life:r.life[i],rail:false,railPhase:phase,stage:0,estates:0,project:0,minute:1067,day:0})
  assert.ok(plan.marks.some(m=>m.name==='Rail construction'))
  assert.ok(plan.marks.some(m=>m.name==='Coach stop'))
  assert.equal(plan.faces.some(f=>f.kind==='building'&&f.x===-11&&f.z===48&&f.d>20),phase>=2)
 }
 tick(duration-s.region.railWork[i]-.5)
 assert.equal(railProgress(s.region,i).percent,99)
 tick(3)
 assert.equal(railProgress(s.region,i),null)
 assert.equal(network(s.region).links,1)
 assert.equal(serviceAt(s,i,-11,12),true)
 near(s.region.age[i],2.5,1e-6)
 assert.ok(fundRail(s,i))
 assert.equal(s.cash,2000-price)
 tick(45-s.region.age[i])
 assert.deepEqual(events.map(e=>e[1]),[-1,-1,-1,0,1])
}
const parallel=fresh()
for(const i of [2,5])fundRail(parallel,i)
grow(parallel.region,100,()=>{})
assert.equal(parallel.region.rail[5],true)
assert.equal(parallel.region.rail[2],false)
near(parallel.region.railWork[2],100)
near(parallel.region.age[5],0)
console.log('Rail funding, phasing in days, geography, service, concurrent projects and save migration passed')

// The final payment opens the line. No extra draw on the following midnight.
for(const i of [2,3,4,5])for(const mode of [0,1]){
 const s=fresh(),r=s.region
 s.cash=towns[i][5]+railTotal(i,mode)
 assert.equal(fundRail(s,i,mode),null)
 const duration=railDuration(r,i)
 for(let d=1;d<=duration;d++){
  settleRailDay(s,()=>{})
  assert.equal(s.cash,railTotal(i,mode)-dailyDraw(r,i)*d)
  assert.equal(r.rail[i],d===duration)
  assert.equal(r.railWork[i],d===duration?null:d)
 }
 assert.equal(r.age[i],0)
 settleRailDay(s,()=>{})
 assert.equal(s.cash,0)
 assert.equal(r.age[i],1)
}
// Each midnight draws the day's cost. A day that cannot be paid stops the work
// until the treasury recovers, and the full price is known before funding.
{
 const s=fresh(),r=s.region
 fundRail(s,2)
 assert.equal(s.cash,2000-towns[2][5])
 assert.equal(railTotal(2),railDraw2())
 function railDraw2(){return dailyDraw(r,2)*railDays[2]}
 const before=s.cash
 assert.deepEqual(payRailWorks(s),[])
 assert.equal(s.cash,before-dailyDraw(r,2))
 grow(r,10,()=>{})
 near(r.railWork[2],10)
 s.cash=dailyDraw(r,2)-1
 assert.deepEqual(payRailWorks(s),[{i:2,held:true,cost:dailyDraw(r,2)}])
 assert.equal(s.cash,dailyDraw(r,2)-1)
 assert.equal(railProgress(r,2).held,true)
 grow(r,30,()=>{})
 near(r.railWork[2],10)
 const loaded=JSON.parse(JSON.stringify(s));normalizeRegion(loaded);assert.equal(loaded.region.railHold[2],true)
 assert.deepEqual(payRailWorks(s),[])
 s.cash=500
 assert.deepEqual(payRailWorks(s),[{i:2,held:false,cost:dailyDraw(r,2)}])
 assert.equal(s.cash,500-dailyDraw(r,2))
 grow(r,5,()=>{})
 near(r.railWork[2],15)
 assert.equal(payRailWorks({...s,region:{...r,railWork:Array(6).fill(null)}}).length,0)
}
// Keeping Main Street open is slower and dearer, with half the disruption.
{
 const s=fresh(),r=s.region
 assert.equal(fundRail(s,3,1),null)
 assert.equal(r.railMode[3],1)
 near(railDuration(r,3),railDays[3]*keepOpen.time)
 assert.equal(dailyDraw(r,3),Math.round(dailyDraw(newRegion(),3)*keepOpen.draw))
 assert.ok(railTotal(3,1)>railTotal(3))
 assert.equal(railTotal(3,1),dailyDraw(r,3)*railDuration(r,3))
 const loaded=JSON.parse(JSON.stringify(s));normalizeRegion(loaded);assert.deepEqual(loaded,s)
}
console.log('Daily construction draws, paused works, resumption and the Main Street option passed')

import {disruption,streetWorks} from '../public/after-the-rain/rail.js'
import {busAt,busDelay,retimeBus} from '../public/after-the-rain/bus.js'
import {quietTick} from '../public/after-the-rain/quiet.js'
import {trade} from '../public/after-the-rain/commerce.js'

const main={id:2,slot:0,path:[[0,-90],[0,90]],stops:[0,90,180],start:0}
const east={...main,slot:1,path:[[156,-90],[156,90]]}
const onMain={...main,path:[[0,24],[0,0]],stops:[0,24]}
const loop={...main,path:[[0,-21],[0,57],[156,57],[156,-21],[0,-21]],stops:[0,78,234,312,468]}
assert.equal(busDelay(main),16)
assert.equal(busDelay(east),0)
assert.equal(busDelay(onMain),8)
assert.equal(busDelay(loop),8)
for(const route of [main,loop,onMain]){
 const line=structuredClone(route)
 for(let n=0;n<500;n++){
  const clock=7.19*n,works=n%2===0
  const before=busAt(line,clock,5,!works)
  retimeBus(line,clock,works)
  const after=busAt(line,clock,5,works)
  assert.ok(Math.hypot(before.x-after.x,before.z-after.z)<.0001)
  assert.equal(before.stop,after.stop)
  assert.equal(before.stopped,after.stopped)
 }
}

const city=fresh(),r=city.region
r.lines=[main,east]
r.serviceTime=12
const traffic=()=>{const a={life:{},minute:700,estates:0,dt:10,railPhase:railPhase(r,2)};quietTick(a);return a.life.traffic}
const receipts=(x,id=2)=>trade([{style:8,shop:0,business:1,w:10,d:12,x,z:12}],[],id,[{x,z:12,count:36}],r)
const normalTraffic=traffic(),normalTrade=receipts(20)
fundRail(city,2)
assert.equal(disruption(r,2),0)
const pos=busAt(main,r.serviceTime)
grow(r,railDays[2]*.15,()=>{})
assert.ok(streetWorks(railPhase(r,2)))
assert.ok(Math.abs(busAt(main,r.serviceTime,5,true).z-pos.z)<.001)
assert.equal(east.start,0)
assert.equal(disruption(r,2),4)
assert.equal(disruption(r,3),0)
assert.equal(traffic(),normalTraffic+56)
assert.equal(receipts(20).branches[0].loss,15)
assert.equal(receipts(20,3).lostTax,0)
assert.equal(receipts(100).lostTax,0)
const restored=JSON.parse(JSON.stringify(city))
normalizeRegion(restored)
assert.deepEqual(restored,city)
r.lines=[east]
assert.equal(receipts(20).branches[0].loss,40)
assert.equal(receipts(20).jobs,normalTrade.jobs)
assert.ok(receipts(20).income<normalTrade.income)
r.life[2].filtered=true
assert.equal(disruption(r,2),2)
grow(r,railDays[2]*.75,()=>{})
assert.equal(railPhase(r,2),3)
assert.equal(disruption(r,2),0)
assert.equal(traffic(),normalTraffic)
assert.deepEqual(receipts(20),normalTrade)
assert.equal(r.rail[2],false)
console.log('Rail disruption, bus timing and continuity, Willow Lane, local trade and recovery passed')

// Main Street kept open protects through traffic and reduces the loss; an open station brings more trade.
{
 const city=fresh(),r=city.region
 const shop=(x,id=2)=>trade([{style:8,shop:0,business:1,w:10,d:12,x,z:12}],[],id,[{x,z:12,count:36}],r)
 const base=shop(20)
 const bus={...main,start:0}
 r.lines=[bus]
 fundRail(city,2,1)
 grow(r,railDuration(r,2)*.3,()=>{})
 assert.ok(streetWorks(railPhase(r,2)))
 assert.equal(disruption(r,2),2)
 assert.equal(trafficRestricted(r,2),false)
 assert.equal(bus.start,0)
 assert.equal(busAt(bus,0,5,trafficRestricted(r,2)).period,busAt(bus,0).period)
 const a={minute:700,life:{},estates:0,dt:10,railPhase:railPhase(r,2),keepOpen:true}
 quietTick(a)
 assert.equal(a.life.traffic,normalTraffic)
 r.lines=[]
 assert.equal(shop(20).branches[0].loss,15)
 r.lines=[main]
 assert.equal(shop(20).branches[0].loss,5)
 r.lines=[]
 grow(r,railDuration(r,2)*.8,()=>{})
 assert.equal(r.rail[2],true)
 assert.equal(shop(20).branches[0].loss,-4)
 assert.ok(shop(20).income>=base.income)
 assert.equal(shop(20).lostTax,0)
 assert.equal(shop(100).branches[0].loss,0)
 assert.equal(stationLoss(r,3,false),0)
 const grown=[]
 grow(r,400,(id,event)=>grown.push(event))
 assert.equal(settlement(r,2).units,16)
 grow(r,200,(id,event)=>grown.push(event))
 assert.deepEqual(grown.slice(0,3),[1,2,3])
 assert.ok(grown.includes(4))
 assert.equal(shop(20).branches[0].loss,-12)
 assert.equal(settlement(r,2).units,stationHomes(r.age[2]))
 assert.ok(settlement(r,2).units>=16)
}
console.log('Main Street option, station footfall and station quarter growth passed')

// Forecast includes all affordable draws in the same order as settlement.
const planned=fresh()
for(const i of [2,3,4])assert.equal(fundRail(planned,i),null)
for(const cash of [145,15,0,12,35]){
 planned.cash=cash
 const before=structuredClone(planned)
 const preview=railForecast(planned.region,cash,6)
 assert.deepEqual(planned,before)
 planned.cash+=6
 payRailWorks(planned)
 assert.equal(preview.net,planned.cash-cash)
 assert.equal(preview.paid,cash+6-planned.cash)
 assert.deepEqual(preview.held,planned.region.railHold)
 if(cash===145)assert.equal(preview.net,-29)
 if(cash===15)assert.deepEqual(preview.held.slice(2,5),[false,true,false])
}
console.log('Rail forecast agrees with midnight draws, holds and resumptions')
