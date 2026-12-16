// The airport desk books space on existing services. Bookings run independently
// of the player's journey, including during calendar skips and ferry crossings.
import {northName,nowNorth,stampNorth,nextNorth,routesNorth,portsNorth} from './northernRoutes.js'
import {nextOutside,outsideBoard} from './outsidePorts.js'
import {report} from './fisheries.js'
import {airportHotels} from './airportHotels.js'

const {min,max,floor,ceil}=Math
const day=1440
const hubs=[5,9],hotels={5:airportHotels[5].name,9:airportHotels[9].name}
const services={med:'Medical evacuation',clinic:'Visiting specialist',mail:'Air mail',food:'Fresh produce',fish:'Seafood export'}
const names=id=>id===11?'Kingsound':northName(id)
const credit=(a,s,n)=>{s.cash+=n;a.net+=n}
const whole=(v,lo,hi,otherwise=0)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi?v:otherwise
const getRoute=(from,to)=>routesNorth.find(r=>!r.sea&&r.from===from&&r.to===to)

export function restore(s){
 const old=s.airOps||{},now=nowNorth(s)
 const a=s.airOps={
  flights:[],last:{},completed:{},net:whole(old.net,-1e9,1e9),
  hotels:hubs.filter(id=>Array.isArray(old.hotels)&&old.hotels.includes(id)),
  nights:whole(old.nights,0,1e9),stays:whole(old.stays,0,1e9),
  // A normal save has already processed all previous midnights.
  paidThrough:s.day-1
 }
 for(const key of Object.keys(services)){
  a.last[key]=whole(old.last?.[key],0,s.day,-1)
  a.completed[key]=whole(old.completed?.[key],0,1e9)
 }
 if(Array.isArray(old.flights))for(const f of old.flights.slice(0,7)){
  if(typeof f?.key!=='string'||!Object.hasOwn(services,f.key))continue
  const {key,id,depart,arrive,cases}=f
  if(!(key==='fish'?id===11&&whole(cases,1,12):[8,9,10].includes(id)))continue
  if(!whole(arrive,s.day*day,floor(now)+32*day)||whole(depart,0,arrive-1,-1)<0)continue
  if(a.flights.some(p=>p.key===key&&(key!=='mail'||p.id===id)))continue
  a.flights.push({key,id,depart,arrive,cases:key==='fish'?cases:0})
 }
 a.flights.sort((a,b)=>a.arrive-b.arrive)
 // Older saves could contain a paid flight left pending by a same-day clock jump.
 if(a.flights[0]?.arrive<=now)advance(s)
 return a
}

// Allow time to unload and change aircraft at Black Bear. All times include
// the same weather holds and cancellations shown on the passenger board.
function inbound(id,time){
 const first=nextNorth(getRoute(5,id===10?9:id),time)
 const final=id===10?nextNorth(getRoute(9,10),first.arrive+30):first
 return {id,depart:first.depart,arrive:final.arrive}
}
function quote(s,key,id){
 const a=s.airOps,now=nowNorth(s),week=floor(s.day/7)
 const last=a.last[key]
 if(a.flights.some(f=>f.key===key)||last===s.day)return
 if(key==='mail'&&last>=0&&s.day-last<3)return
 if((key==='med'||key==='clinic')&&floor(last/7)===week)return
 // Dedicated medevac crews can leave without waiting for a scheduled flight.
 if(key==='med'){
  const origin=[10,9,8][week%3]
  return {cost:6,flights:[{id:origin,depart:ceil(now)+20,arrive:ceil(now)+20+[55,85,145][origin-8]}]}
 }
 if(key==='clinic')return {cost:4,flights:[inbound(8+week%3,now+30)]}
 if(key==='food'&&[8,9,10].includes(id)&&s.north.towns[id].stock<21)
  return {cost:3,flights:[inbound(id,now+30)]}
 if(key==='mail')return {cost:2,flights:[8,9,10].map((to,i)=>inbound(to,now+30+i*day))}
 if(key==='fish'){
  // Charge for carrying an existing wholesale order, never for selling
  // the same catch twice. Pier sales and the smokehouse get first pick.
  const {packed,canned}=report(s),cases=min(12,packed+canned)
  if(!cases)return
  const {depart,arrive}=nextOutside(11,now+30)
  return {cost:0,flights:[{id:11,cases,depart,arrive}]}
 }
}
const handling=cases=>ceil(cases/3)
function settle(s,f){
 const {key,id,arrive,cases}=f,a=s.airOps,p=s.north.towns[id]
 a.completed[key]++
 if(key==='mail'){credit(a,s,3);return names(id)+' · Mail delivered · +$3k'}
 if(key==='fish'){
  const fee=handling(cases)
  credit(a,s,fee)
  return 'Kingsound · '+cases+' seafood cases unloaded · +$'+fee+'k'
 }
 if(key==='med'){
  return names(id)+' · Patient transferred to Port Ellis'
 }
 if(key==='clinic'){
  p.volunteers+=3
  return names(id)+' · Specialist arrived · 3 community shifts'
 }
 const added=min(3,21-p.stock)
 p.stock+=added;p.freight++;p.last=max(p.last,arrive)
 return names(id)+' · Produce delivered · '+added+' days added'
}

// Local lodging partners hold rooms for late connections and passengers
// displaced by an actual last-flight cancellation. No lease, no city charge.
export function hotelDemand(id,date){
 const start=date*day,end=start+day
 const incoming=id===5?outsideBoard(start).arrivals.filter(t=>t.r.from===11).at(-1):
  nextNorth(getRoute(8,9),start)
 const to=id===5?9:10,connection=getRoute(id,to)
 const stranded=incoming.arrive<end&&nextNorth(connection,incoming.arrive+30).depart>=end
 const last=nextNorth(connection,start+connection.times.at(-1)*60)
 const weather=last.missed?.scheduled<end
 const guests=(stranded?(id===5?6:3):0)+(weather?(id===5?8:4):0)
 return {guests,weather,to,fee:ceil(guests/6),
  first:min(weather?last.missed.scheduled:Infinity,stranded?incoming.arrive:Infinity)}
}
// Two travelers from a missed connection wait in the terminal until rooms
// are secured. Show them at the night desk during the check-in window.
const deskCache=new Map()
export function waitingPassengers(s,id,person){
 const night=s.day-(s.minute<300?1:0)
 if(night<0)return
 let desk=deskCache.get(id)
 if(desk?.night!==night){
  desk={night,...hotelDemand(id,night)}
  deskCache.set(id,desk)
 }
 const waited=nowNorth(s)-desk.first
 if(waited<0)return
 const room=s.airOps.hotels.includes(id)
 if(room&&waited>90)return
 const hotel=airportHotels[id]
 const [x,z]=room?[hotel.x-2.45,hotel.z-1.73]:id===5?[-24,-146]:[9,-128]
 person(28,x,z,Math.PI)
 person(30,x-.97,z+.22,2.35)
}
export function advance(s){
 const a=s.airOps,now=nowNorth(s)
 if(!(a.flights[0]?.arrive<=now)&&a.paidThrough>=floor(now/day)-1)return
 const messages=[]
 while(a.flights[0]?.arrive<=now)messages.push(settle(s,a.flights.shift()))
 if(a.paidThrough<floor(now/day)-1){
  a.paidThrough=floor(now/day)-1
  for(const id of a.hotels){
   const {guests,fee}=hotelDemand(id,a.paidThrough)
   if(!guests)continue
   credit(a,s,fee);a.nights+=guests
   messages.push(hotels[id]+' · '+guests+' guests · +$'+fee+'k')
  }
 }
 if(messages.length)return messages.join(' / ')
}

const canStay=(s,id)=>s.location===5&&s.north.at===id&&hubs.includes(id)&&!s.north.trip
const wake=s=>(s.day+(s.minute>=300?1:0))*day+300
export function change(s,action,wait){
 const a=s.airOps
 if(s.north.trip)return 'Finish the trip first.'
 const [key,value]=action.split('-'),id=Number(value)
 if(key==='wait'&&a.flights.length&&wait){
  const f=a.flights[0]
  wait(f.arrive)
  return services[f.key]+' · '+names(f.id)+' · Complete'
 }
 const stay=key==='stay'&&canStay(s,id)&&typeof wait==='function'
 const lease=key==='lease'&&hubs.includes(id)&&!a.hotels.includes(id)
 const q=quote(s,key,id)
 if(!stay&&!lease&&!q)return 'No dispatch available. Check the current board.'
 const cost=stay?(a.hotels.includes(id)?0:1):lease?32:q.cost
 if(cost>0&&cost>s.cash)return 'The treasury needs $'+cost+'k.'
 credit(a,s,-cost)
 if(stay){
  a.stays++;wait(wake(s))
  return hotels[id]+' · 05:00 · Breakfast is ready.'
 }
 if(lease){
  a.hotels.push(id);a.hotels.sort()
  return hotels[id]+' · Overnight rooms secured'
 }
 a.last[key]=s.day
 for(const f of q.flights)a.flights.push({key,cases:0,...f})
 a.flights.sort((a,b)=>a.arrive-b.arrive)
 return services[key]+' · Booked'
}

export function panel(s,{btn,row,money}){
 const a=s.airOps,now=nowNorth(s)
 const link=(key,label,style='action')=>btn('airOps-'+key,label,style)
 const route=f=>f.key==='med'?names(f.id)+' → Port Ellis':names(f.id)+(f.id===10?' via Black Bear':'')
 const arrival=q=>stampNorth(q.flights[0].arrive)
 const card=(title,copy,controls='')=>'<article class="report"><h3>'+title+'</h3><p>'+copy+'</p>'+controls+'</article>'
 const med=quote(s,'med'),clinic=quote(s,'clinic'),mail=quote(s,'mail'),fish=quote(s,'fish')
 const cases=fish?.flights[0].cases
 let h='<small>'+names(s.north.at)+' · '+stampNorth(now)+'</small><h2>Air dispatch</h2>'+
  row('City budget · Beta',money(s.cash))+row('Air services · Net to date',(a.net<0?'−':'+')+money(Math.abs(a.net)))
 if(a.flights.length){
  h+='<small>Manifest · Arrival times</small>'+a.flights.map(f=>row(services[f.key]+' · '+route(f),stampNorth(f.arrive))).join('')+
   link('wait','Wait for next arrival','primary')+'<p>Waiting advances the whole city clock. Flights also run while you are away.</p>'
 }
 h+='<hr><small>Health service · Weekly requests</small>'
 if(med)h+=card('Medical evacuation',names(med.flights[0].id)+' clinic needs a transfer to Port Ellis. The air ambulance can leave in 20 minutes. Arrival '+arrival(med)+'.',
  link('med','Send the air ambulance · $6k'))
 if(clinic)h+=card('Visiting specialist',['An eye surgeon','A pediatrician','A dentist'][clinic.flights[0].id-8]+' can reach '+names(clinic.flights[0].id)+' by '+arrival(clinic)+'. The clinic earns three volunteer shifts toward the next population count.',
  link('clinic','Book the visit · $4k'))
 if(!med&&!clinic)h+='<p>Both requests covered. Next rotation in '+(7-s.day%7)+' days.</p>'
 h+='<hr><small>Freight · Port Ellis departures</small>'
 if(mail)h+=card('Three-day mail contract','One pouch per town on successive days. Weather can delay delivery. Pay $2k now and collect $3k at each handoff. Widow’s Inlet connects through Black Bear.',
  link('mail','Accept mail contract · $2k'))
 else h+=row('Mail contract',a.flights.some(f=>f.key==='mail')?'In progress':'Renews in '+(a.last.mail+3-s.day)+' days')
 const produce=portsNorth.map(({id,name})=>{
  const q=quote(s,'food',id)
  return row(name,s.north.towns[id].stock+' days')+(q?link('food-'+id,'Send to '+name+' · '+arrival(q)):'')
 }).join('')
 h+=card('Fresh produce','One $3k pallet at a time, up to one per day. Adds three days of groceries on arrival, capped at 21 days.'+(a.flights.some(f=>f.key==='food')?' A pallet is on the way.':a.last.food===s.day?' Today’s run is complete.':''),produce)
 h+=card('Seafood to Kingsound',fish?cases+' cases of packed seafood ready at the co-op. Earn '+money(handling(cases))+' in freight fees at '+arrival(fish)+'. The pier markets and smokehouse have first pick.':
  a.flights.some(f=>f.key==='fish')?'Cold freight booked.':a.last.fish===s.day?'Today’s shipment arrived.':'No wholesale cases available. Check the catch and quotas at the pier.',
  fish?link('fish','Load the next flight · '+stampNorth(fish.flights[0].depart)):'')
 h+='<hr><small id="airportHotels">Overnight airport hotels</small><p>Lease rooms for stranded passengers. Airlines pay $1k per six guests or part thereof at midnight. A crew room is included for your party.</p>'
 for(const id of hubs){
  const {guests,weather,to,fee}=hotelDemand(id,s.day),leased=a.hotels.includes(id)
  h+=card(hotels[id]+' · '+names(id),guests?'Tonight · '+guests+' travelers need beds for the next flight to '+names(to)+'. '+(weather?'Weather canceled the last service. ':'Late arrivals miss the connection. ')+(leased?'Rooms held. ':'No rooms held. ')+money(fee)+' in airline fees '+(leased?'due.':'available.'):'All connections covered tonight.',
   (leased?row('Room agreement','Active'):link('lease-'+id,'Secure rooms · $32k once'))+
   (canStay(s,id)?btn('airHotel','Visit '+hotels[id],'action')+link('stay-'+id,'Stay until '+stampNorth(wake(s))+(leased?' · Included':' · $1k'))+'<p>Check-in advances the city clock to 05:00.</p>':''))
 }
 h+='<hr><small>Service record</small>'+Object.entries(services).map(([key,title])=>row(title,a.completed[key])).join('')+
  row('Passenger nights',a.nights)+row('Your stays',a.stays)
 return h+(s.north.at===5?btn('departures','Port Ellis flight board','action'):'')+btn('north-board','Back to departures','action')
}
