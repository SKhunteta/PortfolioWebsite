import {carLocation,travelPlan} from './travelChoices.js'
import {overnightCurb,deckSpaces,extraBays} from './parking.js'
import {canDrive} from './sprawl.js'
import {isAvailable,canAfford,fitsBay,registerCar,retired,vehicleRows} from './ownership.js'
import {garage} from './garages.js'
import {station} from './fuel.js'
import {stacked} from './highways.js'

const mainland=[0,2,3,4,5]
export const plate=id=>'ATR-'+String(id).padStart(5,'0')
// Pip's on-demand service has its own depot berth even when the regional
// autonomous traffic setting is zero. No private car can claim that berth.
export const pipCar=Object.freeze({id:1,owner:null,ev:true,d:0,site:-2,bay:1})
const valid=n=>Number.isSafeInteger(n)&&n>=1&&n<1e12

export function spaces(p,d,i){
 if(Number.isInteger(p.exitIndex))return 0
 if(p.style===7)return 1
 if(p.style!==6)return garage(p).spaces+extraBays(p)
 if(station(p)||!d&&i>=24&&!p.newWork&&!stacked(p)&&!deckSpaces(p))return 0
 if(deckSpaces(p))return deckSpaces(p)
 return stacked(p)?12:6
}
function inventory(s,d){
 const sites=d?s.region.plots[d]:s.lots
 const shared=[],privateBays=new Map()
 // Pre-existing off-street spaces remain finite when the last editable lot
 // becomes a park, a business or a charging station.
 const base=d?8:28
 for(let bay=1;bay<=base;bay++)shared.push({site:-1,bay})
 for(let bay=1;bay<=overnightCurb(s.region,d);bay++)shared.push({site:-3,bay})
 let total=shared.length
 sites.forEach((p,site)=>{
  const n=spaces(p,d,site)
  if(!n)return
  const list=Array.from({length:n},(_,i)=>({site,bay:i+1}))
  if(p.style===6)shared.push(...list)
  else privateBays.set(site,list)
  total+=n
 })
 function kind({site,bay}){
  if(site===-3)return 'curb'
  const p=sites[site]
  if(p&&stacked(p))return 'lift'
  if(p?.style<4&&(p.garage===2||bay>garage(p).spaces))return 'underground'
  return 'standard'
 }
 return {shared,privateBays,total,kind}
}
const fleetCache=new WeakMap()
// Reconcile at the same boundary as the resident roster. Never trust a
// saved bay, owner or fuel type without checking the current district.
export function syncVehicles(s,people){
 const prior=s.vehicles,seen=new Set([pipCar.id]),owners=new Map(),autos=Array.from({length:6},()=>[])
 let serial=valid(prior?.serial)?prior.serial:1
 for(const c of Array.isArray(prior?.cars)?prior.cars:[]){
  if(!valid(c?.id)||seen.has(c.id)||!mainland.includes(c.d)||typeof c.ev!=='boolean')continue
  seen.add(c.id);serial=Math.max(serial,c.id)
  if(c.owner===null&&c.ev)autos[c.d].push(c)
  else if(people.has(c.owner)&&!owners.has(c.owner))owners.set(c.owner,c)
 }
 const adults=Array.from({length:6},()=>[])
 for(const p of people.values())if(p.status==='housed'&&adults[p.d]&&canDrive(s,p))adults[p.d].push(p)
 const cars=[],districts=[]
 for(const d of mainland){
  const {shared,privateBays,total,kind}=inventory(s,d)
  const households=new Map()
  const peopleHere=adults[d],drivers=[],assigned=new Set()
  const fraction=s.region.auto/4
  const limit=total-Math.round(total*fraction)
  const candidates=peopleHere.filter(p=>owners.has(p.id)).concat(peopleHere.filter(p=>!owners.has(p.id)))
  const assign=(p,bays)=>{
   if(!bays?.length||drivers.length>=limit)return
   const old=owners.get(p.id)
   const priorBay=old?.d===d?bays.findIndex(b=>b.site===old.site&&b.bay===old.bay):-1
   const home=p.h||p,other=households.get(home)||0
   let i=priorBay>=0?priorBay:0
   if(old&&!fitsBay(old,kind(bays[i])))i=Math.max(0,bays.findIndex(b=>fitsBay(old,kind(b))))
   if(!old&&!canAfford(s,p,other,{d,...bays[i]}))return
   const spot=bays.splice(i,1)[0]
   const keep=old&&!retired(old)&&fitsBay(old,kind(spot))
   const car={id:keep?old.id:++serial,d,owner:p.id,ev:old?.ev??false,...spot}
   households.set(home,other+registerCar(car,old,p,kind(spot),!prior))
   drivers.push(car)
   assigned.add(p.id)
  }
  for(const p of candidates)assign(p,privateBays.get(p.i))
  for(const p of candidates){
   if(drivers.length>=limit||!shared.length)break
   if(!assigned.has(p.id))assign(p,shared)
  }
  // Whole vehicles approximate the local adoption curve. A trade-in
  // retires the old plate. A move alone never changes the plate.
  const target=Math.round(drivers.length*(s.region.humanEV?.[d]??20)/100)
  let delta=target-drivers.filter(c=>c.ev).length
  for(let i=drivers.length-1;delta&&i>=0;i--){
   const c=drivers[i]
   if(c.ev===(delta>0))continue
   if(owners.get(c.owner)?.id===c.id)c.id=++serial
   c.ev=delta>0
   registerCar(c,null,people.get(c.owner),kind(c),!prior)
   delta+=delta>0?-1:1
  }
  const available=[...shared,...Array.from(privateBays.values()).flat()]
  const n=Math.min(available.length,total-limit)
  const pods=available.slice(0,n).map((space,i)=>{
   const old=autos[d][i],type=kind(space)
   const keep=old&&!retired(old)&&fitsBay(old,type)
   const car={id:keep?old.id:++serial,d,owner:null,ev:true,...space}
   registerCar(car,old,null,type,!prior)
   return car
  })
  const local=[...drivers,...pods]
  cars.push(...local)
  districts[d]={total,cars:local,drivers,pods}
 }
 s.vehicles={serial,cars,settled:Number.isInteger(prior?.settled)&&prior.settled<=s.day?prior.settled:-1}
 fleetCache.set(s,districts)
}

// Only unbooked autonomous cars rotate through service. A private car
// moves on the same clock as its driver, including stops away from home.
export function traffic(s,d){
 const district=fleetCache.get(s)?.[d]
 if(!district)return
 const plan=travelPlan(s),minute=Math.floor(s.minute)
 if(district.plan===plan&&district.minute===minute)return district
 const {cars,pods}=district
 const active=[],parked=[],driving=[],ambient=[],trips=new Map(),visitors=new Map(),visits=new Map()
 const hour=Math.floor(minute/60),shift=s.day*12+Math.floor(hour/2)
 const pool=pods.filter(c=>isAvailable(c)&&!plan?.cars.has(c.id))
 const quota=Math.ceil(pool.length*(hour<6||hour>=22?.18:hour<10||hour>=16&&hour<20?.82:.55))
 const available=new Set()
 for(let i=0;i<quota;i++)available.add(pool[(shift+i)%pool.length])
 for(const c of cars){
  const where=plan?.cars.has(c.id)&&isAvailable(c)?carLocation(s,c.id,minute):null
  if(where?.kind==='drive'){
   active.push(c)
   trips.set(c.id,where.trip)
  }else if(available.has(c))active.push(c)
  else{
   if(where?.kind==='visitor')visitors.set(c.id,where.parking)
   parked.push(c)
  }
 }
 // A brief stop near the end of a trip. Drivers in the register keep
 // their reservation while at a pump or charger.
 const sites=d?s.region.plots[d]:s.lots
 for(const [site,p] of sites.entries()){
  const fuel=station(p)
  if(!fuel)continue
  const car=active.find(c=>{
   if(c.ev!==(fuel===1)||visits.has(c.id))return false
   const leg=trips.get(c.id)
   return leg?leg.end-minute<=2:(minute+site+c.id)%15<4
  })
  if(car)visits.set(car.id,site)
 }
 for(const c of active)if(!visits.has(c.id)){
  driving.push(c)
  if(!trips.has(c.id))ambient.push(c)
 }
 return Object.assign(district,{plan,minute,active,parked,driving,visitors,visits,ambient,trips,onRoad:new Set(driving.map(c=>c.id))})
}

export function bayName(s,c,address){
 if(c.site===-3)return 'Curb permit · '+c.bay
 if(c.site===-2)return 'Pip’s depot · 1'
 if(c.site===-1)return (c.d?'Main Street lot':'North Basin deck')+' · '+c.bay
 const p=(c.d?s.region.plots[c.d]:s.lots)[c.site]
 const label=p.style===7?'Driveway':deckSpaces(p)?'Deck '+Math.ceil(c.bay/6)+' · Bay':p.style===6?stacked(p)?'Lift':'Bay':c.bay>garage(p).spaces?'Annex · Bay':p.garage===2?'B'+Math.ceil(c.bay/4)+' · Bay':'Ground · Bay'
 return address(c.d,c.site)+' · '+label+' '+c.bay
}
export function carRecord(s,c,{row,address}){
 const t=traffic(s,c.d),visit=t.visits.get(c.id),visitor=t.visitors.get(c.id),trip=t.trips.get(c.id)
 return row(plate(c.id),c.ev?'Electric':'Gas')+vehicleRows(s,c,row)+
  (visit!=null?row(c.ev?'Charging':'Getting gas',address(c.d,visit)):'')+
  (visitor?row('Visiting',visitor.site===-1?'Station lot · '+visitor.bay:visitor.site===-3?'Curb · '+visitor.bay:address(c.d,visitor.site)+' · '+visitor.bay):'')+
  (trip?row('Destination',trip.destination)+(trip.driver!==c.owner?'<small>Shared household trip</small>':''):'')+
  row(visitor||visit!=null||c.repairDays?'Reserved':t.onRoad.has(c.id)?'Driving · reserved':'Parked',bayName(s,c,address))
}
function entry(s,c,{btn,row,address,people}){
 return '<article class="report"><div data-car-record="'+c.id+'">'+carRecord(s,c,{row,address})+'</div>'+
  (c.owner===null?'<small>Autonomous · Shared fleet</small>':btn('ps-'+c.owner,'Owner · '+people.get(c.owner).name,'action'))+'</article>'
}
export function registry(s,d,page,{btn,row,address,people},id){
 const t=traffic(s,d)
 if(!t)return '<p>No road cars here.</p>'
 if(id){
  const c=t.cars.find(car=>car.id===id)
  return (id===pipCar.id?row(plate(id),'Pip’s autonomous EV')+row('Reserved',bayName(s,pipCar,address)):
   c?entry(s,c,{btn,row,address,people}):'<p>This vehicle has left the fleet.</p>')+btn('cars-all','All cars & parking','action')
 }
 const last=Math.max(0,Math.ceil(t.cars.length/8)-1),index=Math.min(page,last)
 let out=row('Assigned spaces',t.cars.length+' / '+t.total)+row('Parked · out','<span id="registerFleet">'+t.parked.length+' · '+t.active.length+'</span>')+
 row('Resident · autonomous',t.drivers.length+' · '+t.pods.length)+row('EVs · gas cars',t.cars.filter(c=>c.ev).length+' · '+t.cars.filter(c=>!c.ev).length)+
 '<p>Tap a car in street view to see its record. Every car keeps its bay while driving. Residents get first choice at home. If a space closes, cars without another bay leave the fleet.</p>'+
 '<small>Vehicle register · '+(index+1)+' / '+(last+1)+'</small>'
 for(const c of t.cars.slice(index*8,index*8+8))out+=entry(s,c,{btn,row,address,people})
 return out+'<div class="buttons">'+(index?btn('cars-prev','Previous'):'')+(index<last?btn('cars-next','Next cars'):'')+'</div>'+
 '<hr><small>Regional service · Separate from local traffic</small>'+row(plate(pipCar.id),'Pip’s autonomous EV')+row('Reserved',bayName(s,pipCar,address))+
 btn('fuel','EV charging & gas stations','action')+btn('buildMenu','Build parking','action')
}
