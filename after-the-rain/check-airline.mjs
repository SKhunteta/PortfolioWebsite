import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {awardFlight,boardingPass,boardingCall,airlinePanel,normalizeAirline,redeemAir} from '../public/after-the-rain/airline.js'
import {routesNorth} from '../public/after-the-rain/northernRoutes.js'
import {northernPanel} from '../public/after-the-rain/northernPanel.js'
import {outsideBoard} from '../public/after-the-rain/outsidePorts.js'
import {encodeCity} from '../public/after-the-rain/save.js'

// Exercise legacy saves, untrusted imports, all routes and the bounded ledger.
const old={}
normalizeAirline(old)
assert.deepEqual(old.airline,{points:0,flights:0,passes:[],wing:false})
assert.match(redeemAir(old),/300 more/)
const corrupt={airline:{points:-1,wing:'yes',passes:[{},null,{from:5,to:12,number:'EA 101<script>',depart:5}]}}
assert.deepEqual(normalizeAirline(corrupt),old.airline)
const {departures,arrivals}=outsideBoard(1440)
for(const {r,depart} of [...departures,...arrivals]){
 assert.ok(boardingPass(r,depart).includes(r.number))
 assert.equal(awardFlight(old,r,depart),250)
 assert.equal(awardFlight(old,r,depart),0)
}
for(const r of routesNorth){
 if(r.sea){
  assert.equal(boardingPass(r,1440),'')
  assert.equal(awardFlight(old,r,1440),0)
 }else{
  const html=boardingPass(r,1440)
  assert.ok(html.includes(boardingCall(r))&&html.includes('Seat '))
  assert.match(html,r.to===10||r.from===10?/Inlet Air/:/Ellis Air/)
  assert.ok(awardFlight(old,r,1440)>0)
 }
}
for(const to of [6,7])for(const r of [{from:5,to},{from:to,to:5}]){
 assert.match(boardingPass(r,2000),/Island Air/)
 assert.equal(awardFlight(old,r,2000),50)
}
assert.equal(old.airline.flights,24)
assert.equal(old.airline.passes.length,12)

// Play two actual legs, cash in the points from a remote airport, and check
// the extra camera back in Port Ellis. Early exits earn no Sound Loop credit.
const g=await loadGame(`
 export {action,state,btn,row,parseCity,restoreCity,panel,excursion,actors,pos,flyCamera}
 export function start(){town=state.location=5;build()}
`)
const select=document.querySelector
document.querySelector=q=>['#buildingName','#leaseInfo'].includes(q)?null:select(q)
g.start()
const s=g.state
assert.ok(g.actors.ellis.uniform?.n&&g.actors.bush.uniform?.n)
const board=()=>northernPanel(s,5,'board',0,g.btn,g.row)
const fly=to=>{
 const r=routesNorth.find(r=>r.from===s.north.at&&r.to===to&&!r.sea)
 assert.ok(board().includes('Coast Club'))
 assert.match(northernPanel(s,5,'ticket',r.id,g.btn,g.row),/Boarding pass/)
 g.action('north-board'+r.id)
 assert.ok(s.north.trip)
 const wallet=s.airline.flights
 assert.match(board(),/Boarding pass/)
 g.action('north-arrive')
 assert.equal(s.north.at,to)
 assert.equal(s.airline.flights,wallet+1)
}
fly(9)
fly(10)
g.action('airline')
assert.equal(g.panel,'airline')
assert.match(airlinePanel(s,g.btn),/Inlet Air/)
assert.equal(s.airline.points,325)
g.action('redeemAir')
g.action('redeemAir')
assert.equal(s.airline.points,25)
assert.equal(s.airline.wing,true)
const copy=g.parseCity(encodeCity(s))
g.restoreCity(copy)
assert.deepEqual(copy.airline,s.airline)
fly(9)
fly(5)
const points=s.airline.points,loops=s.region.life[5].flights||0
g.action('soundFlight')
g.action('seat')
assert.equal(g.excursion.seat,true)
g.action('seat')
assert.equal(g.excursion.wing,true)
g.flyCamera(g.excursion,.1)
assert.ok([g.pos.x,g.pos.y,g.pos.z].every(Number.isFinite))
g.action('seat')
assert.ok(!g.excursion.seat&&!g.excursion.wing)
g.action('leaveOuting')
assert.equal(s.airline.points,points)
assert.equal(s.region.life[5].flights||0,loops)
g.action('soundFlight')
g.flyCamera(g.excursion,165)
assert.equal(s.airline.points,points+50)
assert.equal(s.region.life[5].flights,loops+1)
console.log('Coast Club passes, PA captions, remote redemption, save recovery and EA 21 wingtip view passed')
