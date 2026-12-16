import {baseItinerary,commuteEnd} from './routines.js'
import {roster} from './people.js'
import {bikeShift} from './bikes.js'
import {roadWeather} from './roadEnvironment.js'
import {driveCost,isAvailable} from './ownership.js'
import {accessAt,canDrive} from './sprawl.js'
import {destinationParking,parkingEffects,curbPoint} from './parking.js'

const plans=new WeakMap()
const mainland=[0,2,3,4,5]
const {round,max,min,hypot}=Math
const cents=n=>round(n*100)/100
const seed=(n,k=0)=>(Math.imul(n^k,2654435761)>>>0)%101
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
// Street blocks stand for a wider catchment in the daily commute model.
const km=(a,b)=>cents(max(.1,distance(a,b)*.022))
export const modeName={drive:'Car',walk:'Walk',bike:'Bicycle',transit:'Transit'}

// Detailed schedules are only needed for travelers competing for a car and
// for story journeys. Index other workers by their place of employment once,
// so the calendar can skip years without materializing every work shift.
function district(s,d,coords){
 const sites=d?s.region.plots[d]:s.lots,work=new Map(),addresses=d?sites:coords
 const fallback=[]
 sites.forEach((q,i)=>{
  if(q.style<4)fallback.push(i)
  for(const tenant of q.tenants||[])if(tenant)for(const id of tenant.staff||[])work.set(id,i)
 })
 const curb=parkingEffects(s.region,d)
 return {addresses,work,fallback,access:new Map(),weather:roadWeather(s,d),
  bike:bikeShift(s.region.bikes,d)-curb.bike,walk:curb.walk,
  lines:s.region.lines.some(l=>l.id===d),policy:s.region.roads}
}

function alternative(s,p,context,home,work){
 const {weather,bike,walk,policy}=context
 const amount=km(home,work)
 let access=context.access.get(home)
 if(!access)context.access.set(home,access=accessAt(s,p.d,home.x,home.z))
 const edge=max(0,access.commute-12)
 const wet=s.weather===0?.15:weather.delay-1
 const preference=seed(p.id,0x75fb)
 const minutes=max(3,round(2*amount*(p.age>=70?17:13)*(1+wet)+edge*.7))
 let score=minutes+policy*3-walk+(preference<32?-8:0)
 const best={mode:'walk',minutes,cost:0,reason:minutes<30?'It’s a short walk from home.':'Walking keeps the trip free.',access}
 if(p.age>=12&&p.age<76&&(bike>0||bike===0&&preference>=32&&preference<45&&wet<.2)){
  const time=round(7+amount*7*(1+wet*2)+edge*.55)
  const cycling=time+15-bike+(bike>0?0:9)+(preference>=32&&preference<57?-11:0)
  if(cycling<score){
   score=cycling
   Object.assign(best,{mode:'bike',minutes:time,reason:bike?'A local bike route saves time on this trip.':'Cycling in mixed traffic is quicker than walking today.'})
  }
 }
 if(p.access==='yes'||p.house!=null&&(s.region.rail[p.d]||context.lines)){
  const time=round(18+amount*4+edge*.3+(context.lines?0:5)-(!p.d?s.transit*3:0))
  const cost=p.age<18||p.age>=66?1:3
  const transit=time+cost*2+(preference>=57&&preference<80?-9:0)
  if(transit<score){
   score=transit
   Object.assign(best,{mode:'transit',minutes:time,cost,reason:'Local service is within reach and saves time.'})
  }
 }
 best.score=score
 return best
}

// Preserve short walks for breaks, switching tasks and going out for lunch.
// Park through the shift, then take the car on the last errand and back home.
function route(steps){
 const legs=[]
 for(let i=1;i<steps.length-1;i++){
  if(steps[i].how!=='walk')continue
  const next=steps[i+1]
  if(i===1||next.how==='private'||i===steps.length-4&&next.task!=='lunch')legs.push(i)
 }
 // A shift with no evening errand has its return from lunch in this
 // position. It stays on foot, with the car still at work.
 if(legs.length===3&&['lunch','smoke'].includes(steps[legs[1]-1].task))legs.splice(1,1)
 return legs
}
function overnight(s,c,context){
 if(c.site===-1)return {x:0,z:c.d?63:-82}
 if(c.site===-3)return curbPoint(s,c.d,c.bay)
 return context.addresses[c.site]
}
function quoteTour(s,p,c,steps,legs,book,context){
 let originParking,search=0,fees=0,kms=0,minutes=0
 const trips=[],weather=context.weather,base=overnight(s,c,context)||steps[0].to
 for(let j=0;j<legs.length;j++){
  const i=legs[j],a=steps[i],b=steps[i+1],home=j===legs.length-1
  const parking=home?null:book.quote(b.to.x,b.to.z,b.t,steps[legs[j+1]].t,c)
  if(!home&&!parking)return null
  const from=originParking||base,to=parking||base
  const hunting=parking?.search||0
  const length=cents(km(from,to)+.18*hunting)
  const driving=max(2,round((3+length*2.2)*weather.delay+hunting))
  const walk=(originParking?.walk??Math.ceil(distance(from,a.to)/68))+(parking?.walk??Math.ceil(distance(to,b.to)/68))
  const duration=driving+walk
  const start=j===0?max(steps[0].t+1,b.t-duration):a.t
  const end=home?min(1439,start+duration):b.t
  const fee=parking?.fee||0
  trips.push({index:i,start,end,driver:p.id,car:c.id,d:p.d,fromX:from.x,fromZ:from.z,x:to.x,z:to.z,
   km:length,search:hunting,fee,home,destination:b.to.label,bay:parking?.bay,parking,originParking})
  minutes+=duration
  search+=hunting
  fees+=fee
  kms+=length
  originParking=parking
 }
 const cost=cents(fees+driveCost(c,kms,c.ev?1/weather.range:1))
 const budget=p.h?p.h.pay-p.h.rent:2500
 const priceWeight=budget<1100?5:budget<2500?2.7:1.15
 const score=minutes+priceWeight*cost+(1-context.policy)*7-(seed(p.id,0x75fb)>=80?10:0)
 return {mode:'drive',car:c.id,shared:c.owner!==p.id,score,cost,minutes,trips,search,fees,km:cents(kms)}
}

function chooseCar(s,plan,p,options,steps,best,context){
 if(!canDrive(s,p))return best
 const legs=route(steps)
 if(legs.length<2||steps.at(-1).how!=='private')return best
 let selected=null,reason
 for(const c of options){
  if(!isAvailable(c)){reason='The household car needs repairs.';continue}
  const existing=plan.cars.get(c.id)
  if(existing?.some(q=>q.end>steps[1].t&&q.start<steps.at(-1).t)){
   reason='Another household member needs the car at this time.'
   continue
  }
  const offered=quoteTour(s,p,c,steps,legs,plan.parking[p.d],context)
  if(!offered){reason='No suitable parking space is available for the whole outing.';continue}
  if(existing?.length&&existing.at(-1).end>offered.trips[0].start){
   reason='The household car is still out.'
   continue
  }
  if(offered.score>=best.score){
   reason=offered.fees?'The hourly parking fee adds to the trip cost.':offered.search>4?'Finding parking would take too long.':'The car would cost more time or money.'
   continue
  }
  if(!selected||offered.score<selected.score)selected=offered
 }
 if(!selected){
  if(reason)best.reason=reason
  return best
 }
 selected.access=best.access
 selected.reason=selected.shared?'Sharing the household car fits today’s schedule.':'The car saves time after allowing for parking and fuel.'
 for(const trip of selected.trips)if(trip.parking)plan.parking[p.d].reserve(trip.parking)
 const assignments=plan.cars.get(selected.car)||[]
 assignments.push(...selected.trips)
 plan.cars.set(selected.car,assignments)
 return selected
}

function remember(plan,p,choice){
 plan.people.set(p.id,choice)
 const t=plan.towns[p.d]
 t[choice.mode]++
 if(choice.mode!=='drive')return
 if(choice.shared)t.shared++
 t.km=cents(t.km+choice.km)
 t.search+=choice.search
 t.fees+=choice.fees
}

// The plan is derived, not saved. A daily rebuild is deterministic and never
// mutates mileage, household money or the parking authority's accounts.
export function buildTravel(s,people,coords){
 const plan={coords,cars:new Map(),people:new Map(),towns:[],parking:[],fleet:s.vehicles,day:s.day,
  weather:s.weather,roads:s.region.roads,revision:s.economy?.revision,transit:s.transit,view:s.sound?.view,
  service:s.people.service,hold:s.people.hold,yard:s.region.industry.yard,ferry:s.region.sea.levels[0]}
 const districts=[],byOwner=new Map(),pending=[]
 for(const d of mainland){
  districts[d]=district(s,d,coords)
  plan.parking[d]=destinationParking(s,d,coords)
  plan.towns[d]={walk:0,bike:0,transit:0,drive:0,shared:0,search:0,fees:0,km:0}
 }
 for(const c of s.vehicles.cars)if(c.owner!=null)byOwner.set(c.owner,c)
 for(const p of people.values()){
  const context=districts[p.d]
  if(!context||p.age<6||p.status!=='housed')continue
  const options=[]
  for(const id of p.members||[p.id]){
   const car=byOwner.get(id)
   if(car)options.push(car)
  }
  let steps=options.length||p.age<18||p.house!=null||p.role>=0||p.h?.commuteFrom!=null||p.job==='University student'?baseItinerary(s,p,coords):null
  if(steps){
   const end=commuteEnd(steps)
   if(end<2)continue
   if(end<steps.length-1)steps=steps.slice(0,end+1)
  }
  if(steps?.some(a=>a.how==='train'||a.how==='boat'||a.how==='bus')){
   remember(plan,p,{mode:'transit',fixed:true,reason:'A scheduled connection links both ends of this trip.'})
   continue
  }
  const {addresses,work,fallback}=context
  const home=steps?.[0]?.to||addresses[p.i]
  let workplace=work.get(p.id)
  // Match the regular work and school assignment in routines.js, skipping
  // the resident's own building without allocating an array per person.
  if(workplace==null){
   const own=fallback.indexOf(p.i),count=fallback.length-(own<0?0:1)
   const index=count?p.id%count:-1
   workplace=fallback[own>=0&&index>=own?index+1:index]
  }
  const target=steps?.[2]?.to||(p.age>=66?(p.d?{x:7,z:6}:{x:-59,z:12}):addresses[workplace])||
   (p.d?{x:7,z:6}:{x:-6.6,z:6})
  if(!home)continue
  const best=alternative(s,p,context,home,target)
  if(options.length&&steps.length>=5){
   pending.push({p,options,steps,best,priority:seed(p.id,s.day)})
  }else remember(plan,p,best)
 }
 // Priority rotates daily, so one partner cannot permanently monopolize a
 // shared car. The same day always resolves the same way after a reload.
 pending.sort((a,b)=>a.priority-b.priority||a.p.id-b.p.id)
 for(const {p,options,steps,best} of pending)
  remember(plan,p,chooseCar(s,plan,p,options,steps,best,districts[p.d]))
 plans.set(s,plan)
 return plan
}

export function travelPlan(s){
 const plan=plans.get(s)
 if(!plan)return
 if(plan.fleet!==s.vehicles||plan.day!==s.day||plan.weather!==s.weather||plan.roads!==s.region.roads||
  plan.revision!==s.economy?.revision||plan.transit!==s.transit||plan.view!==s.sound?.view||
  plan.service!==s.people.service||plan.hold!==s.people.hold||plan.yard!==s.region.industry.yard||
  plan.ferry!==s.region.sea.levels[0])
  return buildTravel(s,roster(s),plan.coords)
 return plan
}
export function carLocation(s,id,minute=s.minute){
 const legs=travelPlan(s)?.cars.get(id)
 let prev
 if(legs)for(const trip of legs){
  if(minute<trip.start)break
  if(minute<trip.end)return {kind:'drive',trip,u:(minute-trip.start)/(trip.end-trip.start)}
  prev=trip
 }
 if(prev?.parking)return {kind:'visitor',trip:prev,parking:prev.parking}
 return {kind:'home'}
}
