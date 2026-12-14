import {deckPrice,deckSpaces} from './parking.js'
import {roadImpact,stacked,liftPrice} from './highways.js'

// North Basin shares Alderton's fleet. Only the human-driven portion turns
// over as local stations change. The autonomous portion is always electric.
const mainland=[0,2,3,4,5]
export function restoreFleet(saved){
 const mix=Array(6).fill(20)
 if(Array.isArray(saved))for(const id of mainland){
  const n=saved[id]
  if(Number.isFinite(n)&&n>=0&&n<=100)mix[id]=n
 }
 return mix
}
const humanShare=(r,id)=>r.humanEV?.[id===1?0:id]??20
const combined=(r,human)=>25*r.auto+human*(4-r.auto)/4
export const evShare=(r,id=0)=>combined(r,humanShare(r,id))
export const percent=n=>Math.round(n*10)/10+'%'
export const station=p=>p?.style===6&&(p.fuel===1||p.fuel===2)?p.fuel:0
export const uses=['Surface parking','EV charging station','Gas station','Parking lifts','Multistory garage']
export const lotUse=p=>station(p)||(stacked(p)?3:deckSpaces(p)?4:0)
export const equipment=p=>[0,95,145,liftPrice,deckPrice][lotUse(p)]
export function setUse(p,n){
 delete p.fuel;delete p.stack;delete p.deck
 if(p.style!==6)return
 if(n===3)p.stack=true
 if(n===4)p.deck=true
 if(n===1||n===2)p.fuel=n
}

function counts(sites){
 let chargers=0,pumps=0
 for(const p of sites){
  const kind=station(p)
  if(kind===1)chargers++
  if(kind===2)pumps++
 }
 return {chargers,pumps}
}
// Home charging and off-map suppliers retain some demand for both fuels.
// With no player-built sites the starting balance is 20% EVs among humans.
const preference=(chargers,pumps)=>100*(.5+chargers)/(2.5+chargers+pumps)
export function advanceFleet(r,lots){
 if(r.auto===4)return
 for(const id of mainland){
  const {chargers,pumps}=counts(id?r.plots[id]:lots)
  const current=r.humanEV[id],target=preference(chargers,pumps)
  // About 93% of the adjustment happens in the first 30 civic days.
  r.humanEV[id]=Math.abs(target-current)<.01?target:current+(target-current)/12
 }
}

// Local sites share customers. Each site serves up to 80 vehicles per day.
// Off-map household charging and existing suppliers cover residual demand.
export function localFuel(r,id,sites){
 const {chargers,pumps}=counts(sites)
 const share=evShare(r,id),demand=100+20*(r.roads-1)+4*roadImpact(r,id,sites).demand
 const electric=Math.round(demand*share/100)
 const charging=Math.min(80*chargers,electric)
 const gas=Math.min(80*pumps,demand-electric)
 return {chargers,pumps,charging,gas,load:Math.ceil(charging/80),
  fees:Math.round(charging/10)+Math.round(gas/12),upkeep:2*chargers+3*pumps}
}
export function fuelReport(r,lots=[]){
 const result={load:0,fees:0,upkeep:0,charging:0,gas:0}
 for(const id of mainland){
  const sites=id?r.plots[id]:lots
  if(!sites.some(station))continue
  const local=localFuel(r,id,sites)
  for(const key in result)result[key]+=local[key]
 }
 return result
}
export function fuelPanel(state,id,{row,btn,money}){
 const r=state.region,sites=id?r.plots[id]:state.lots
 const f=localFuel(r,id,sites)
 const share=evShare(r,id)
 const forecast=(ev,gas)=>percent(combined(r,preference(f.chargers+ev,f.pumps+gas)))
 return row('Electric cars now',percent(share))+row('Gas cars now',percent(100-share))+
 (r.auto===4?'<p>Every car is autonomous and electric. Gas stations have no customers until human drivers return.</p>':
  '<p>Drivers favor the fuel that’s easier to find in town. Most of the change happens in 30 days. All autonomous cars are electric, including Pip’s.</p>'+
  '<small>Projected EV share</small>'+row('Current stations',forecast(0,0))+
  row('Add one charging station',forecast(1,0))+row('Add one gas station',forecast(0,1)))+
 '<hr><small>Local stations</small>'+
 row('Charging stations · visits/day',f.chargers+' · '+f.charging)+row('Gas stations · visits/day',f.pumps+' · '+f.gas)+
 row('Charging demand',f.load+' MW')+row('Daily fees before power',money(f.fees))+row('Daily upkeep',money(f.upkeep))+
 btn('placeEV','Preview EV charging station','primary')+btn('placeGas','Preview gas station','action')+
 '<p>Each site can serve 80 cars a day. Chargers add to grid demand. Gas stations reduce the nature score. Look for teal lights on EVs and roof sensors on autonomous cars.</p>'+
 btn('metro','Map · Change autonomous share','action')+btn('hydro','View electricity demand','action')
}
export function useOptions(p,id,field,choose){
 const n=lotUse(p)
 const detail=[
  'Six spaces. Add lifts to double capacity or choose a station to serve drivers.',
  'Fast chargers add $95k and cost $2k a day plus power. Up to 80 visits per day and 1 MW of demand. More chargers encourage drivers to switch to EVs.',
  'Gas pumps add $145k and cost $3k a day. Up to 80 visits per day. Nature −3. More pumps encourage human drivers to choose gas cars.',
  'Twelve spaces for an extra $'+liftPrice+'k. Each lift lot costs $2k a day and brings more cars. The first two per town earn $3k each per day in fees.',
  'Four floors add $'+deckPrice+'k and cost $4k/day. Eighteen resident spaces and six visitor spaces. Set public rates under Parking policy.'
 ]
 return field('Lot use',choose(id,uses,n))+'<p>'+detail[n]+'</p>'
}

// Inside the same six-bay footprint as the surface lot, clear of its planting strip.
export function stationScene(kind,{box,sign,name}){
 const ev=kind===1,trim=ev?0x287d75:0xb64e34,ink=ev?'#13635c':'#96341f',dark=0x28383e
 box(0,4.05,-2.78,16.6,.32,6.32,0xe7e3d6)
 box(0,4.32,-2.78,16.64,.32,6.36,trim)
 sign(0,4.25,.43,8.5,.82,name||(ev?'SOUND   /   EV CHARGING':'SOUND   /   GAS'),ink)
 for(const x of [-5.33,0,5.33]){
  box(x,2,-4.65,.28,4,.28,dark)
  box(x,3.85,-2.4,2.8,.08,.33,0xffe4ae,1)
  box(x,.16,-2.7,1.14,.2,3.22,0xc9c4b7)
  box(x,1.18,-1.78,ev?.72:1.04,1.96,.68,0xf2edd8)
  box(x,.74,-1.41,ev?.72:1.04,.91,.08,trim)
  box(x,1.61,-1.41,.57,.52,.08,dark)
  box(x,1.66,-1.36,.4,.16,.04,ev?0x83f8de:0xffd176,1)
  for(const k of [-1,1]){
   box(x+k*.67,1.18,-1.71,.08,1.31,.08,dark)
   box(x+k*.53,1.84,-1.71,.36,.09,.09,dark)
   box(x+k*.52,.54,-1.71,.36,.09,.09,dark)
  }
 }
}
