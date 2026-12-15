import assert from 'node:assert/strict'
import {loadGame} from './headless-game.mjs'
import {outsidePorts,outsideBoard,nextOutside} from '../public/after-the-rain/outsidePorts.js'
import {nowNorth} from '../public/after-the-rain/northernRoutes.js'
import {encodeCity} from '../public/after-the-rain/save.js'

// These IDs also select the postcard bits and the routes in saved passes.
assert.deepEqual(outsidePorts.map(p=>[p.id,p.name,p.code]),[
 [11,'Kingsound','KSD'],[12,'Crown Inlet','CIN'],[13,'Knik Harbor','KNH']
])

// Each service appears once, even at the threshold between two days.
for(const now of [0,389.99,390,390.01,640,690,691,1439.95,1440,345677]){
 const {departures,arrivals}=outsideBoard(now)
 for(const [board,key] of [[departures,'depart'],[arrivals,'arrive']]){
  assert.equal(new Set(board.map(f=>f.r.number)).size,6)
  for(const [i,f] of board.entries()){
   assert.ok(f[key]>=now&&f[key]<now+1440)
   assert.equal(f.arrive-f.depart,f.port.minutes)
   if(i)assert.ok(board[i-1][key]<f[key])
  }
 }
 for(const p of outsidePorts)assert.deepEqual(nextOutside(p.id,now),departures.find(f=>f.r.to===p.id))
}
const inbound=outsideBoard(640).arrivals[0]
assert.ok(inbound.depart<640&&inbound.arrive>640)
assert.ok(nextOutside(inbound.port.id,640,true).depart>640)

const g=await loadGame(`
 export {state,action,parseCity,restoreCity,validCity,blocked,pos}
 export function open(){town=state.location=5;build();airportVisit('gate');action('departures');return airportPanel()}
 export function outsidePage(){return outsidePanel(state,outsideView,btn,row)}
`)
const select=document.querySelector
document.querySelector=q=>['#buildingName','#leaseInfo'].includes(q)?null:select(q)
assert.match(g.open(),/data-act="outside"/)
g.action('outside')
const s=g.state
let count=0
for(const p of outsidePorts)for(const city of [false,true]){
 const now=nowNorth(s),flight=nextOutside(p.id,now)
 const key=flight.r.id+'-'+flight.depart,choice=key+(city?'-visit':'')
 const home=nextOutside(p.id,flight.arrive+(city?300:p.turn),true)
 assert.ok(g.outsidePage().includes('outside-ticket-'+key+'"'))
 g.action('outside-ticket-'+key)
 if(city)g.action('outside-ticket-'+choice)
 assert.match(g.outsidePage(),/Boarding pass/)
 assert.ok(g.outsidePage().includes('PEL → '+p.code))
 assert.ok(g.outsidePage().includes('outside-fly-'+choice+'"'))
 assert.equal(nowNorth(s),now)
 g.action('outside-fly-'+choice)
 count++
 assert.equal(nowNorth(s),home.arrive)
 assert.equal(s.north.trip,null)
 assert.equal(s.location,5)
 assert.ok(!g.blocked(g.pos.x,g.pos.z))
 assert.equal(s.airline.flights,2*count)
 assert.equal(s.airline.passes[0].depart,home.depart)
 assert.equal(s.airline.passes[1].depart,flight.depart)
 assert.ok(g.outsidePage().includes('Postcard from '+p.name))
 g.action('outside-fly-'+choice)
 assert.equal(nowNorth(s),home.arrive)
 assert.equal(s.airline.flights,2*count)
 g.action('outside-postcards')
 assert.ok(g.outsidePage().includes('Postcards · '+count+' / 6'))
 g.action('outside')
}
assert.equal(s.airPostcards,63)
const copy=g.parseCity(encodeCity(s))
assert.ok(g.validCity(copy))
g.restoreCity(copy)
assert.equal(copy.airPostcards,63)
assert.equal(copy.airline.flights,12)
console.log('Outside flights passed · six daily rotations, in-flight arrivals, two return options, six collectible postcards, passes and saves')
