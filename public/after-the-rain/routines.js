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
 const off=q.d/2+1.25-(d?0:q.set)
 return stop(d,c.x+sin(a)*off,c.z+cos(a)*off,label)
}
const green=d=>d>=6?stop(d,8,0,'Forest walk'):d?stop(d,7,6,'Town center'):stop(0,-59,12,'West Promenade')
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
 const home=d>=6?stop(d,8,-36+i*15,p.home):stop(d,6.5,64+i*7,p.home)
 const jobs=workplaces[d].split(' ')
 // Leave the middle open for someone reading the board or taking a print.
 function meetAt(key){
  const place=mark(key),side=(i%2?1:-1)*(1.6+Math.floor(i/2)*.9)
  place.x+=Math.cos(byWalk[key].yaw)*side
  place.z+=Math.sin(byWalk[key].yaw)*side
  return place
 }
 const work=meetAt(jobs[i])
 const lunch=d===5?stop(5,-52,8,'Pilot House'):d>=6?stop(d,-36,-14,d===6?'Drift Coffee':'Spruce Books'):stop(d,-25,30,'Station green')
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
 leg(400+i*15,work,retired?'Morning walk':duties[d][i])
 const boat=d===7&&edges(7).some(k=>s.region.sea.levels[k])
 leg(690+i*3,boat?pier(7):lunch,boat?'Meeting the public ferry':'Lunch outdoors')
 leg(760,work,retired?'Afternoon walk':'Back for the afternoon')
 if(townEvent)leg(townEvent[2]+i,meetAt(townEvent[0]),townEvent[1])
 else leg(1000+i*4,meetAt(jobs[(i+2)%6]),'Calling on a neighbor')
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
 const sea=s.region.sea.levels,yard=s.region.industry.yard,b=evening(s)
 if(role===2&&p.age<66){
  walk(485,500,stop(7,-32,-14,'Spruce Books'),'Opening the bookshop')
  if(!sea[1]||!b.nell)return end(1020)
  walk(1020,1029,pier(7),'Waiting with the sheet music')
  sail(b.nell,0,28)
  walk(b.nell+28,b.nell+37,hall,'Community choir')
  walk(1120,1132,pier(0),'Waiting to go home')
  sail(1140,7,28)
  return end(1168)
 }
 if((role===1||role===0&&yard)&&sea[0]&&p.age<66){
  walk(425,445,pier(0),'Waiting for the morning boat')
  sail(455,6,23)
  walk(478,490,role===0?stop(6,-62,46,'Bellhaven Shipyard'):stop(6,-33,15,'Bellhaven Cannery'),'Working in Bellhaven')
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
 if((role===0||role===1)&&p.age<66){
  walk(449,465,quay,'Working on the mainland')
  if(role===1)return end(1040)
  walk(1030,1050,green(0),'Sketching the harbor')
  walk(1069,1077,hall,'Community choir')
  return end(1120)
 }
 const retired=p.age>=66,night=role===13,local=green(d)
 const options=d?s.region.plots[d]:s.lots
 const sites=options.flatMap((q,i)=>q.style<4&&i!==p.i?[i]:[])
 const index=sites[p.id%sites.length]
 const workplace=options.findIndex(q=>q.tenants?.some(b=>b?.staff.includes(p.id)))
 const employer=options[workplace]?.tenants.find(b=>b?.staff.includes(p.id))
 const work=employer?door(s,c,d,workplace,employer.name):retired?local:index===undefined?(d?local:corner):door(s,c,d,index,options[index].customName||(d?placeName(d)+' · '+(index+1):c[index].name))
 const start=night?940:retired?560+u:role===3?332:429+u*5
 walk(start,start+14,work,night?'Opening the bar':retired?'Morning walk':employer?(employer.owner===p.id?'Opening ':'Working at ')+employer.name:p.age<18?'School day':'At work')
 if(!night){
  const cafes=options.flatMap((q,i)=>(q.tenants||[]).flatMap(b=>b&&!b.opening&&[0,2,6,25,27,29].includes(b.k)&&b!==employer?[door(s,c,d,i,b.name)]:[]))
  const lunch=cafes[p.id%cafes.length]
  walk(702+u,716+u,lunch||local,lunch?'Lunch at '+lunch.label:'Lunch outdoors')
  walk(769+u,783+u,work,retired?'Afternoon stroll':'Back for the afternoon')
 }
 const finish=night?1390:975+u*6
 const visit=cityErrand(s,p)
 const errand=visit?.[0]||destination(s,p,c)
 walk(finish,finish+15,errand,visit?visit[1]:errand.label.includes('Foods')||errand.label.includes('Grocery')?'Buying groceries':'Taking the long way home')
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
export function itinerary(s,p,coords){
 if(!p)return []
 const k=[s.economy?.revision,s.day,s.weather,s.sound?.view,s.sound?.dry,!!s.region.industry.job,s.people.service,s.people.hold,...s.region.sea.levels,s.region.industry.yard].join('/')
 const last=cache.get(p)
 if(last?.k===k)return last.steps
 const steps=plan(s,p,coords).filter((a,i,day)=>day[i+1]?.t!==a.t)
 cache.set(p,{k,steps})
 return steps
}
export function activity(s,p,c,minute=s.minute){
 const steps=itinerary(s,p,c),i=steps.findLastIndex(a=>a.t<=minute)
 if(i<0)return null
 const a=steps[i],next=steps[i+1],u=next?(minute-a.t)/(next.t-a.t):0
 return {...a,next,u,start:steps[1].t,d:a.how==='boat'&&u>=.5?next.to.d:a.to.d}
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
    const other=cast.find(q=>q.house===undefined&&q.id<p.id&&q.d===p.d&&activity(s,q,coords,a.t)?.label===a.label)
    if(other)encounter(s,p.id,other.id)
   }
  }
 }
}
