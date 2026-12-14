import assert from 'node:assert/strict'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {initHousing} from '../public/after-the-rain/housing.js'
import {initPeople,meet,roster,record,relatives,relation,friends} from '../public/after-the-rain/people.js'
import {itinerary,milestones} from '../public/after-the-rain/routines.js'
import {preset} from '../public/after-the-rain/plots.js'
import {initEconomy,settle} from '../public/after-the-rain/economy.js'
import {firms,invite} from '../public/after-the-rain/commerce.js'
import {sectorFor,sectors} from '../public/after-the-rain/premises.js'
import {powerReport} from '../public/after-the-rain/industry.js'
import {locals,localRoll} from '../public/after-the-rain/locals.js'
import {season,seasons,restoreSeason,firstDry,calls,callAt} from '../public/after-the-rain/seasons.js'
import {discover,initFound,progress} from '../public/after-the-rain/postcards.js'
import {walks,localWalks,album,localMoment,column,yardNews,yardOptions} from '../public/after-the-rain/sound.js'
import {fieldBook,nearby} from '../public/after-the-rain/fieldBook.js'
import {streetMoment,streetObjects} from '../public/after-the-rain/streetObjects.js'

const coords=Array.from({length:24},(_,i)=>({x:i*8-50,z:0,angle:0,name:'Block '+i}))
function restore(s){
 normalizeRegion(s)
 restoreSeason(s)
 initHousing(s,coords,1750)
 initPeople(s,coords)
 initEconomy(s)
 initFound(s)
 return s
}
const load=s=>restore(JSON.parse(JSON.stringify(s)))
const s=restore({day:0,minute:600,transit:0,trust:70,weather:0,region:newRegion(),
 lots:coords.map(()=>({...preset(1),h:5,set:0})),jobs:[],cash:2000,found:['snow']})
assert.deepEqual(s.sound,{view:0})
assert.equal(season(s).month,11)
assert.deepEqual(load({...s,sound:{view:-1,dry:500}}).sound,{view:0})
assert.deepEqual(progress(s),{found:1,total:50})
assert.equal(locals.length,44)
assert.equal(new Set(locals.map(p=>p.id)).size,locals.length)
assert.equal(s.people.cast.length,16)
for(const p of locals){
 const resident=roster(s).get(p.id)
 assert.equal(resident.name,p.name)
 assert.equal(resident.want,p.want)
 assert.equal(localRoll[p.d].length,({4:9,5:11})[p.d]??6)
}
const etta=locals.find(p=>p.name==='Etta Rill').id
meet(s,etta,'Stillwater')
Object.assign(s.people.pages[etta],{star:true,memo:'Two steps up'})
record(s,etta,'At the bridge.')
s.people.photos.push({id:etta,day:0,place:'Stillwater',img:'data:image/jpeg;base64,MTIz'})
const again=load(s)
assert.deepEqual(again.people.pages[etta],JSON.parse(JSON.stringify(s.people.pages[etta])))
assert.deepEqual(again.people.photos,s.people.photos)
assert.deepEqual(again.people.cast,s.people.cast)
const family=roster(s).get(localRoll[3][0].id)
const [son]=relatives(s,family)
assert.equal(son.name,'Nico Pell')
assert.equal(relation(family,son),'Child')
assert.equal(relation(son,family),'Parent')
const winter=load(s)
winter.sound.view=6
winter.minute=1028
milestones(winter,coords,1021)
const reader=localRoll[7][2].id
assert.equal(friends(winter,reader).length,2)
milestones(winter,coords,1021)
assert(friends(load(winter),reader).every(f=>f.count===1))
assert(winter.people.pages[reader].events.some(([,line])=>line.includes('Spruce Books')))
const ferry=structuredClone(s.region.sea)
for(let d=0;d<370;d++){
 const day={...s,day:d}
 const f=season(day)
 const month=new Date(Date.UTC(2042,10,13+d)).getUTCMonth()+1
 assert.equal(f.ships,month>=5&&month<=9)
 if(f.springWeekend){
  day.weather=2
  if(!day.sound.dry){
   day.sound.view=1
   firstDry(day)
   assert.equal(day.sound.dry,undefined)
   day.sound.view=0
   firstDry(day)
   assert.equal(season(day).festival,1)
  }else{
   firstDry(day)
   assert.notEqual(season(day).festival,1)
  }
 }
}
assert(s.sound.dry)
delete s.sound.dry
for(const view of seasons.keys()){
 s.sound.view=view
 assert.equal(load(s).sound.view,view)
 const f=season(s)
 assert.equal(f.call,[2,3,4].includes(view))
 for(const p of locals){
  const steps=itinerary(s,roster(s).get(p.id),coords)
  assert(steps.length>=9&&steps.every((a,i)=>!i||a.t>steps[i-1].t),p.name+' '+view)
 }
 for(const [d,start,end,visitors] of calls){
  const arrival=callAt(s,d,start)
  assert.equal(callAt(s,d,start-1),null)
  assert.equal(callAt(s,d,end),null)
  if(f.call){
   assert.equal(arrival.visitors,visitors)
   assert.equal(arrival.retained+arrival.outside,40*visitors)
   if(d===7)assert.equal(visitors,0)
   else assert(arrival.retained<arrival.outside)
  }else assert.equal(arrival,null)
  assert(column(s,d).every(Boolean))
  let batches=0,parts=0
  const count=()=>parts++
  streetObjects(s,d,{box:count,quad:count,pole:count,sign:count,facade:(x,z,a,draw)=>draw(),end:()=>batches++})
  assert(batches<=(d?2:15)&&parts<(d?90:380),[d,batches,parts].join('/'))
 }
}
// Exercise the active frame, including both sides of the hockey curfew.
const actors={people:Array(33).fill({}),liner:{},clockPin:{},evening:{net:{},stall:{}},
 residents:{kids:Array(4).fill({body:{},leg:{}})},hockey:{stick:{},puck:{}}}
function frame(d,minute,x,z){
 const items=[]
 const push=(mesh,...values)=>{
  assert(mesh&&values.every(Number.isFinite))
  items.push(mesh)
 }
 streetMoment({...s,minute},d,7,{x,z},actors,push,()=>{},()=>{})
 return items
}
for(const minute of [959,960,1259,1260]){
 assert.equal(frame(0,minute,28,0).includes(actors.hockey.puck),minute>=960&&minute<1260)
}
assert(frame(0,1067,97,-29).includes(actors.evening.stall))
assert(frame(0,600,-59,-6).includes(actors.clockPin))
assert(!frame(0,600,-59,-78).includes(actors.liner))
assert.deepEqual(s.region.sea,ferry)
s.sound.view=2
assert.equal(powerReport(s).shore,0)
// Docked liners come from shoreScene and the sail-by from streetMoment.
// Check the combined frame to catch missing ships and double rendering.
const {loadGame}=await import('./headless-game.mjs')
const game=await loadGame(`
 export function visit(d,view){
  state.sound.view=view
  town=d
  pos.set(0,1.67,0)
  build()
 }
 export function shipsAt(minute){
  state.minute=minute
  moveActors(1/60)
  const liners=moving.filter(([mesh])=>mesh===actors.liner)
  const ramps=Object.entries(actors.cruise.ramps)
  return {
   liners:liners.map(([,x,y,z])=>[x,y,z]),
   gangways:moving.flatMap(([mesh])=>ramps.filter(([,r])=>r===mesh).map(([id])=>Number(id)))
  }
 }
`)
for(const [d,start,end] of calls){
 const port=[0,5,6].includes(d)
 for(const view of [2,4,5]){
  game.visit(d,view)
  for(const minute of [start-1,start,(start+end)/2,end-1,end]){
   const {liners,gangways}=game.shipsAt(minute)
   const active=view!==5&&minute>=start&&minute<end
   const label='District '+d+' / '+seasons[view]+' / minute '+minute
   assert.equal(liners.length,active&&(port||d===7)?1:0,label+' · ship count')
   assert(liners.every(position=>position.every(Number.isFinite)),label+' · ship position')
   assert.deepEqual(gangways,active&&port?[d]:[],label+' · gangway')
  }
 }
}
s.region.industry.plant=true
for(const [minute,load] of [[359,0],[360,3],[719,3],[720,3],[989,3],[990,0],[1120,0]]){
 s.minute=minute
 assert.equal(powerReport(s).shore,load)
}
s.sound.view=0
assert.equal(walks.length,25)
assert.equal(new Set(walks.map(p=>p.go)).size,walks.length)
for(const w of walks){
 assert(localWalks[w.d].includes(w)&&localMoment(s,w))
 assert.equal(nearby(w.d,w.x,w.z),w)
 const snap={town:w.d,x:w.x,z:w.z}
 const found=()=>s.found.includes('sound-'+w.key)
 discover(s,{...snap,onStreet:false})
 assert(!found())
 discover(s,{...snap,onStreet:true})
 assert(found())
}
assert.equal(load(s).found.filter(id=>id.startsWith('sound-')).length,25)
const read=()=>fieldBook(s,4,'iceprint',()=> '')
assert.match(read(),/3 \/ 3/)
s.found=s.found.filter(id=>id!=='sound-'+album[0])
assert.doesNotMatch(read(),/3 \/ 3/)
const yard=load(s)
for(const [,plan] of yardOptions){
 Object.assign(yard.lots[2],plan)
 assert(yardNews(yard))
}
assert.equal(firms.length,13)
assert.equal(sectors.length,36)
for(const [k,f] of firms.entries()){
 const copy=load(s)
 assert(invite(copy,0,2,k))
 assert.equal(copy.cash,s.cash-f.grant)
 const reopened=load(copy)
 reopened.housing.cycle++
 settle(reopened,coords)
 const tenant=reopened.lots[2].tenants[0]
 assert.equal(tenant.k,sectorFor(k))
 assert.equal(tenant.name,f.name)
 assert.equal(load(reopened).lots[2].tenants[0].name,f.name)
}
console.log('Calendar, cruise calls, ferries, hydro, street budgets, residents, walks, album, grants and saves passed')
