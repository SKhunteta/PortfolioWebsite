import {walkPace} from './walking.js'
import {northName,nowNorth,stampNorth,clockNorth,serviceDays,nextNorth,routesNorth,huntingDay,portsNorth,departurePort,spruceRoute} from './northernRoutes.js'
import {villages,northernSites,townEvent,atSea} from './northernScene.js'
import {passageGuide,passageWatch} from './sprucePassage.js'
import {boardingPass} from './airline.js'
import {northernChart} from './northernChart.js'
const title=(caption,label)=>'<small>'+caption+'</small><h2>'+label+'</h2>'
const duration=r=>r.sea?r.minutes/60+' hours':r.minutes+' min'
const flightName=r=>r.from===10||r.to===10?'Inlet Air':'Ellis Air'
const aid=['Pack seafood for the hospital','Sort freight for the clinic','Fill the community freezer']
const tasks=['Check the hospital supply boat','Join the mill creek survey','Check the backup generator']
export function northernPanel(s,town,page,idx,btn,row){
 const n=s.north,id=departurePort(s,town),j=n.trip,now=nowNorth(s),v=villages[id],p=n.towns[id]
 const link=(act,text,cls='action')=>btn('north-'+act,text,cls)
 const go=i=>link('visit'+i,northernSites(n)[i].name)
 const guide=()=>link('guide','Local guide')+link('board','Flights & ferries')
 const airlines=()=>btn('airOps','Air dispatch · Freight, clinics & hotels','action')+btn('airline','Coast Club · Passes & fleet','action')
 const summary=title('Longwater · '+stampNorth(now),northName(id))
 if(j){
  const r=routesNorth[j.id]
  return title(northName(id)+' → '+northName(r.to),spruceRoute(r)?'M/V Kittiwake':r.sea?'M/V Fireweed':flightName(r))+
   row('Arrival',stampNorth(j.depart+r.minutes))+row('Journey',duration(r))+
   (spruceRoute(r)?link('watch',j.guided?'Leave guided view':'Watch from the bow','primary')+passageGuide(n,r,passageWatch(s)):'')+
   link('fast',j.fast?'Normal speed':'Speed up · 4×')+link('arrive','Arrive now',spruceRoute(r)?'action':'primary')+
   (atSea(n)?'<hr><small>On board</small><p>Walk aft down the center stair to the vehicles. The lounge and café are forward of the cabins.</p>'+deckList():'')+
   link('snap','Take a photograph')+(!r.sea?boardingPass(r,j.depart):'')
 }
 function deckList(){return northernSites(n).map((_,i)=>go(i)).join('')}
 if(page==='chart'||![5,7].includes(town)){
  return title('Longwater Marine Highway','The northern coast')+
   (![5,7].includes(town)?'<p>Transfer at Port Ellis, or sail from Spruce Narrows on the scenic M/V Kittiwake. Widow’s Inlet has a direct ferry or a flight via Black Bear.</p>'+btn('airport','Travel to Port Ellis','primary')+btn('passage','Inside Passage · Reach Spruce Narrows','action'):link('board','See departures','primary'))+
   northernChart([5,7].includes(town)?id:0)+portsNorth.map(q=>row(q.name,n.towns[q.id].count.toLocaleString()+' people')).join('')+
   ([5,7].includes(town)?'':btn('longwater','Open rainforest map','action'))
 }
 if(page==='ticket'){
  const r=routesNorth[idx],q=nextNorth(r,now)
  return title((spruceRoute(r)?'M/V Kittiwake':r.sea?'M/V Fireweed':flightName(r))+' · '+duration(r),northName(id)+' → '+northName(r.to))+
   (q.missed?'<p>Weather cancellation · '+stampNorth(q.missed.scheduled)+'. The next operating departure is shown below.</p>':'')+
   (q.delay?'<p>Weather hold · '+q.delay+' minutes. Times below include the delay.</p>':'')+
   row('Depart',stampNorth(q.depart))+row('Arrive',stampNorth(q.arrive))+
   (spruceRoute(r)?'<p>Boarding advances the city clock to departure.</p>':'<p>Boarding advances the whole city clock to departure. You can skip the ride and still arrive on the scheduled day.</p>')+
   (spruceRoute(r)?'<p>Stay on deck for Spruce Point Light, surfacing humpbacks and the blue ice cliffs. The guided view follows each sight. Tap the scenery to hide controls or drag to look around.</p>'+
    link('watch'+r.id,'Board · Watch from the bow','primary')+link('board'+r.id,'Board · Walk freely')+passageGuide(n,r):link('board'+r.id,'Wait & board','primary'))+
   (!r.sea?boardingPass(r,q.depart):'')+
   (r.sea&&id===5?link('cargo'+r.id,'Bring a grocery pallet · $2k'):'')+
   '<hr><small>Regular service</small><p>'+serviceDays(r,Math.floor(q.depart/1440)).map(i=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]).join(' · ')+'<br>'+r.times.map(h=>clockNorth(h*60)).join(' · ')+'</p>'+
   (id===7?link('pier','Visit the pier'):id===5?btn(r.sea?'north-pier':'terminal-gate'+(r.to===8?3:4),r.sea?'Visit the pier':'Walk to departure gate','action'):go(r.sea?0:1))+
   link('board','All departures')
 }
 if(page==='board'){
  let h=title('Departing '+northName(id)+' · '+stampNorth(now),'Northern departures')
  for(const sea of (id===7?[true]:[true,false])){
   h+='<hr><small>'+(sea?'Longwater Marine Highway':'Regional flights')+'</small>'
   for(const r of routesNorth.filter(r=>r.from===id&&r.sea===sea)){
    const q=nextNorth(r,now)
    h+=link('ticket'+r.id,northName(r.to)+' · '+duration(r)+'<br>'+stampNorth(q.depart)+(q.missed?' · Rebooked':q.delay?' · Delayed':''))
   }
  }
  if(id===7)h+='<p>Three direct sailings on the M/V Kittiwake. Follow the coast from the bow and collect sightings along the way.</p>'
  if(id===5)h+='<p>For Widow’s Inlet by air, change at Black Bear. Flights run Monday, Wednesday and Friday.</p>'
  return h+(id===7?'':airlines())+link('chart','Route map')+(v?link('guide','Explore '+v.name):id===7?btn('passage','Inside Passage · Local ferries','action'):btn('departures','Port Ellis flight board','action'))
 }
 if(page==='settings')return title('Longwater','Travel controls')+link('sound','Toggle sound')+link('save','Save journey')+btn('export','Export city & journey','action')+link('snap','Take a photograph')+link('wait','Pass six hours')+guide()
 if(page==='people'){
  const local=v.locals[idx]
  const count=p.known.length
  return title(v.name,'Neighbors')+row('Met',count+' / '+v.locals.length)+
   (local?'<hr><h3>'+local.name+'</h3><p>'+local.job+(local.house?' · Cabin '+local.house:'')+'</p><p>'+local.habit+'</p>':'')+
   '<p>Meet three neighbors to join the local volunteer crew.</p>'+
   v.locals.map((a,i)=>link('meet'+i,(p.known.includes(i)?'✓ ':'')+a.name+' · '+a.job)).join('')+guide()
 }
 if(page==='life'){
  const hunt=huntingDay(s.day),known=p.known.length
  return summary+row('Residents',p.count.toLocaleString())+row('Groceries',p.stock?p.stock+' days':'Shelves empty')+
   row('Food price index',p.stock<2?'165%':p.stock<4?'125%':'100%')+row('Freight arrivals',p.freight)+row('Canceled deliveries',p.missed)+
   row('Local contacts',known)+row('Volunteer shifts this month',p.volunteers)+
   '<p>'+(hunt?'Hunting season. Fewer people are on the streets in daylight. Shared game tops up the freezer every fourth day.':'Households share fish, berries and preserved food. Hunting season runs September through November.')+'</p>'+
   '<p>At each monthly count, a shortage costs the village a resident. Three volunteer shifts and four days of supplies can bring a new neighbor.</p>'+
   (p.help===s.day+1?'<p>Today’s shift is complete.</p>':link('help',aid[id-8], 'primary')+(known>=3?link('crew',tasks[id-8]):''))+
   link('people','Meet the neighbors')+link('wait','Pass six hours')+guide()
 }
 if(page==='site'){
  const a=northernSites(n)[idx],event=townEvent(s,a)
  return title(v.name,a.name)+'<p>'+a.story+'</p>'+(event?row('Now',event):'')+
   (['airport','ferry','dock'].includes(a.kind)?link('board','Check departures','primary'):'')+
   (a.kind==='airport'?airlines():'')+
   (a.kind==='hotel'?btn('airCheckIn','Hotel check-in','primary'):'')+
   (a.kind==='church'?'<p>Sunday service at 09:00. Potluck from noon.</p>':a.kind==='bar'?'<p>The regulars arrive at 18:00. Karaoke on Saturdays.</p>':'')+
   link('visit'+idx,'Walk here')+link('life','Supplies & volunteers')+guide()
 }
 let h=summary+btn('walkPace',walkPace(),'action')+'<p>'+v.description+'</p>'+link('board','Flights & ferries','primary')+link('life','Supplies & volunteers')+link('people','Meet the neighbors')+
  (id===10?'<p>The old freight road once carried gold down from the North Reach.</p>'+link('ruins','Last Chance · Gold Rush ghost town'):'')+
  '<hr><small>Walk to a landmark</small>'
 const sites=northernSites(n)
 for(const cat of ['water','local','bar','church']){
  const list=sites.map((a,i)=>[a,i]).filter(([a,i])=>(i<2?'water':['bar','church'].includes(a.kind)?a.kind:'local')===cat)
  if(cat==='bar'||cat==='church')h+='<h3>'+(cat==='bar'?'Bars':'Churches')+' · '+list.length+'</h3>'
  for(const [a,i] of list)h+=go(i)
 }
 return h+link('chart','Route map')
}
