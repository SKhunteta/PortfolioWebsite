import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {restore,change,advance,panel,hotelDemand,waitingPassengers} from '../public/after-the-rain/airEconomy.js'
import {inHotel,airportHotels} from '../public/after-the-rain/airportHotels.js'
import {restoreNorth,nowNorth,nextNorth,routesNorth} from '../public/after-the-rain/northernRoutes.js'
import {nextOutside} from '../public/after-the-rain/outsidePorts.js'
import {restore as fishery} from '../public/after-the-rain/fisheries.js'
import {encodeCity} from '../public/after-the-rain/save.js'

function city(props={}){
 const s={location:5,cash:2000,minute:1067.4,day:0,...props}
 restoreNorth(s);restore(s);fishery(s)
 return s
}
const late=city({minute:1421})
const guests=[]
const observe=(i,x,z)=>guests.push(inHotel(5,x,z))
waitingPassengers(late,5,observe)
change(late,'lease-5')
waitingPassengers(late,5,observe)
assert.deepEqual(guests,[false,false,true,true])
const low=city({cash:0})
for(const key of ['food-8','med','clinic','mail','lease-5','stay-5','__proto__','food-11','constructor']){
 change(low,key,()=>assert.fail())
}
assert.deepEqual(low.airOps,city().airOps)
assert.equal(low.cash,0)
const s=city(),a=s.airOps
for(const key of ['med','clinic','mail','fish','food-10','lease-9','lease-5']){
 change(s,key)
 const before=structuredClone(s)
 change(s,key)
 assert.deepEqual(s,before)
}
assert.equal(a.flights.length,7)
assert.equal(a.net,-79)
assert.deepEqual(restore(structuredClone(s)),a)
const fish=a.flights.find(f=>f.key==='fish')
assert.equal(fish.depart,nextOutside(11,nowNorth(s)+30).depart)
const route=(from,to)=>routesNorth.find(r=>!r.sea&&r.from===from&&r.to===to)
const food=a.flights.find(f=>f.key==='food')
const feeder=nextNorth(route(5,9),nowNorth(s)+30)
assert.equal(food.arrive,nextNorth(route(9,10),feeder.arrive+30).arrive)
const setTime=n=>{s.day=Math.floor(n/1440);s.minute=n%1440;return advance(s)}
const first=a.flights[0].arrive
assert.equal(setTime(first-1),undefined)
assert.match(setTime(first),/community shifts/)
assert.equal(s.north.towns[8].volunteers,3)
assert.equal(setTime(first),undefined)
setTime(1439)
assert.equal(a.completed.fish,1)
assert.equal(a.completed.med,1)
assert.ok(!('trust' in s))
assert.equal(a.nights,0)
setTime(1440)
assert.equal(a.nights,9)
assert.equal(setTime(1440),undefined)
assert.deepEqual(restore(structuredClone(s)),a)
s.north.towns[10].stock=20
setTime(food.arrive)
assert.equal(s.north.towns[10].stock,21)
assert.equal(s.north.towns[10].freight,1)
while(a.flights.length)setTime(a.flights[0].arrive)
assert.deepEqual(a.completed,{med:1,clinic:1,mail:3,food:1,fish:1})
assert.equal(s.cash,2000+a.net)
assert.equal(hotelDemand(5,3).weather,true)
assert.ok(hotelDemand(5,3).guests>hotelDemand(5,0).guests)
const empty=city()
empty.fishery.coho=empty.fishery.limit=0
empty.fishery.market=true
change(empty,'fish')
assert.equal(empty.airOps.flights.length,0)
const malformed=city({airOps:{flights:[null,{},fish,{...fish,cases:55},{...fish,key:'constructor'}],hotels:[9,9,23],net:Infinity}})
assert.deepEqual(malformed.airOps.flights,[fish])
assert.deepEqual(malformed.airOps.hotels,[9])
assert.equal(malformed.airOps.net,0)
const html=panel(city(),{btn:key=>key,row:(x,y)=>x+y,money:String})
for(const key of ['med','clinic','mail','food-10','fish','lease-9','stay-5'])assert.ok(html.includes('airOps-'+key))

const g=await loadGame(`
 export {action,state,panel,restoreCity,parseCity,pos,blocked,save}
 export function start(){town=state.location=5;build()}
`)
const query=document.querySelector
document.querySelector=k=>['#buildingName','#leaseInfo'].includes(k)?null:query(k)
function checkHotel(id){
 const {x,z}=airportHotels[id]
 assert.equal(g.panel,'')
 assert.ok(inHotel(id,g.pos.x,g.pos.z))
 assert.ok(!g.blocked(g.pos.x,g.pos.z))
 // Walk in from the public curb, through the lobby and into the room.
 for(let i=0;i<=12;i++)assert.ok(!g.blocked(x,z+1.5-i*.25))
 for(let i=0;i<=10;i++)assert.ok(!g.blocked(x+i*.25,z-1.5))
 assert.ok(g.blocked(x+3.5,z-3),'Bed must be solid')
}
g.start()
const legacy=g.parseCity(encodeCity(g.state))
delete legacy.airOps
delete legacy.airline
delete legacy.airPostcards
g.restoreCity(legacy)
assert.equal(legacy.airline.points,0)
assert.equal(legacy.airPostcards,0)
assert.deepEqual(legacy.airOps,g.state.airOps)
g.action('departures')
g.action('airOps')
assert.equal(g.panel,'airOps')
g.action('airOps-food-8')
const booked=g.state.airOps.flights[0]
const copy=g.parseCity(encodeCity(g.state))
g.restoreCity(copy)
assert.deepEqual(copy.airOps,g.state.airOps)
g.action('airOps-wait')
assert.equal(nowNorth(g.state),booked.arrive)
assert.equal(g.state.north.towns[8].stock,8)
g.action('airHotel')
checkHotel(5)
g.action('airCheckIn')
assert.equal(g.panel,'airOps')
g.action('airOps-stay-5')
checkHotel(5)
assert.equal(g.state.day,1)
assert.equal(g.state.minute,300)
assert.equal(g.state.airOps.stays,1)
assert.equal(g.state.airOps.net,-4)
g.action('north-board')
g.action('north-board'+route(5,9).id)
g.action('north-arrive')
assert.equal(g.state.north.at,9)
g.action('airOps')
g.action('airOps-lease-9')
g.action('airHotel')
checkHotel(9)
g.action('airCheckIn')
g.action('airOps-stay-9')
checkHotel(9)
assert.equal(g.state.airOps.stays,2)
assert.ok(g.state.airOps.nights>0)
assert.equal(g.state.minute,300)
assert.equal(g.state.north.at,9)
// The Northern Lights shortcut moves the same-day clock even when paused.
g.action('north-board'+route(9,5).id)
g.action('north-arrive')
g.state.speed=0
g.action('dusk')
g.action('airOps')
g.action('airOps-med')
const pending=g.parseCity(encodeCity(g.state))
const med=pending.airOps.flights.find(f=>f.key==='med')
assert(med&&med.arrive<g.state.day*1440+1380)
const charged=g.state.cash
g.action('weather')
g.action('aurora')
assert.equal(g.state.airOps.completed.med,1)
assert(!g.state.airOps.flights.some(f=>f.key==='med'))
assert.equal(g.state.cash,charged)
g.action('dusk')
g.action('aurora')
assert(g.save())
const resumed=await loadGame('export {state} // reload after time shortcut')
assert.equal(resumed.state.airOps.completed.med,1)
assert.equal(resumed.state.cash,charged)
// Older saves may still have an unsettled arrival from earlier today.
pending.minute=1380
g.restoreCity(pending)
assert.equal(pending.airOps.completed.med,1)
assert(!pending.airOps.flights.some(f=>f.key==='med'))
assert.equal(pending.cash,charged)
console.log('Air dispatch passed · health, mail, produce, exports, weather, lodging, saves and clock')
