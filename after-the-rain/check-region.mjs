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
import {minutesPerSecond} from '../public/after-the-rain/calendar.js'
import {pathTick,pathInfo} from '../public/after-the-rain/paths.js'
import {schoolTick,schoolInfo} from '../public/after-the-rain/school.js'
import {quietTick,quietInfo} from '../public/after-the-rain/quiet.js'
import {marketTick,marketInfo} from '../public/after-the-rain/market.js'
import {bakeryTick,bakeryInfo} from '../public/after-the-rain/bakery.js'
import {airPose} from '../public/after-the-rain/portellis.js'
import {wildlifeKit,wildlifeActors} from '../public/after-the-rain/wildlife.js'
import {ice} from '../public/after-the-rain/ice.js'
const notices=[]
// Station stages are measured in civic days after opening.
grow(r,370*1440/minutesPerSecond,(i,j)=>notices.push([i,j]))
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
assert.ok(Math.abs(stored.region.age[2]-370)<1e-6)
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

import {designs,preset,footprint,conflict,findSpace,protectedLand,trim,costOf,restore,units,townStats} from '../public/after-the-rain/plots.js'
const oldCity={region:{rail:[true,true,true,true,true,true]}}
normalizeRegion(oldCity)
assert.ok(oldCity.region.plots.every(items=>items.length===0))
for(const id of [2,3,4,5]){
 const land=protectedLand(id,[[80,43,3,3]],2)
 const testAt=(x,z)=>conflict({...preset(11),x,z},land,[])
 assert.equal(testAt(0,40),'Main street')
 assert.equal(testAt(-11,28),'Rail corridor')
 assert.equal(testAt(26,80),'Willow Lane')
 assert.equal(testAt(62,80),'Willow Lane')
 assert.equal(testAt(80,43),'Existing structure')
 assert.equal(testAt(120,40),'')
 assert.equal(testAt(156,40),'East road')
 assert.equal(testAt(196,40),'Town boundary')
 if(id===4)assert.equal(testAt(41,0),'River and bridges')
 if(id===5)assert.equal(testAt(-90,11),'Harbor')
 const projects=oldCity.region.plots[id]
 for(let style=0;style<designs.length;style++){
  const draft={...preset(style),r:style%4}
  const found=findSpace(draft,land,projects)
  assert.ok(found,designs[style])
  assert.equal(conflict(found,land,projects),'')
  assert.ok(costOf(found)>0)
  projects.push(found)
  assert.equal(conflict(found,land,projects),'Another project')
  assert.equal(conflict(found,land,projects,projects.length-1),'')
 }
 assert.deepEqual(restore(projects),projects)
 assert.ok(townStats(projects).income>0)
}
const ruralSave=JSON.parse(JSON.stringify(oldCity))
normalizeRegion(ruralSave)
assert.deepEqual(ruralSave,oldCity)
const home={...preset(7),x:45,z:80}
const namedHome={...home,customName:'Meridian &amp; 雨'}
assert.deepEqual(restore(JSON.parse(JSON.stringify([namedHome]))),[namedHome])
assert.deepEqual(restore([{...home,customName:42}]),[home])
assert.deepEqual(footprint({...home,r:1}),[45,80,6.5,5.5])
assert.deepEqual(restore([null,home,{...home,w:99},{...home,x:999},home]),[home])
assert.deepEqual(trim(0,20,[[2,7],[4,9],[14,18]]),[[0,2],[9,14],[18,20]])
const before=price(),people=settlement(r,2).people,apartments={...preset(1),x:65,z:42}
r.plots[2].push(apartments)
assert.equal(settlement(r,2).people,people+Math.round(units(apartments)*2.3))
assert.ok(price()<before)
console.log('Rural placement, rotation, conflicts, crops, housing effects and save round trips passed')

import {residents,streetLife,nightAt,overhead} from '../public/after-the-rain/streetlife.js'
let part=0,poles=0
const finite=(...args)=>assert.ok(args.every(Number.isFinite))
const neighbors=residents({tri,box:finite,stampMesh:()=>{},end:()=>++part})
const groups=Array.from({length:12},(_,i)=>({body:++part,leg:++part,farBody:++part,farLeg:++part,umbrella:++part}))
for(const id of [0,2,3,4,5]){
 overhead(id,5,{quad:(...p)=>p.slice(0,4).forEach(v=>finite(...v)),box:finite,pole:(...args)=>{poles++;finite(...args)},end})
 function sample(minute,x,z,t=0){
  const seen=new Set()
  streetLife({id,width:5,t,minute,pos:{x,y:1.7,z},wet:.7,kit:neighbors,people:groups,push:(o,...v)=>{assert.ok(o);finite(...v);seen.add(o)}})
  return seen
 }
 const day=sample(720,id?6:-60,-12)
 assert.ok(day.has(neighbors.kids[0].body)&&day.has(neighbors.dogs[0].body))
 assert.ok(!day.has(neighbors.raccoon.body))
 const night=sample(1300,id?6:-60,id?10:-12)
 assert.ok(night.has(neighbors.raccoon.tail)&&!night.has(neighbors.kids[0].body))
 assert.ok(sample(720,5,2).has(neighbors.crow))
 for(let n=0;n<450;n++)sample(n%1440,5,5,n*.17)
}
assert.ok(poles>0)
assert.deepEqual([0,329,330,1139,1140,1439].map(nightAt),[true,true,false,false,true,true])
console.log('Family walks, dogs, night wildlife, crow perches, wiring and animated poses passed')

import {stillwater} from '../public/after-the-rain/stillwater.js'
{
 const walls=[],marks={},noop=()=>{}
 stillwater({
  box:noop,flat:noop,wall:noop,quad:noop,tri:noop,pole:noop,facade:(x,z,a,draw)=>draw(),sign:noop,tree:noop,lamp:noop,
  bench:noop,table:noop,win:[0,0],end:noop,rand:()=>.5,pick:list=>list[0],house:noop,field:noop,stage:3,
  block:(...p)=>walls.push(p),landmark:(name,x,z)=>{marks[name]=[x,z]}
 })
 const blocked=(x,z)=>walls.some(([u,v,w,d])=>Math.abs(x-u)<w+.24&&Math.abs(z-v)<d+.24)
 for(let x=-207;x<=-108;x++)for(const z of [57,52.18,61.82,-21,-25.82,-16.18])assert.ok(!blocked(x,z),'Bridge blocked at '+[x,z])
 for(let z=-21;z<=57;z++)assert.ok(!blocked(-192,z))
 assert.ok(blocked(-153,24))
 assert.ok(!blocked(...marks['West Fork Bridge']))
 assert.ok(!blocked(40.5,-23))
 console.log('Stillwater bridge decks, sidewalks, west trail, water boundary and glacier overlook passed')
}

import {rainwear,walkCycle,walkLegs,usesUmbrella,carriesCoffee,cupMesh,dressWalker} from '../public/after-the-rain/streetlife.js'
{
 const ids=Array.from({length:33},(_,i)=>i)
 const gait=walkCycle({tri,end}),cup=cupMesh({tri,end})
 assert.equal(ids.filter(usesUmbrella).length,6)
 const drinkers=minute=>ids.filter(i=>carriesCoffee(i,minute)&&!usesUmbrella(i)).length
 assert.ok(drinkers(450)>=10&&drinkers(450)>drinkers(780))
 assert.equal(drinkers(1150),0)
 const p={body:1,farBody:2,leg:3,farLeg:4,umbrella:5,cup,grip:1.17,gait}
 for(const i of ids){
  if(!usesUmbrella(i))rainwear(i,.12,0x556677,{tri,box:finite})
  for(const minute of [0,380,450,605,810,1200])for(const rain of [true,false])for(const close of [true,false]){
   const seen=new Map(),draw=(mesh,...v)=>{assert.ok(mesh);finite(...v);seen.set(mesh,v)}
   dressWalker(p,i,minute,rain,close,draw,5,1.2,8,i)
   const umbrella=rain&&usesUmbrella(i)
   assert.equal(seen.has(p.umbrella),umbrella)
   assert.equal(seen.has(cup),close&&!umbrella&&carriesCoffee(i,minute))
   if(seen.has(cup)){
    const [x,y,z]=seen.get(cup)
    assert.ok(Math.abs(y-1.2-p.grip)<1e-6)
    assert.ok(Math.abs(Math.hypot(x-5,z-8)-Math.hypot(.186,.245))<1e-6)
   }
   walkLegs(p,close,draw,5,.07,8,i,minute*.35)
  }
 }
 console.log('Rain shells, hoodies, umbrella mix, walk cycle and time-dependent coffee grips passed')
}
