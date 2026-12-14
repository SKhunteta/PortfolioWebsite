import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {roster,friends} from '../public/after-the-rain/people.js'
import {itinerary,activity} from '../public/after-the-rain/routines.js'
import {facilities,mobility} from '../public/after-the-rain/communitySites.js'
import {localDay,upgrade,barriers,homePoint,communityNight,invalidate,accessibleBus} from '../public/after-the-rain/community.js'
import {playBeat} from '../public/after-the-rain/communityScene.js'
import {communityPanel} from '../public/after-the-rain/communityPanel.js'
import {preset,restore,priceOf} from '../public/after-the-rain/plots.js'
import {dateOf} from '../public/after-the-rain/calendar.js'
import {encodeCity,decodeCity} from '../public/after-the-rain/save.js'

const game=await loadGame(`
 export {state,coords,restoreCity,validCity,advanceDays,btn,row,simulate,submit,communityAction,price}
 export function performance(){
  state.minute=1260
  moveActors(0)
  return moving.filter(([mesh])=>actors.community.instruments.includes(mesh)).length
 }
 export function visit(d){town=d;build()}
`)
const {state:s,coords}=game
const query=document.querySelector
document.querySelector=id=>id==='#buildingName'?null:query(id)
const report=()=>localDay(s,0,coords)
const start=report()
assert(start.live&&start.show&&start.venue.indoor)
assert.equal(start.performers.length,3)
assert(start.performers.every(p=>activity(s,p,coords,1260).music!==undefined))
game.communityAction('2')
game.communityAction('gig')
assert.equal(game.performance(),3)
const sounds=[]
assert(playBeat(start,4,start.venue,(...args)=>sounds.push(args)))
assert(sounds.length>=2)
assert(!playBeat(start,4,{x:300,z:300},()=>assert.fail()))
for(const d of [0,2,3,4,5,6,7]){
 const day=localDay(s,d,coords)
 for(const g of day.totals)assert(g.placed<=g.need&&g.placed<=g.seats)
 for(let i=0;i<3;i++)assert(!/NaN|undefined/.test(communityPanel(s,d,coords,i,game)))
}
assert.deepEqual([...new Set(start.residents.map(mobility))].sort(),[0,1,2,3])
const blocked=v=>v.residents.filter(p=>barriers(s,p,homePoint(s,p,coords),v.center).length)
const before=blocked(start).length
assert(before>0)
for(let i=0;i<=5;i++){
 const cash=s.cash
 assert(upgrade(s,0,i))
 assert(!upgrade(s,0,i))
 assert(s.cash<cash)
}
assert.equal(blocked(report()).length,0)
s.region.lines.push({id:0,path:[[0,0],[0,80]],stops:[0,80]})
assert(accessibleBus(s,0,{x:1,z:2},{x:0,z:80}))
s.region.lines.pop()

// Build all six through Alderton's real desk, including construction timers.
for(const [k,f] of facilities.entries()){
 const p=preset(17+k)
 assert.deepEqual(restore([p]),[p])
 assert.equal(priceOf(p),f.cost)
 game.communityAction(k<3?'0':'2')
 game.communityAction('build'+k)
 assert.equal(game.price().cost,f.cost)
 game.submit()
 assert.equal(s.jobs[0].p.style,10+k)
 game.simulate(7)
 assert.equal(s.jobs.length,0)
 assert(game.validCity(s))
}
const built=report()
assert.equal(built.campuses.length,3)
assert.equal(built.stages.length,1)
assert.equal(built.rooms.length,1)
assert.equal(built.stores.length,1)
assert(built.teachers.size)
assert(built.totals.every(g=>g.need===g.placed))
const ids=[...built.groups.values()].find(ids=>ids.length>1)
const pupil=roster(s).get(ids[0])
assert(itinerary(s,pupil,coords).some(a=>a.label==='Lunch with classmates'))
game.advanceDays(5)
assert(friends(s,ids[0]).some(q=>q.person?.id===ids[1]&&q.count>=3))
const saved=decodeCity(encodeCity(s))
game.restoreCity(saved)
assert.deepEqual(saved.community,s.community)
const legacy=decodeCity(encodeCity(s))
delete legacy.community
game.restoreCity(legacy)
assert.equal(legacy.community.towns[0].access,0)
assert.equal(localDay(legacy,0,coords).campuses.length,3)
const band=s.community.towns[0]
for(let day=0;day<450;day++){
 const v=report(),date=dateOf(s.day)
 if(v.festival)assert(date.getUTCMonth()===6&&date.getUTCDay()===6)
 if([0,6].includes(date.getUTCDay()))assert(!v.enrollment.get(pupil.id).attend)
 communityNight(s,coords)
 s.day++
}
assert(band.albums&&band.reunions&&band.shows&&band.fans>=500&&band.festivalYear)
assert(band.history.length<=12)
for(const d of [2,3,4,5,6,7]){
 const list=s.region.plots[d],old=list.length
 for(let i=0;i<6;i++)list.push({...preset(17+i),x:60+i*18,z:-70,r:i%4})
 invalidate(s)
 game.visit(d)
 assert.equal(localDay(s,d,coords).campuses.length,3)
 list.length=old
}
console.log('School construction, class friendships, upgrades, live music, festival, band careers, regional scenes and saves passed')
