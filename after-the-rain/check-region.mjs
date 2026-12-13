import assert from 'node:assert/strict'
import {normalizeRegion,market,network,carShare} from '../public/after-the-rain/region.js'
const s={transit:0},lots=[{style:6}]
normalizeRegion(s)
const r=s.region
assert.equal(network(r).links,0)
const price=()=>market(r,575,64,network(r)).lease
const starting=price()
r.demand+=10
assert.ok(price()>starting)
assert.ok(market(r,603,64,network(r)).lease<starting)
const cost=price()
r.estates[2]++
const rural=price()
assert.ok(rural<cost)
const driving=()=>carShare(s,network(r),5,lots)
const share=driving()
r.rail[2]=true
assert.ok(driving()<share)
assert.ok(price()<rural)
r.roads=2
assert.ok(driving()>share)
const replica=JSON.parse(JSON.stringify(s))
normalizeRegion(replica)
assert.deepEqual(replica,s)
console.log('Pricing, travel demand and save migration passed')

import {grow,settlement} from '../public/after-the-rain/growth.js'
import {pathTick,pathInfo} from '../public/after-the-rain/paths.js'
import {schoolTick,schoolInfo} from '../public/after-the-rain/school.js'
import {quietTick,quietInfo} from '../public/after-the-rain/quiet.js'
import {marketTick,marketInfo} from '../public/after-the-rain/market.js'
import {bakeryTick,bakeryInfo} from '../public/after-the-rain/bakery.js'
import {airPose} from '../public/after-the-rain/portellis.js'
import {wildlifeKit,wildlifeActors} from '../public/after-the-rain/wildlife.js'
import {ice} from '../public/after-the-rain/ice.js'
const notices=[]
grow(r,210,(i,j)=>notices.push([i,j]))
assert.deepEqual(notices,[[2,1],[2,2],[2,3]])
assert.equal(r.age[3],0)
assert.equal(settlement(r,2).units,16)
const a={id:2,life:r.life[2],project:0,stage:3,estates:1,transit:1,day:1,dt:100,minute:1060,wet:.85,rail:true}
pathTick(a)
assert.ok(a.life.paths>0)
a.life.direct=true
a.life.dry=true
a.dt=140
pathTick(a)
assert.equal(a.life.paths,0)
assert.match(pathInfo(a),/covered arcade/)
schoolTick(a)
const bikes=a.life.bikes
a.life.rack=a.life.crossing=true
schoolTick(a)
assert.ok(a.life.bikes>bikes)
assert.match(schoolInfo(a),/1 car and walking/)
a.life.filtered=true
quietTick(a)
assert.equal(a.life.traffic,0)
assert.match(quietInfo(a),/hockey/i)
a.life.tables=true
marketTick(a)
assert.match(marketInfo(a),/4 growers/)
assert.notEqual(marketInfo({...a,id:5}),marketInfo({...a,id:5,life:{...a.life,entry:true}}))
a.minute=320
a.life.early=true
bakeryTick(a)
assert.match(bakeryInfo(a),/open · 05:00/)
a.life.memories=[{x:6,z:9,name:'Farm'}]
const stored=JSON.parse(JSON.stringify(s))
normalizeRegion(stored)
assert.deepEqual(stored.region.life[2],a.life)
assert.equal(stored.region.age[2],210)
let height=0
for(let second=0;second<13*120;second+=.125){
 const [x,y,z,b]=airPose(second)
 assert.ok([x,y,z,b].every(Number.isFinite))
 assert.ok(x< -112&&x> -1026&&z> -501&&z<859)
 height=Math.max(y,height)
}
assert.ok(height>90)
let vertices=0
const tri=(a,b,c)=>{for(const p of [a,b,c]){vertices++;assert.ok(p.every(Number.isFinite))}}
const end=()=>({})
ice({id:2,tri,end})
assert.equal(vertices,0)
for(let id of [3,4])ice({id,tri,end,concrete:3})
assert.ok(vertices>30000)
const wildlife=wildlifeKit({tri,end})
for(const id of [2,3,4,5]){
 let draws=0
 wildlifeActors({id,t:44,wildlife,life:a.life,estates:0,pos:{x:5,y:1.67,z:-53},
 push:(o,...coords)=>{draws++;assert.ok(o&&coords.every(Number.isFinite))}})
 assert.equal(draws,id===5?0:12)
}
console.log('Growth, paths, bikes, school, filtering, market, transfers, bakery, walk memories, flight, ice and moose passed')
