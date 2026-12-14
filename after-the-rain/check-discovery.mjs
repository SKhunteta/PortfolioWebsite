import assert from 'node:assert/strict'
import {preset,restore,conflict,protectedLand} from '../public/after-the-rain/plots.js'
import {islandWater,islandLand} from '../public/after-the-rain/islands.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {initHousing} from '../public/after-the-rain/housing.js'
import {valid,sketch} from '../public/after-the-rain/bus.js'
import {foodReport} from '../public/after-the-rain/groceries.js'
import {demand,evaluate,placeStops,suggestions} from '../public/after-the-rain/demand.js'
import {trade,invite,tenantFirm} from '../public/after-the-rain/commerce.js'
import {recommend,restoreGuide,record,voices,newspaper} from '../public/after-the-rain/discovery.js'

const coords=[-45,-26,19,37,120,138].map(x=>({x,z:-15}))
const s={lots:coords.map(()=>preset(1)),region:newRegion(),cash:400,transit:0,jobs:[],log:[],awards:[],found:[],taste:{built:[],photos:{}}}
initHousing(s,coords,2100)
restoreGuide(s)
assert.equal(recommend(s,0).go,'station')
record(s,'station')
assert.equal(recommend(s,0).go,'firstSite')
record(s,'design')
assert.equal(recommend(s,0).go,'insideHome')
s.guide.muted.push('interior')
assert.equal(recommend(s,0).go,'mail')
s.taste.built.push(s.lots[0])
assert.equal(recommend(s,0).go,'neighbors')
record(s,'neighbors');record(s,'board')
assert.equal(recommend(s,0).go,'buses')
assert.equal(recommend(s,4).go,'westWalk')
s.guide.later='routes';s.guide.resume=300
assert.notEqual(recommend(s,0).go,'buses')
s.guide.elapsed=301
assert.equal(recommend(s,0).go,'buses')
const old=structuredClone(s.guide)
restoreGuide(s);assert.deepEqual(old,s.guide)

const site=s.housing.areas[0].sites[0]
site.signers=14
const notes=voices(s,coords,0,(_,i)=>'Block '+i)
assert.equal(notes[0].go,'hBus0')
assert.equal(notes[0].n,site.leases[0].id)
const paper=()=>newspaper(s,coords,0,'Quay','Friday',a=>a)
assert.match(paper(),/14 signatures/)
assert.ok(invite(s,0,1,1))
assert.match(paper(),/Tidepool Books/)
assert.equal(s.cash,345)
assert.ok(!invite(s,0,1,2))
s.lots[2].protected=true
assert.ok(!invite(s,0,2,2))
s.jobs.push({i:3});assert.ok(!invite(s,0,3,2))
s.jobs.length=0
const report=()=>trade(s.lots,coords,0,foodReport(s,coords,0).points)
assert.ok(report().income>0)
assert.ok(invite(s,0,0,1))
assert.ok(report().branches.reduce((n,b)=>n+b.customers,0)<=foodReport(s,coords,0).homes)
s.lots[0].style=6
assert.equal(tenantFirm(s.lots[0],0),null)
s.lots[0].style=1

for(const id of [0,2,3,4,5]){
 const data=demand(s,coords,id,id?null:coords[0])
 const options=suggestions(id,0,data,[],null)
 assert.ok(options.length>1)
 assert.ok(options.every(o=>valid(o.line)))
 const {line,report:r}=options[0]
 assert.ok(r.gain>0&&r.covered===r.gain)
 if(!id)assert.equal(r.petitions,1)
 const duplicate=evaluate(data,[line],{...line,slot:1},null)
 assert.equal(duplicate.gain,0)
 assert.equal(duplicate.repeat,r.gain)
 assert.equal(evaluate(data,[line],null,line).lost,r.gain)
 const path=sketch(id,id?[[10,-21],[156,-21],[156,57]]:[[0,0],[103,0],[103,50]])
 assert.ok(valid({id,slot:1,path,stops:placeStops(path,data,[line])}))
}
for(const id of [2,3,4,5,6,7]){
 const p={...preset(8),x:175,z:17}
 assert.equal(conflict(p,id>=6?islandLand([]):protectedLand(id,[]),[]),'')
 if(id>=6)assert.equal(islandWater(p.x,p.z),false)
 s.region.plots[id]=[p]
 assert.ok(invite(s,id,0,0))
 assert.deepEqual(restore([p]),[p])
 assert.ok(tenantFirm(p,id))
}
const saved=structuredClone(s)
normalizeRegion(saved)
assert.deepEqual(saved.region.plots,s.region.plots)
console.log('Guide, neighborhood notes, newspaper, shops, additional land, suggested routes, overlap and lost access passed')
