import assert from 'node:assert/strict'
import {normalizeRegion,network,newRegion} from '../public/after-the-rain/region.js'
import {preset,conflict} from '../public/after-the-rain/plots.js'
import {ports,harbors,crossings,match,other,edges,duration,headways,chartPanel,
 setService,lineCost,lineStats,fleetStats,hallCost,nextBoat,arrivalAges,berthTime} from '../public/after-the-rain/passage.js'
import {islandWater,islandLand} from '../public/after-the-rain/islands.js'

const old={region:{plots:[[],[],[],[],[],[]],rail:[true,true,true],serviceTime:13}}
normalizeRegion(old)
const r=old.region,s=r.sea
assert.equal(network(r).links,1)
assert.equal(r.serviceTime,13)
assert.equal(r.plots.length,8)
assert.equal(s.levels[match(5,6)],1)
assert.equal(crossings.length,6)
for(const port of harbors){
 assert.equal(edges(port).length,3)
 assert.equal(new Set(edges(port).map(i=>other(i,port))).size,3)
 if(port>=6){
  assert.equal(islandWater(ports[port].berth[0]+4,0),false)
  assert.equal(islandWater(-69,11),true)
  assert.equal(islandWater(-61,-44),false)
  assert.ok(conflict({...preset(),x:-40,z:20},islandLand([]),[]))
  assert.ok(!conflict({...preset(),x:38,z:20},islandLand([]),[]))
 }
}
for(const [i,[a,b,price]] of crossings.entries()){
 assert.equal(match(b,a),i)
 for(const from of [a,b])for(let n=1;n<=3;n++){
  const region=newRegion(),sea=region.sea,to=other(i,from)
  sea.levels.fill(0);sea.clock=123.5
  assert.equal(nextBoat(sea,i,from),Infinity)
  assert.equal(lineCost(sea,i,n),price+49*(n-1))
  setService(region,i,n,from)
  assert.equal(nextBoat(sea,i,from),6)
  assert.equal(nextBoat(sea,i,to),14+duration(i))
  assert.equal(berthTime(sea,from).elapsed,0)
  assert.equal(berthTime(sea,to),null)
  assert.deepEqual(arrivalAges(sea,to),[])
  sea.clock+=6+duration(i)
  assert.equal(nextBoat(sea,i,to),8)
  assert.deepEqual(arrivalAges(sea,to),[0])
  assert.equal(berthTime(sea,to).elapsed,0)
  sea.clock+=headways[n]*2+1
  assert.equal(nextBoat(sea,i,to),7)
  assert.equal(lineCost(sea,i,n),0)
  assert.equal(fleetStats(region,true).net,lineStats(region,i).net)
  assert.equal(sea.riders[i],lineStats(region,i).riders)
  setService(region,i,0,from)
  assert.equal(fleetStats(region).net,0)
  assert.equal(berthTime(sea,to),null)
  assert.equal(nextBoat(sea,i,to),Infinity)
 }
}
// The three northern ports can manage service but cannot board in Port Ellis.
for(const current of [8,9,10]){
 const chart=chartPanel({region:r,current,cash:0},5,6,1)
 assert.match(chart,/data-map="north"/)
 assert.match(chart,/data-map="retire"/)
 assert.doesNotMatch(chart,/data-map="(sail|air|airHome|pier|wharf)"/)
}
s.levels.fill(0)
for(const current of [6,7]){
 const chart=chartPanel({region:r,current,cash:0},current,5,1)
 assert.match(chart,/data-map="air"/)
 assert.doesNotMatch(chart,/data-map="sail"/)
 assert.match(chart,/data-map="service"[^>]*disabled/)
}
const h=s.halls[7],i=match(5,7)
assert.equal(hallCost(h,{...h}),0)
const before=lineStats(r,i,2)
assert.ok(hallCost(h,{...h,bays:4})>0)
Object.assign(h,{room:2,bays:4})
assert.ok(lineStats(r,i,2).riders>before.riders)
setService(r,i,2,7);s.clock+=22.75;fleetStats(r,true)
r.plots[7].push({...preset(),x:38,z:20})
r.life[7].visits=2
const copy=JSON.parse(JSON.stringify(old))
normalizeRegion(copy)
assert.deepEqual(copy,old)
copy.region.sea.halls[7].bays=99
copy.region.sea.levels[i]=65
normalizeRegion(copy)
assert.equal(copy.region.sea.halls[7].bays,3)
assert.equal(copy.region.sea.levels[i],0)
console.log('Inside Passage routes, both directions, three frequencies, costs, fallback flights, lots and save migration passed')
