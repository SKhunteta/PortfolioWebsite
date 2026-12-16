import assert from 'node:assert/strict'
import {roadWeather,roadMaintenance,roadExposure,roadSound,toggleBarrier,environmentPanel,barrierScene} from '../public/after-the-rain/roadEnvironment.js'
import {livability} from '../public/after-the-rain/livability.js'
import {newRegion,normalizeRegion} from '../public/after-the-rain/region.js'
import {initHousing,asking} from '../public/after-the-rain/housing.js'
import {preset} from '../public/after-the-rain/plots.js'
import {initEconomy,markets} from '../public/after-the-rain/economy.js'
import {initPeople} from '../public/after-the-rain/people.js'

const s={day:0,region:newRegion(),lots:[preset(2)],cash:100,weather:2}
const r=s.region,coords=[{x:19,z:35}]
const near=()=>roadExposure(s,0,19,35,s.lots[0])
const lease=()=>asking(s,coords,2000,0,0,s.lots[0])
const clear=roadWeather(s,0)
assert.equal(roadMaintenance(s),0)
s.weather=3
const rain=roadWeather(s,2),flood=roadWeather(s,0)
assert.ok(flood.delay>rain.delay&&rain.delay>clear.delay)
assert.ok(flood.wear>rain.wear&&rain.wear>clear.wear)
assert.ok(roadMaintenance(s)>0)
assert.equal(roadWeather(s,1),flood)
assert.equal(roadWeather(s,6),clear)
s.weather=4
const snow=roadWeather(s,4)
s.sound={view:6}
const ice=roadWeather(s,4)
assert.ok(ice.delay>snow.delay&&snow.delay>clear.delay)
assert.ok(ice.range<snow.range&&snow.range<clear.range)
const coldCare=roadMaintenance(s)
const original=lease(),local=near()
r.highways[3]=0
const fresh=near()
assert.ok(fresh.noise>local.noise&&fresh.exhaust>local.exhaust)
assert.ok(fresh.noise>roadExposure(s,0,124,-92).noise)
assert.equal(roadExposure(s,0,124,-92).rent,0)
r.highways[3]=90
assert.ok(near().tires>fresh.tires&&near().rent>fresh.rent)
assert.ok(roadMaintenance(s)>coldCare)
assert.equal(roadExposure(s,7,0,0).tires,0)
const mixed=near(),rent=lease()
assert.ok(rent<original)
const health=()=>livability(s,0).factors.Healthcare
const grade=health()
r.auto=4
assert.equal(near().exhaust,0)
assert.equal(near().tires,mixed.tires)
assert.ok(health()>grade)
r.auto=1
s.lots[0].trees=6
assert.ok(near().tires<mixed.tires&&near().noise<mixed.noise)
s.lots[0].trees=0
s.gardens=[{style:10,species:0,health:100,growth:100,x:19,z:37}]
assert.ok(near().noise<mixed.noise&&near().exhaust<mixed.exhaust)
s.gardens=[]
assert.match(toggleBarrier(s,0),/Insufficient/)
assert.equal(s.cash,100)
assert.equal(lease(),rent)
const volume=roadSound(s,0,19,35)
s.cash=400
s.weather=2
assert.equal(roadMaintenance(s),0)
assert.match(toggleBarrier(s,0),/installed/)
assert.equal(s.cash,282)
assert.equal(roadMaintenance(s),1)
assert.ok(near().noise<mixed.noise&&roadSound(s,0,19,35)<volume)
assert.equal(near().exhaust,mixed.exhaust)
assert.ok(lease()>rent&&lease()<original)
const view=environmentPanel(s,0,{coords,address:()=> 'Cedar House',row:(a,b)=>a+b,btn:(a,b)=>a+b,money:v=>'$'+v+'k'})
for(const label of ['Cedar House','Remove sound walls','Exhaust','tire dust','Asking rent'])assert.ok(view.includes(label))
let bars=0
const kit={box(){bars++},facade(x,z,a,draw){draw()},end(){}}
barrierScene(s,0,kit)
assert.ok(bars>0)
const copy=structuredClone(s)
normalizeRegion(copy)
assert.equal(copy.region.life[0].soundWall,true)
assert.deepEqual(roadExposure(copy,0,19,35,copy.lots[0]),near())
assert.match(toggleBarrier(s,1),/removed/)
assert.equal(s.cash,282)
assert.equal(roadMaintenance(s),0)
bars=0
barrierScene(s,0,kit)
assert.equal(bars,0)
assert.equal(lease(),rent)
r.highways[3]=null
assert.equal(lease(),original)
const factors=()=>livability(s,4).factors
const baseline=factors()
r.parking=Array.from({length:6},()=>({curb:0}))
r.parking[4].curb=1
assert.ok(factors().Walkability<baseline.Walkability)
r.parking[4].curb=2
assert.ok(factors().Nature<baseline.Nature)
r.parking[4].curb=3
assert.ok(factors().Walkability<baseline.Walkability)
// The same café loses local customers only after a busy interchange opens.
const block={...preset(3),set:0,h:18},city={region:newRegion(),lots:[block],day:0,minute:630,transit:0,weather:2,trust:70,jobs:[]}
const places=[{x:9,z:44,name:'Terminal Café',angle:0}]
initHousing(city,places,1800)
initPeople(city,places)
initEconomy(city)
block.tenants=[{k:0,staff:[],jobs:1}]
const footfall=()=>markets(city,places)[0].busy[0].customers
const typical=footfall()
city.region.highways[3]=90
const heavy=footfall()
assert.ok(heavy<typical)
city.region.auto=4
assert.ok(footfall()>heavy)
console.log('Local highway noise, asking rents, EV tire dust, tree cover, curb choices, footfall, snow, ice, rain, floods, road spending and saved sound walls passed')
