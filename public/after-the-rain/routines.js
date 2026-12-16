import {siteFront,siteZ} from './quay.js'
import {diningDay,guestSeat,serviceSeat,kitchenShift} from './dining.js'
import {menuFor,service} from './restaurants.js'
import {travelPlan} from './travelChoices.js'
import {schoolPlan,eveningPlan,localDay,barriers} from './community.js'
import {serviceDay,servicePost} from './serviceShifts.js'
import {station,deskSeat,counterSeat,ellisOffice,point,taskFor,openShop} from './workplaces.js'
import {bookRoom,bookseller} from './bookshop.js'
import {locals} from './locals.js'
import {byWalk} from './sound.js'
import {season} from './seasons.js'
// All resident times are minutes on the civic clock. The commuter runs are
// scheduled extras on funded lines, independent of the player's travel clock.
import {roster,record,encounter,placeName,clock} from './people.js'
import {foodType} from './groceries.js'
import {ports,edges} from './passage.js'
const {sin,cos,hypot,PI}=Math
const stop=(d,x,z,label)=>({d,x,z,label})
function door(s,coords,d,i,label){
 const q=d?s.region.plots[d][i]:s.lots[i],c=d?q:coords[i],a=d?q.r*PI/2:c.angle
 const off=(d?q.d/2:siteFront(c,q))+1.25
 return stop(d,c.x+sin(a)*off,(d?c.z:siteZ(c,q))+cos(a)*off,label)
}
const green=d=>d>=6?stop(d,8,0,'Forest walk'):d?stop(d,7,6,'Town center'):stop(0,-59,12,'West Promenade')
// Spread packed lunches along the promenade, plaza and station walk.
function packedLunch(d,p){
 const k=Math.imul(p.id,2654435761)>>>0
 const spot=(k>>>6)%9-4
 if(d){
  const q=green(d)
  return {...q,z:q.z+spot}
 }
 switch((k>>>16)%4){
  case 0:return stop(0,-60,21+spot*2,'West Promenade')
  case 1:return stop(0,-60,-26+spot*2,'Harbor railings')
  case 2:return stop(0,8,21+spot*2,'Terminal Yard')
  default:return stop(0,44,21+spot*2,'West Arcade')
 }
}
const pier=d=>stop(d,ports[d].berth[0]+4,ports[d].berth[1],placeName(d)+' ferry')
const hall=stop(0,-57,15,'Ferry Green · choir')
const bus=stop(0,-59,-44,'Quay shuttle stop')
const quay=stop(0,-60,-21,'Quayside workshop')
const corner=stop(0,-6.6,6,'Alderton Quay station')
const at=(t,to,label,how='stay')=>({t,to,label,how})
export const serviceNames=['17:10 · Spare to Spruce','17:20 · Spare to Spruce','Both · Spare to Bellhaven']
export function evening(s,policy=s.people.service,hold=s.people.hold){
 const early=policy!==1,late=policy!==0
 const maya=late?1040:1090,leon=early?1030:1040,nell=policy===2?null:1035
 const coach=leon+23+4<=1059?1059:hold?1067:1089
 return {maya,leon,nell,coach,home:coach+12,choir:maya+32,wait:coach===1067?64:0}
}
function destination(s,p,c){
 const d=p.d,stock=d?s.region.plots[d]:s.lots
 let best=Infinity,to=null
 for(const [i,q] of stock.entries()){
  const f=foodType(q,d)
  if(!f)continue
  const a=d?q:c[i],source=d?stock[p.i]:c[p.i]
  if(!source)continue
  const dist=hypot(a.x-source.x,a.z-source.z)
  if(dist<=f.radius&&dist<best){best=dist;to=door(s,c,d,i,f.brand)}
 }
 if(to)return to
 if(!d&&p.role===5)return stop(0,-60,-8,'Waterfront railings')
 if(!d&&p.role===7)return corner
 if(!d&&s.weather!==2){
  const i=stock.findIndex(q=>q.cover&&q.style<4)
  if(i>=0)return door(s,c,0,i,(stock[i].customName||c[i].name)+' · covered walk')
 }
 return green(d)
}
const mark=key=>{
 const {d,x,z,name}=byWalk[key]
 return stop(d,x,z,name)
}
const duties={
 2:['Weighing baskets','Checking the canes','Cutting pie','Meeting the coach','Chalking van times','Sorting breakfast berries'],
 3:['Setting out apples','Changing boots','Testing a wheel of cheese','Counting windows','Showing the star','Drying supper tickets'],
 4:['Reading the gauge','Listening for the low note','Aligning two prints','Hanging photographs','Testing the boards','Marking the river level'],
 5:['Covering the pans','Checking cloud over the pass','Bringing the pilots toast','Pairing lost mittens','Checking grain drafts','Tracing a wing rib'],
 6:['Giving the demonstration','Checking the seam','Pairing spare gloves','Mending nets','Turning the rope','Taking coffee to the pier'],
 7:['Counting flashes','Unpacking lamp wicks','Drying the pages','Fixing the book drop','Copying a recipe','Taking in the mail']
}
const workplaces={2:'scale berry scale berry berry scale',3:'supper supper cream cream cream supper',4:'gauge gauge iceprint iceprint gauge gauge',5:'salt wings wings wings salt wings',6:'tin tin lift tin lift lift',7:'light chair chair chair chair light'}
function cottageDay(s,p){
 const {d,house:i}=p,f=season(s),retired=p.age>=66
 const home=d>=6?stop(d,8,-36+i*15,p.home):stop(d,6.5,64+i%6*7,p.home)
 const post=servicePost(s,p)
 if(post)return serviceDay(s,p,home,post)
 const jobs=workplaces[d].split(' ')
 // Leave the middle open for someone reading the board or taking a print.
 function meetAt(key){
  const place=mark(key),side=(i%2?1:-1)*(1.6+Math.floor(i/2)*.9)
  place.x+=Math.cos(byWalk[key].yaw)*side
  place.z+=Math.sin(byWalk[key].yaw)*side
  return place
 }
 const port=d===5&&!retired&&(i===4||i===1)
 const portDesk=port&&deskSeat(ellisOffice,i===4?0:1)
 const work=port?{...portDesk.entry,d,label:ellisOffice.name}:meetAt(jobs[i%jobs.length])
 const shift=()=>{
  if(retired||p.post)return
  const visit=day.at(-1)
  visit.task=taskFor(p)
  if(port)visit.seat=portDesk
 }
 const lunch=d===5?stop(5,-52+i*1.3,8,'Pilot House'):d>=6?stop(d,-36,-17+i*1.3,d===6?'Drift Coffee':'Spruce Books'):stop(d,-28+i*1.3,30,'Station green')
 const townEvent={
  2:f.festival===3&&['berry','Picking before the next shower',780,1110],
  3:f.harvest&&['supper','Saving seats at harvest supper',1015,1210],
  4:f.ships&&['iceprint','Matching the summer photographs',815,990],
  5:f.call&&['wings','Meeting the flightseeing party',780,965],
  6:s.region.industry.job?['lift','Waiting for the launch',785,1210]:f.call&&['tin','Hearing the second bell',990,1110],
  7:f.month===12||f.month<=2?['chair','Reading in the circle',1010,1210]:f.call&&['light','Counting flashes offshore',1110,1170]
 }[d]
 let here=home
 const day=[at(0,home,'At home','private')]
 function leg(t,to,label){
  day.push(at(t,here,'Walking to '+to.label,'walk'),at(t+12,to,label))
  here=to
 }
 leg(400+i*15,work,retired||p.post?'Morning walk':duties[d][i])
 shift()
 if(port&&i===4&&s.day%3===0){
  day.push(at(598,work,'Stepping outside','walk'))
  const outside=stop(5,-20,-36,'Outside '+work.label)
  day.push({...at(601,outside,'Cigarette break'),task:'smoke'},at(608,outside,'Returning to the office','walk'),at(611,work,duties[d][i]))
  shift()
 }
 const boat=d===7&&edges(7).some(k=>s.region.sea.levels[k])
 leg(690+i*3,boat?pier(7):lunch,boat?'Meeting the public ferry':'Lunch outdoors')
 if(!boat)day.at(-1).task='lunch'
 leg(760,work,retired||p.post?'Afternoon walk':port?i===4?'Updating the cargo ledger':'Filing the flight plan':'Back for the afternoon')
 shift()
 if(townEvent)leg(townEvent[2]+i,meetAt(townEvent[0]),townEvent[1])
 else leg((port?1080:1000)+i*4,meetAt(jobs[(i+2)%6]),'Calling on a neighbor')
 leg((townEvent?.[3]||1120)+i,home,'Home for the evening')
 day.at(-1).how='private'
 return day
}
function cityErrand(s,p){
 if(p.d)return
 const f=season(s)
 if([1,2,4,6].includes(f.festival)&&[4,8,11,12,15].includes(p.role))return [mark('green'),f.name]
 const visits={5:['clock','Counting the crows'],6:['hotel','Checking the print collection'],7:['music','Recording the room tone'],8:['porch','Swapping cuttings'],9:['porch','Returning a mended book'],10:['basin','Checking the time'],13:['arcade','Noodles after closing'],15:['pier','Looking for a dry shot']}
 const visit=visits[p.role]
 if(visit)return [mark(visit[0]),visit[1]]
}
function plan(s,p,c){
 if(p.status!=='housed')return []
 if(p.house!==undefined)return cottageDay(s,p)
 const d=p.d,role=p.role,home=p.id===1?stop(7,-24,-53,'Lantern Walk'):door(s,c,d,p.i,p.home)
 const u=p.id%11,day=[at(0,home,'At home','private')]
 if(s.community&&p.age<18&&roster(s))return schoolPlan(s,p,c,home)
 if(p.age<6)return [...day,at(720,home,'Family time','private')]
 let here=home
 const walk=(t,end,to,activity)=>{
  day.push(at(t,here,'Walking to '+to.label,'walk'),at(end,to,activity))
  here=to
 }
 function sail(t,dest,duration){
  const to=pier(dest)
  day.push(at(t,here,'Ferry to '+placeName(dest),'boat'),at(t+duration,to,'At the landing'))
  here=to
 }
 function end(t){
  walk(t,t+13,home,'Home for the evening')
  day.at(-1).how='private'
  return day
 }
 function duty(task,seat,site){
  Object.assign(day.at(-1),{task,seat,site})
 }
 function midday(work,place,t,label,task,seat){
  walk(t,t+10,place,'Lunch outdoors')
  duty('lunch')
  walk(t+51,t+61,work,label)
  duty(task,seat)
 }
 if(s.community&&p.job==='Teacher'&&roster(s)){
  const school=localDay(s,d,c).teachers.get(p.id)
  if(school){
   walk(450,470,school,'Preparing the classroom')
   day.push(at(510,school,'Teaching morning classes'))
   midday(school,packedLunch(d,p),690,'Teaching afternoon classes','teach')
   return end(980)
  }
 }
 const sea=s.region.sea.levels,yard=s.region.industry.yard,b=evening(s)
 if(role===2&&p.age<66){
  walk(485,500,stop(7,-32,-14,'Spruce Books'),'Opening the bookshop')
  duty('books',counterSeat())
  midday(here,green(7),712,'Sorting new arrivals','books',counterSeat())
  if(!sea[1]||!b.nell)return end(1020)
  walk(1020,1029,pier(7),'Waiting with the sheet music')
  sail(b.nell,0,28)
  walk(b.nell+28,b.nell+37,hall,'Community choir')
  walk(1120,1132,pier(0),'Waiting to go home')
  sail(1140,7,28)
  return end(1168)
 }
 if(!d&&(role===1||role===0&&yard)&&sea[0]&&p.age<66){
  walk(425,445,pier(0),'Waiting for the morning boat')
  sail(455,6,23)
  walk(478,490,role===0?stop(6,-62,46,'Bellhaven Shipyard'):stop(6,-33,15,'Bellhaven Cannery'),'Working in Bellhaven')
  duty('repair')
  midday(here,pier(6),690+role*18,'Back on shift','repair')
  walk(role===0?1030:1010,role===0?1037:1023,pier(6),'Waiting for the Quay ferry')
  const boat=role===0?b.maya:b.leon
  sail(boat,0,23)
  if(role===0){
   if(b.choir>1080)return end(boat+23)
   walk(boat+23,b.choir,hall,'Community choir')
   return end(1120)
  }
  walk(boat+23,boat+27,bus,'Waiting for the shuttle')
  day.push(at(b.coach,bus,'Quay shuttle home','bus'),at(b.home,home,'Home for dinner','private'))
  return day
 }
 if(!d&&(role===0||role===1)&&p.age<66){
  walk(449,465,quay,'Working on the mainland')
  duty('repair')
  midday(quay,green(0),690+role*18,'Back in the workshop','repair')
  if(role===1)return end(1040)
  walk(1030,1050,green(0),'Sketching the harbor')
  walk(1069,1077,hall,'Community choir')
  return end(1120)
 }
 if(p.forestry){
  const job=stop(d,d?-6.7:-6.6,12,p.forestry.name+' · Crew stop')
  walk(405+u,420+u,job,'Leaving for Longwater · '+p.forestry.job)
  day.push(at(430+u,job,p.forestry.name+' · '+p.forestry.job+' shift','private'))
  day.push(at(940+u,job,'Back from Longwater'))
  return end(950+u)
 }
 if(p.job==='University student'){
  const library=(d?s.region.plots[d]:s.lots).findIndex(q=>bookseller(q,d))
  const study=library<0?green(d):door(s,c,d,library,'Bookshop')
  walk(510+u,530+u,green(d),'University seminar')
  walk(700,710,packedLunch(d,p),'Lunch outdoors')
  walk(760,775,study,'Studying with classmates')
  return end(1000+u)
 }
 const retired=p.age>=66,night=role===13&&!retired,local=green(d)
 const options=d?s.region.plots[d]:s.lots
 const sites=options.flatMap((q,i)=>q.style<4&&i!==p.i?[i]:[])
 let index=sites[p.id%sites.length]
 const workplace=options.findIndex(q=>q.tenants?.some(b=>b?.staff.includes(p.id)))
 const employer=options[workplace]?.tenants.find(b=>b?.staff.includes(p.id))
 const adult=!retired&&p.age>=18
 // A working adult can keep the old commute until hired locally. Check
 // both ends against open stops, including when restoring an old save.
 const dest=p.h?.commuteFrom
 if(adult&&!employer&&p.part===0&&Number.isInteger(dest)&&dest!==1&&dest!==d&&s.region.rail[d]&&s.region.rail[dest]){
  const platform=id=>id?stop(id,-6.7,12,placeName(id)+' station'):corner
  function commute(t,id){
   const to=platform(id)
   day.push(at(t,here,'Sound Line to '+placeName(id),'train'),at(t+32,to,'At the station'))
   here=to
  }
  const job=dest?mark(workplaces[dest].split(' ')[p.id%6]):quay
  walk(425,440,platform(d),'Waiting for the train')
  commute(445,dest)
  walk(477,490,job,'At work in '+placeName(dest))
  midday(job,packedLunch(dest,p),710,'Back at work',taskFor(p))
  walk(1010,1025,platform(dest),'Waiting for the train home')
  commute(1030,d)
  return end(1062)
 }
 // Existing, unleased counters also have regulars before the first grant.
 const counters={3:0,9:1,13:11}
 const shop=!d&&adult&&!employer?counters[role]:undefined
 const regular=shop!==undefined&&options[shop]?.style<4&&!options[shop].tenants&&!options[shop].newWork&&!options[shop].layout
 if(regular)index=shop
 const site=employer?workplace:index,q=options[site]
 const work=retired?local:!q?(d?local:corner):door(s,c,d,site,employer?.name||q.customName||(d?placeName(d)+' · '+(site+1):c[site].name))
 const seat=!adult?undefined:employer?station(q,site,d?null:c[site],employer,p.id):
  regular&&(bookseller(q,0)||openShop(q,site))?counterSeat(bookRoom(q,c[site])):undefined
 // Approach the chair through the open ground floor. Upper-floor
 // commuters use the street entrance, the same as apartment residents.
 if(seat?.entry)Object.assign(work,seat.entry)
 const kitchen=menuFor(employer)
 if(kitchen){
  const {start,finish}=kitchenShift(kitchen,employer.staff.indexOf(p.id))
  const counter=serviceSeat(q,d?null:c[site],employer)
  walk(start-14,start,work,'Serving at '+employer.name)
  duty('serve',counter,site)
  if(finish-start>=240){
   const rest=Math.floor((start+finish)/2)+u
   walk(rest,rest+6,packedLunch(d,p),'Meal break')
   duty('lunch')
   walk(rest+30,rest+36,work,'Back at '+employer.name)
   duty('serve',counter,site)
  }
  return end(finish)
 }
 const booking=diningDay(s,d).guests.get(p.id)
 function dine(){
  const {b,i,time,meal,chair}=booking
  walk(time-14,time,door(s,c,d,i,b.name),meal+' at '+b.name)
  duty('lunch',guestSeat(options[i],d?null:c[i],chair),i)
 }
 const task=taskFor(p,employer)
 const start=night?940:retired?560+u:seat?.desk?480+u*5:role===3?332:429+u*5
 const shift=()=>{if(adult)duty(task,seat,site)}
 walk(start,start+14,work,retired?'Morning walk':employer?(employer.owner===p.id?'Opening ':'Working at ')+employer.name:night?'Opening the bar':p.age<18?'School day':'At work')
 shift()
 // A minority of adults take a short break on some days, in a side bay
 // clear of the front door. Use a stable roll so clock previews agree.
 if(adult&&p.age>=21&&employer&&(p.id*37%101)<23&&(s.day+p.id)%3!==1){
  const r=bookRoom(q,d?null:c[site]),outside=point(r,(p.id%2?1:-1)*r.w*.42,r.d/2+1.51)
  const t=(night?1140:570)+(p.id*17+s.day*11)%83
  walk(t,t+3,{...outside,d,label:'Outside '+work.label},'Cigarette break')
  duty('smoke',null,site)
  walk(t+10,t+13,work,'Back on shift')
  shift()
 }
 if(booking?.meal==='Lunch'){
  dine()
  walk(booking.time+36,booking.time+50,work,'Back for the afternoon')
  shift()
 }else{
  const time=night?1030+u:adult?690+(p.id*13)%64:702+u
  const cafes=options.flatMap((q,i)=>(q.tenants||[]).flatMap(b=>b&&!b.opening&&[0,2,6,25,27,29].includes(b.k)&&b!==employer&&(!menuFor(b)||service(menuFor(b),time+14))?[door(s,c,d,i,b.name)]:[]))
  const lunch=p.id%3!==0&&cafes[p.id%cafes.length]
  const outdoors=packedLunch(d,p)
  walk(time,time+14,lunch||outdoors,night?'Dinner break':lunch?'Lunch at '+lunch.label:'Lunch outdoors')
  day.at(-1).task='lunch'
  walk(time+55,time+69,work,night?'Back on shift':retired?'Afternoon stroll':'Back for the afternoon')
  shift()
 }
 const finish=night?1390:seat?.desk?1040+u*7:975+u*6
 if(booking&&booking.meal!=='Lunch'){
  walk(finish,finish+15,local,'Off work at '+local.label)
  dine()
  return end(booking.time+36)
 }
 const visit=cityErrand(s,p)
 const errand=visit?.[0]||destination(s,p,c)
 if(s.community&&!night&&barriers(s,p,here,errand).length){
  walk(finish,finish+15,home,'Home · errand route blocked')
  day.at(-1).how='private'
  return day
 }
 walk(finish,finish+15,errand,visit?visit[1]:errand.label.includes('Foods')||errand.label.includes('Grocery')||errand.label.includes('Costco')?'Buying groceries':'Taking the long way home')
 return end(night?1415:1100+u*4)
}
const gatherings={
 'Picking before the next shower':'Picked the last row before the shower.',
 'Saving seats at harvest supper':'Set six apples aside for the late arrivals.',
 'Matching the summer photographs':'Found a second picture taken from the same nail.',
 'Meeting the flightseeing party':'Met the passengers at the old coal tally.',
 'Waiting for the launch':'Took a place by the rail at the lift.',
 'Hearing the second bell':'Heard both bells over the noise of the visitors.',
 'Reading in the circle':'Read a page at Spruce Books.',
 'Counting flashes offshore':'Counted the flashes until the light came round again.'
}
const cache=new WeakMap()
export function baseItinerary(s,p,coords){
 if(!p)return []
 const k=[s.community?.towns[p.d]?.access,s.community?.towns[p.d]?.festival,s.region.lines?.length,s.economy?.revision,s.day,s.weather,s.sound?.view,s.sound?.dry,!!s.region.industry.job,s.people.service,s.people.hold,...s.region.sea.levels,s.region.industry.yard].join('/')
 const last=cache.get(p)
 if(last?.k===k)return last.steps
 const steps=eveningPlan(s,p,coords,plan(s,p,coords)).filter((a,i,day)=>day[i+1]?.t!==a.t)
 cache.set(p,{k,steps})
 return steps
}
// The commute ends back at home. A later concert or rehearsal is a
// separate outing, and an off-map shift does not count as returning home.
export function commuteEnd(steps){
 const back=steps.findIndex((a,i)=>i>0&&a.how==='private'&&a.to===steps[0].to)
 return back<0?steps.length-1:back
}
// The register, street scene and resident journal consume the same trip
// intervals. A work break never moves a car out of its reserved visitor bay.
const travelCache=new WeakMap()
export function itinerary(s,p,coords){
 const steps=baseItinerary(s,p,coords)
 if(!steps.length)return steps
 const choice=travelPlan(s)?.people.get(p.id)
 if(!choice||choice.fixed||choice.mode==='walk')return steps
 const last=travelCache.get(p)
 if(last?.steps===steps&&last.choice===choice)return last.itinerary
 const itinerary=steps.slice()
 if(choice.mode==='drive'){
  for(const trip of choice.trips){
   const i=trip.index
   itinerary[i]={...steps[i],t:trip.start,how:'drive',trip,label:'Driving to '+trip.destination}
   if(trip.home)itinerary[i+1]={...steps[i+1],t:trip.end}
  }
 }else{
  for(const i of [1,commuteEnd(steps)-1]){
   if(steps[i]?.how!=='walk')continue
   const bike=choice.mode==='bike'
   const from=steps[i].to,to=steps[i+1].to
   const transitTrip=bike?undefined:{d:from.d,fromX:from.x,fromZ:from.z,x:to.x,z:to.z}
   itinerary[i]={...steps[i],how:bike?'bike':'bus',transitTrip,label:(bike?'Cycling to ':'Transit to ')+to.label}
  }
 }
 travelCache.set(p,{steps,choice,itinerary})
 return itinerary
}
export function activity(s,p,c,minute=s.minute){
 const steps=itinerary(s,p,c),i=steps.findLastIndex(a=>a.t<=minute)
 if(i<0)return null
 const a=steps[i],next=steps[i+1],u=next?(minute-a.t)/(next.t-a.t):0
 return {...a,next,u,start:steps[1].t,d:(a.how==='boat'||a.how==='train')&&u>=.5?next.to.d:a.to.d}
}
// Process only crossed boundaries. Clock previews cannot mint trips, friendships
// or a second set of milestones by repeatedly scrubbing back and forth.
export function milestones(s,coords,before){
 const book=s.people
 if(Math.floor(before)===Math.floor(s.minute)||s.minute<before)return
 const cast=[...book.cast,...locals.map(p=>p.id)].map(id=>roster(s).get(id)).filter(p=>p?.status==='housed')
 for(const p of cast){
  const page=book.pages[p.id]
  for(const a of itinerary(s,p,coords)){
   if(a.t<=before||a.t>s.minute||s.day*1440+a.t<=(page.seen??-1))continue
   page.seen=s.day*1440+a.t
   if(p.house!==undefined){
    // Log one observed occasion and one fellow regular, independent of camera.
    if(a.how==='stay'&&gatherings[a.label]){
     record(s,p.id,gatherings[a.label])
     const other=cast.find(q=>q.house===p.house-2&&q.d===p.d&&activity(s,q,coords,a.t)?.label===a.label)
     if(other)encounter(s,p.id,other.id)
    }
    continue
   }
   if(a.label==='Community choir'){
    record(s,p.id,'Reached choir at '+clock(a.t)+'.')
    const other=cast.find(q=>q!==p&&activity(s,q,coords,a.t)?.label===a.label)
    if(other)encounter(s,p.id,other.id)
   }
   if(a.how==='boat'&&p.role===0&&a.t===1090)record(s,p.id,'Took the 18:10 home and missed rehearsal.')
   if(a.label==='Home for dinner')record(s,p.id,'Got home at '+clock(a.t)+(a.t<=1080?' in time to cook.':' after dinner prep began.'))
   if(a.label==='Lunch outdoors'){
    const other=cast.find(q=>{
     if(q.house!==undefined||q.id>=p.id)return false
     const visit=activity(s,q,coords,a.t)
     return visit?.label===a.label&&visit.d===a.to.d&&hypot(visit.to.x-a.to.x,visit.to.z-a.to.z)<4
    })
    if(other)encounter(s,p.id,other.id)
   }
  }
 }
}
