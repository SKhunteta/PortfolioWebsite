// Coordinates are metres east and south on the Longwater survey.
// Port Ellis remains the sole interchange with the Sound's road and rail network.
import {dateOf,civicDate} from './calendar.js'
export const portsNorth=[
 {id:8,x:50000,z:317000,name:'Mercy Harbor',code:'MHR',pop:1842},
 {id:9,x:81000,z:183000,name:'Black Bear',code:'BBR',pop:2617},
 {id:10,x:47000,z:64000,name:'Widow’s Inlet',code:'WIN',pop:113}
]
export const northName=id=>id===5?'Port Ellis':id===7?'Spruce Narrows':portsNorth.find(p=>p.id===id)?.name
const daily=[0,1,2,3,4,5,6],mwf=[1,3,5],tth=[2,4]
const trips=[]
function route(a,b,minutes,hours,back,days=daily,winter=days,sea=false){
 for(const [from,to,times] of [[a,b,hours],[b,a,back]])
  trips.push({from,to,minutes,times,days,winter,sea,id:trips.length})
}
route(5,8,540,[8],[19],daily,[0,2,4,6],true)
route(5,9,1380,[16],[18],daily,[0,1,3,5],true)
route(5,10,1860,[10],[19],tth,[2],true)
route(5,8,55,[7,13,19],[9,15,21])
route(5,9,85,[6,10,14,18,22],[8,12,16,20,23])
route(8,9,45,[11],[16])
route(9,10,60,[10],[12],mwf)
// Append only. Journey ids are persisted in existing city saves.
route(7,8,420,[6],[14],daily,[0,2,4,6],true)
route(7,9,960,[5],[5],[0,2,4,6],[0,4],true)
route(7,10,1440,[16],[16],[1,5],[1],true)
export const routesNorth=trips
export const spruceRoute=r=>r?.from===7||r?.to===7
export const departurePort=(s,town)=>town===7?7:s.north.at
export const clockNorth=n=>[Math.floor(n/60)%24,Math.floor(n)%60].map(v=>String(v).padStart(2,'0')).join(':')
export const stampNorth=n=>civicDate(Math.floor(n/1440)).replace(/ \d{4}$/,'')+' · '+clockNorth(n)
export const nowNorth=s=>s.day*1440+s.minute
export function serviceDays(r,day){
 const month=dateOf(day).getUTCMonth()
 return month>=4&&month<=8?r.days:r.winter
}
// A deterministic forecast, shared between tickets, aircraft and grocery deliveries.
// Weather holds are finite even for a player who locks a snowstorm for photographs.
function crossings(r,day){
 const weekday=dateOf(day).getUTCDay()
 if(!serviceDays(r,day).includes(weekday))return []
 return r.times.map((h,j)=>{
  const k=(day*7+h*11+r.id*5+j*2)%31
  const cancel=k>=0&&k<(r.sea?1:r.from===10||r.to===10?7:2)
  const delay=!cancel&&k>26?(r.sea?90:30):0
  const scheduled=1440*day+h*60
  return {scheduled,depart:scheduled+delay,arrive:scheduled+delay+r.minutes,cancel,delay}
 })
}
export function nextNorth(r,now){
 let missed
 for(let d=Math.floor(now/1440);d<Math.floor(now/1440)+29;d++)
  for(const t of crossings(r,d)){
   if(t.depart<now)continue
   if(t.cancel){missed??=t;continue}
   return {...t,missed}
  }
}
export function airMovements(id,now){
 const all={arrival:Infinity,departure:Infinity,airborne:Infinity,landing:Infinity}
 const day=Math.floor(now/1440)
 for(const r of trips)if(!r.sea&&(r.from===id||r.to===id))
  for(let d=day-1;d<=day;d++)for(const t of crossings(r,d))if(!t.cancel){
   const inbound=r.to===id,delta=now-(inbound?t.arrive:t.depart)
   const key=inbound?(delta>=0?'arrival':'landing'):(delta>=0?'airborne':'departure')
   if(Math.abs(delta)<all[key]){all[key]=Math.abs(delta);all[key+"Town"]=inbound?r.from:r.to}
  }
 return all
}
const integer=(n,max,base=0)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:base
export function restoreNorth(s){
 const old=s.north||{},at=s.location===5&&[8,9,10].includes(old.at)?old.at:5
 const n=s.north={at,views:integer(old.views,255),visit:integer(old.visit,500),trip:null,towns:{}}
 for(const {id,pop} of portsNorth){
  const p=old.towns?.[id]||{}
  n.towns[id]={stock:integer(p.stock,21,id===10?9:5),count:integer(p.count,pop*2,pop),
   missed:integer(p.missed,999999),visits:integer(p.visits,999999),last:integer(p.last,s.day*1440+1439),
   processed:integer(p.processed,s.day*1440+1439),
   known:[...new Set((Array.isArray(p.known)?p.known:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<113))],
   help:integer(p.help,s.day+1),volunteers:integer(p.volunteers,999999),freight:integer(p.freight,999999)}
 }
 const j=old.trip,r=trips[j?.id]
 if([5,7].includes(s.location)&&Number.isInteger(j?.id)&&r&&r.from===departurePort(s,s.location)&&Number.isInteger(j.depart)&&j.depart>=0&&j.depart<=nowNorth(s)&&j.depart+r.minutes>nowNorth(s)){
  n.at=r.from
  n.trip={id:r.id,depart:j.depart,fast:!!j.fast,cargo:!!j.cargo&&r.from===5&&r.sea}
  if(spruceRoute(r))n.trip.guided=!!j.guided
 }
}
export function huntingDay(day){
 const m=dateOf(day).getUTCMonth()
 return m>=8&&m<=10
}
// Settle inbound freight when the boat reaches its berth, including holds.
// All inbound sailings arrive in the afternoon, even with a 90-minute hold.
export function northFreight(s,priorMinute){
 if(priorMinute>=1110||s.minute<900)return
 const before=s.day*1440+priorMinute
 for(const r of trips){
  if(!r.sea||r.from!==5)continue
  const offset=Math.floor((r.times[0]*60+r.minutes)/1440)
  if(s.day<offset)continue
  const p=s.north.towns[r.to]
  for(const t of crossings(r,s.day-offset)){
   if(t.arrive<=before||t.arrive>nowNorth(s)||t.arrive<=p.processed)continue
   p.processed=t.arrive
   if(t.cancel)p.missed++
   else{p.stock=Math.min(21,p.stock+(r.to===10?8:2));p.last=t.arrive;p.freight++}
  }
 }
}
export function northDay(s){
 const day=s.day
 for(const {id,pop} of portsNorth){
  const p=s.north.towns[id]
  p.stock=Math.max(0,p.stock-1)
  if(huntingDay(day)&&day%4===0)p.stock=Math.min(21,p.stock+1)
  if(day%30===0){
   if(!p.stock&&p.count>Math.ceil(pop*.8))p.count--
   else if(p.volunteers>=3&&p.stock>3&&p.count<pop+40)p.count++
   p.volunteers=0
  }
 }
}
