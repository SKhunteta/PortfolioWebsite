import assert from 'node:assert/strict'
import {drawBunker} from '../public/after-the-rain/chanceBunker.js'
import {lastChance,bunker,bunkerDepth,stairCut,onStairs,traces,buildings,blocked,safeLanding,traceAt,inTown,at,insideLot,lots,districts,mileposts,south,north,deckHeight} from '../public/after-the-rain/lastChance.js'
import {span} from '../public/after-the-rain/spruceSpan.js'
import {records,byId,graves,families,evidence,papers,restoreChance} from '../public/after-the-rain/chanceArchive.js'
import {localChoices,journal} from '../public/after-the-rain/chanceJournal.js'
import {species,townAnimals,inFocus,animalParts} from '../public/after-the-rain/lastChanceWildlife.js'
import {surveyForest,region,restoreForest,checkSite,key} from '../public/after-the-rain/longwater.js'
import {portsNorth,restoreNorth} from '../public/after-the-rain/northernRoutes.js'
import {northernPanel} from '../public/after-the-rain/northernPanel.js'

const {sites,height,zone}=surveyForest()
const city={day:0,minute:600,location:5,north:{at:10}}
restoreNorth(city)
const f=restoreForest(city)
assert.deepEqual(f.traces,[])
const {x,z}=lastChance
assert.ok([...sites,...portsNorth].every(p=>p.z>z))
assert.equal(sites.length,8)
assert.equal(traces.length,6)
const encountered=new Set()
for(let m=0;m<=400;m++){
 const v=z-m
 assert.equal(region(x,v),7)
 assert.ok(!blocked(x,v))
 assert.equal(height(x,v),height(x,z))
 const t=traceAt(x,v)
 if(t)encountered.add(t.id)
}
assert.deepEqual([...encountered],traces.map(t=>t.id))
for(const b of buildings){
 assert.ok(inTown(b.x,b.z))
 assert.ok(zone[key(b.x,b.z)]===0||zone[key(b.x,b.z)]===1)
 if(b.m>=0&&b.m<=400)assert.equal(zone[key(b.x,b.z)],0)
 assert.match(checkSite(f,b,0),/no development/)
 assert.equal(insideLot(b),b.floors?b:undefined)
 if(b===bunker)continue // Different footprint and stairs, checked below.
 // Centres now admit visitors. The back and front walls still stop them.
 for(let d=4.75;d<=11;d+=.25)assert.ok(!blocked(x+d*b.side,b.z),b.id)
 assert.equal(blocked(x+7*b.side,b.z+1.2),!!b.floors,b.id)
 assert.equal(blocked(x+15*b.side,b.z),!!b.floors,b.id)
 const p=safeLanding(at(b.m,15*b.side))
 assert.ok(!blocked(p.x,p.z))
}
// The ridge road and doorway stay open. Both banks, cots, lockers and the
// recorder desk stop a walker, including one landing from flight.
assert.equal(byId.bunker.lot,bunker.id)
for(let m=584;m<=600;m+=.25)assert.ok(!blocked(x,z-m))
const surface=height(bunker.x,bunker.z)
assert.equal(deckHeight(bunker.x,bunker.z),surface-4)
assert.equal(bunkerDepth,4)
assert.equal(insideLot(safeLanding({...bunker},true)),undefined)
assert.equal(insideLot(safeLanding({...bunker})),bunker)
const companion=townAnimals(bunker,1,2,750,false,{dog:'follow',walker:{x:bunker.x+1,z:bunker.z}}).find(a=>a.kind==='dog')
assert.ok(companion&&companion.y===-bunkerDepth)
assert.equal(deckHeight(x,bunker.z),undefined)
let cells=0
for(let u=x-32;u<x;u+=4)for(let v=bunker.z-14;v<bunker.z+14;v+=4)if(stairCut(u+2,v+2))cells++
assert.equal(cells,2)
for(let d=0;d<=18;d+=.125){
 const u=x-d
 assert.ok(!blocked(u,bunker.z))
 assert.equal(deckHeight(u,bunker.z)??surface,surface-Math.max(0,Math.min(4,(d-4)/2)))
 if(d>4&&d<12){
  assert.ok(onStairs({x:u,z:bunker.z}))
  for(const side of [-1,1])assert.ok(blocked(u,bunker.z+side*1.65))
 }
}
for(const [u,v] of [[-4,0],[0,6],[0,-6],[1,5],[1,-5],[-3,2],[4,1.5]]){
 const p={x:bunker.x+u,z:bunker.z+v}
 assert.ok(blocked(p.x,p.z))
 safeLanding(p)
 assert.ok(!blocked(p.x,p.z))
}
for(const winter of [false,true])for(const near of [false,true]){
 const labels=[]
 function part(x,y,z,w,h,d,color,...angles){
  assert.ok([x,y,z,w,h,d,color,...angles].every(Number.isFinite))
  assert.ok(w>0&&h>0&&d>0)
 }
 drawBunker({b:bunker,box:part,rock:part,paint:name=>labels.push(name),winter,near})
 assert.equal(labels.includes('WEATHER POST'),near)
}
assert.equal(traceAt(x+25,z),undefined)
assert.ok(blocked(x,z-403))
const besideCart=safeLanding({x,z:z-403})
assert.ok(!blocked(besideCart.x,besideCart.z))
f.traces=['post',null,'gate','gate','fake',1]
assert.deepEqual(restoreForest(city).traces,['gate','post'])
city.longwater.traces=[...encountered]
assert.deepEqual(restoreForest(JSON.parse(JSON.stringify(city))).traces,[...encountered])
const guide=()=>northernPanel(city,5,'guide',-1,id=>id,()=>'')
assert.match(guide(),/north-ruins/)
city.north.at=9
assert.doesNotMatch(guide(),/north-ruins/)
console.log('Last Chance · protected ground, unobstructed walk, six discoveries, save recovery and Inlet guide passed')

assert.equal(districts.length,10)
assert.equal(mileposts.length,11)
assert.ok(Math.abs(north-south-12*1609.344)<1)
for(const stop of [...districts,...mileposts]){
 assert.ok(inTown(stop.x,stop.z))
 assert.ok(!blocked(stop.x,stop.z))
}
for(let m=492;m<=528;m+=.25){
 const y=deckHeight(x,z-m)
 assert.ok(Number.isFinite(y)&&y>height(x,z-m))
 assert.equal(blocked(x,z-m),false)
 for(const sign of [-1,1])assert.equal(blocked(x+sign*2.23,z-m),true)
}
assert.ok(deckHeight(x,z-510)-height(x,z-510)>10)
assert.equal(deckHeight(x+4,z-510),undefined)
assert.equal(deckHeight(x,z-490),undefined)
for(const winter of [false,true]){
 let planks=0,trees=0
 span({owns:()=>true,near:true,winter,paint(){},rock(){},
  fir(u,y,v,w,h){if(h>2)trees++},
  box(u,y,v,w,h,d){
   assert.ok([u,y,v,w,h,d].every(Number.isFinite))
   if(u===x&&w>4.8&&d<.3&&v<z-492&&v>z-528){
    assert.ok(Math.abs(y+h/2-deckHeight(u,v))<.03)
    planks++
   }
  }})
 assert.ok(trees>100&&planks>=36)
}
console.log('Two Baskets · 12-mile route, clear doorways and creek crossing in both seasons passed')

assert.equal(new Set(records.map(r=>r.id)).size,records.length)
assert.equal(papers.length,10)
assert.equal(new Set(papers.map(([date])=>date)).size,10)
assert.ok(papers.every(issue=>issue.length===6&&issue.every(Boolean)))
assert.ok(graves.length>=families.length)
for(const family of families){
 assert.ok(lots['lot'+family[4]])
 const ids=evidence(family)
 assert.equal(new Set(ids).size,4)
 assert.ok(ids.every(id=>byId[id]))
}
assert.deepEqual(f.chance,restoreChance())
const jpeg='data:image/jpeg;base64,/9j/2Q=='
const old=restoreChance({trust:2,dog:'home',issues:[3,3,'0',1.2,-1],found:['wire',null,'wire','bogus'],visits:['absent','lotE57','lotE57'],
 album:{fox:jpeg,horse:'<script>',other:jpeg},signatures:[null,'<reader>'],photos:['fox','bogus']})
assert.deepEqual(old,{...restoreChance(),trust:2,issues:[3],found:['wire'],visits:['lotE57'],album:{fox:jpeg},signatures:['reader'],photos:['fox']})
assert.deepEqual(restoreChance(null),restoreChance())

// Exercise the same travel and drawer commands as the field UI with only
// the journal's DOM surface stubbed. A typo in a lot key must fail here.
const el={setAttribute(){},replaceChildren(){},querySelector:()=>({focus(){}})}
globalThis.document={createElement:()=>el}
const journalCity={day:0}
const state=restoreForest(journalCity)
let here=lastChance
const move=p=>{here=safeLanding({...p})}
const book=journal({append(){}},state,{move,go:move,reset(){},resume(){},save(){}})
delete globalThis.document
const choose=id=>book.click('lc:'+id,here,[])
choose('route')
assert.match(el.innerHTML,/lc:go:bunker/)
choose('go:bunker')
assert.match(localChoices(here,[]).join(''),/Descend into Bunker 06/)
here={x:bunker.x+8,z:bunker.z}
assert.match(localChoices(here,[]).join(''),/Continue down/)
choose('out')
assert.equal(deckHeight(here.x,here.z),undefined)
choose('find:bunker')
assert.ok(!state.chance.found.includes('bunker'))
choose('in:'+bunker.id)
assert.equal(insideLot(here),bunker)
assert.match(localChoices(here,[]).join(''),/Read the watch log/)
choose('find:crawler')
assert.ok(!state.chance.found.includes('crawler'))
choose('locker')
assert.match(localChoices(here,[]).join(''),/Read the service tag/)
assert.ok(!blocked(here.x,here.z))
choose('find:crawler')
assert.match(el.innerHTML,/Holt/)
assert.ok(restoreChance(state.chance).found.includes('crawler'))
choose('close')
choose('desk')
assert.equal(insideLot(here),bunker)
here={x:bunker.x+3.1,z:bunker.z+5}
assert.ok(!blocked(here.x,here.z))
choose('find:bunker')
assert.match(el.innerHTML,/lc:tape/)
assert.match(el.innerHTML,/lc:go:wire/)
assert.ok(restoreChance(state.chance).found.includes('bunker'))
choose('close')
choose('out')
assert.equal(insideLot(here),undefined)
assert.ok(!blocked(here.x,here.z))
for(const r of records){
 choose('go:'+r.id)
 const lot=lots[r.lot]
 if(lot?.floors){
  assert.ok(localChoices(here,[]).join('').includes('"lc:in:'+lot.id+'"'),r.id)
  choose('in:'+lot.id)
  if(r.id==='crawler')choose('locker')
 }
 assert.ok(localChoices(here,[]).join('').includes('"lc:find:'+r.id+'"'),r.id)
 choose('find:'+r.id)
 assert.ok(state.chance.found.includes(r.id),r.id)
 if(r.id==='press')for(const i of papers.keys())choose('issue:'+i)
}
assert.equal(state.chance.visits.length,buildings.length)
assert.equal(state.chance.issues.length,papers.length)
assert.equal(state.chance.found.length,records.length)
for(const cmd of ['history','families','cemetery','finds','plat','gazette','wild','route','plate:0'])choose(cmd)
assert.match(el.innerHTML,/Pip/)
for(let i=1;i<=3;i++){
 book.stop()
 here=at(-27)
 const pack=townAnimals(here,0,2,750,false)
 assert.ok(pack.filter(a=>a.kind==='dog').length>=2)
 for(let repeat=0;repeat<2;repeat++)book.click('lc:birch',here,pack)
 assert.equal(state.chance.trust,i)
}
choose('dog:home')
assert.equal(state.chance.dog,'home')
const restored=restoreForest(JSON.parse(JSON.stringify(journalCity))).chance
assert.deepEqual(restored,restoreChance(state.chance))
assert.equal(restored.dog,'home')
console.log('Last Chance archive · all travel links, household evidence, editions, dog trust and save migration passed')

const gate={x,z:z+1},street=m=>({x,z:z-m})
assert.deepEqual(f.sightings,[])
assert.deepEqual(townAnimals(gate,1,2,750,true),[])
assert.deepEqual(townAnimals(sites[0],1,2,750,false),[])
const entrance=townAnimals(gate,1,2,750,false)
assert.equal(inFocus(entrance,gate,0,0,.46),'fox')
assert.equal(inFocus(entrance,gate,Math.PI,0,1.6),undefined)
assert.equal(inFocus(entrance,gate,0,.5,1.6),'raven')
assert.ok(!townAnimals(gate,1,2,1300,false).some(a=>a.kind==='raven'))
const spotted=new Set()
let hop=false,flight=false
for(const m of [-34,-1,35,53,116,155,171,185,199,270,292,322,392,474]){
 const p=street(m)
 for(let i=0;i<120;i++){
  const animals=townAnimals(p,i*.4,2,i%2?750:1300,false,undefined,i%6===0?5:0)
  const meshCounts=[0,0]
  for(const yaw of [0,.4,-.4,1.04])for(const pitch of [0,.3,.9]){
   const focus=inFocus(animals,p,yaw,pitch,1.6)
   if(focus)spotted.add(focus)
  }
  for(const a of animals){
   assert.ok(!blocked(a.x,a.z)||['raven','owl'].includes(a.kind)&&a.y>=1.79,a.kind+' at '+(a.x-x)+' / '+(z-a.z))
   if(a.kind==='hare'&&a.y>.15)hop=true
   if(a.kind==='raven'&&a.y>6)flight=true
   animalParts(a,(point,color,...coords)=>{
    meshCounts[+point]++
    assert.ok(coords.every(Number.isFinite))
    assert.ok(coords.slice(3,6).every(v=>v>0))
   })
  }
  assert.ok(meshCounts.every(n=>n<=512))
 }
}
assert.ok(hop&&flight)
assert.deepEqual(spotted,new Set(Object.keys(species)))
assert.ok(townAnimals(street(191),0,3,750,false).every(a=>a.winter))
assert.equal(townAnimals(street(279),0,3,750,false).find(a=>a.kind==='moose').antlers,false)
assert.ok(!townAnimals(at(161),0,3,750,false).some(a=>a.kind==='bear'))
assert.ok(!townAnimals(at(62),0,3,750,false).some(a=>a.kind==='salmon'))
assert.ok(!townAnimals(at(299),0,2,750,false).some(a=>a.kind==='owl'))
assert.ok(townAnimals(at(299),0,2,1300,false).some(a=>a.kind==='owl'))
assert.ok(townAnimals(at(299),0,2,750,false,undefined,4).some(a=>a.kind==='raven'&&a.moving))
assert.ok(!townAnimals(at(-27),0,2,750,false,restored).some(a=>a.kind==='dog'&&!a.variant))
assert.ok(townAnimals(at(124),0,2,750,false,{dog:'follow'}).some(a=>a.kind==='dog'&&!a.variant))
// Birch must follow the deck's walking surface rather than the creek bed.
const onBridge=townAnimals(at(509),1,2,750,false,{dog:'follow',walker:at(510)}).find(a=>a.kind==='dog')
assert.ok(Math.abs(height(onBridge.x,onBridge.z)+onBridge.y-deckHeight(onBridge.x,onBridge.z))<.001)
const roost=townAnimals(at(177),3,2,1300,false).filter(a=>a.kind==='hen')
assert.ok(roost.length>=2&&roost.every(a=>insideLot(a)?.m===177&&a.y>0))
assert.ok(townAnimals(at(161),7,2,750,false).some(a=>a.kind==='bear'&&insideLot(a)?.m===161))
const saved=JSON.parse(JSON.stringify(city))
saved.longwater.sightings=['hare','fox','fox','unknown',null]
assert.deepEqual(restoreForest(saved).sightings,['fox','hare'])
assert.deepEqual(saved.longwater.traces,[...encountered])
console.log('Last Chance wildlife · all species, trails, poses, visibility, seasons and save recovery passed')
