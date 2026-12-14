import {totals} from './housing.js'
import {roster,placeName} from './people.js'
import {settlement} from './growth.js'
import {towns} from './region.js'
import {ports} from './passage.js'
import {dateOf} from './calendar.js'

const yearOf=day=>dateOf(day).getUTCFullYear()
const shortDate=day=>dateOf(day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'})
const count=n=>Number.isSafeInteger(n)&&n>=0
const limit=3
const clip=text=>text.length<=140?text:text.slice(0,139)+'…'
const samples=(v,max=limit)=>Array.isArray(v)?v.filter(t=>typeof t==='string'&&!/[<>]/.test(t)).slice(0,max).map(clip):[]
const arrivals=s=>s.housing.areas.reduce((n,d)=>n+d.arrivals,0)

// Match the district HUDs. North Basin is part of Alderton, not another town.
function population(s){
 let n=1862+totals(s,0).occupied
 for(let d=2;d<=7;d++)n+=(d>=6?ports[d].pop:towns[d][3])+settlement(s.region,d).people-Math.round(totals(s,d).vacant*2.3)
 return n
}
function start(s){
 return {year:yearOf(s.day),from:s.day,population:population(s),trust:s.trust,built:0,arrivals:0,projects:[],newcomers:[],moments:[],ridership:[]}
}
function read(v){
 if(!count(v?.from)||yearOf(v.from)!==v.year||!count(v.population)||!Number.isFinite(v.trust)||!count(v.built)||!count(v.arrivals))return null
 return {year:v.year,from:v.from,population:v.population,trust:v.trust,built:v.built,arrivals:v.arrivals,
  projects:samples(v.projects),newcomers:samples(v.newcomers),moments:samples(v.moments),ridership:samples(v.ridership,12)}
}
export function restoreTimeline(s){
 const old=s.timeline,current=read(old?.current),year=yearOf(s.day),years=[]
 if(Array.isArray(old?.years))for(const data of old.years){
  const y=read(data)
  if(y&&y.year<year&&y.year>(years.at(-1)?.year??2041))years.push(y)
 }
 // Legacy cities start keeping records today. Never reconstruct old years
 // from today's population or count the existing households as newcomers.
 s.timeline={years,current:current?.year===year&&current.from<=s.day?current:start(s),serial:s.housing.serial,seen:arrivals(s)}
}
function snapshot(s){
 return {...s.timeline.current,population:population(s),trust:s.trust}
}
// Called at midnight, before January's first survey or lease renewal.
export function advanceTimeline(s){
 const book=s.timeline
 if(yearOf(s.day)===book.current.year)return
 book.years.push(snapshot(s))
 book.current=start(s)
}
export function recordDailyHighlights(s){
 const book=s.timeline,y=book.current,total=arrivals(s)
 // Applicants get serial numbers even when refused. Count signed leases
 // and take names only from the newly housed residents in the live roster.
 if(total>book.seen){
  y.arrivals+=total-book.seen
  if(y.newcomers.length<limit)for(const p of roster(s).values()){
   if(p.status!=='housed'||p.part!==0||!p.h||p.h.id<=book.serial)continue
   y.newcomers.push(clip(p.name+' · '+placeName(p.d)))
   if(y.newcomers.length===limit)break
  }
 }
 book.serial=s.housing.serial
 book.seen=total
 // Keep a few events from quieter years even if the player never builds.
 if(!y.moments.length){
  const shop=s.economy?.news.find(n=>n.at===s.housing.cycle&&n.text.endsWith(' opened its doors.'))
  if(shop)recordMoment(s,placeName(shop.d)+' · '+shop.text)
 }
 if(s.sound?.dry===s.day)recordMoment(s,'First Dry Day on the Sound.')
 for(const id of s.people.cast){
  const event=s.people.pages[id]?.events?.[0]
  if(event?.[0]!==s.day||!/^(Retired from work|Finished school)/.test(event[1]))continue
  const p=roster(s).get(id)
  if(p)recordMoment(s,p.name+' · '+event[1])
 }
}
export function recordMoment(s,text,kind){
 const y=s.timeline.current
 if(kind==='detail')return
 // Four stations can each earn three permanent milestones. Do not count
 // these as building projects or evict them from a busy year's highlights.
 const list=kind==='ridership'?y.ridership:kind==='project'?y.projects:y.moments
 if(kind==='project')y.built++
 const line=clip(shortDate(s.day)+' · '+text)
 if(!list.includes(line)){
  // Keep the first two highlights and the most recent one.
  if(kind!=='ridership'&&list.length===limit)list.pop()
  list.push(line)
 }
}
export function timelinePanel(s,btn,row){
 const {years}=s.timeline
 function card(y,live=false){
  const title=y.year+(live?' so far':' in review')
  const dates=live&&y.from===s.day?shortDate(s.day):shortDate(y.from)+' – '+(live?shortDate(s.day):'31 Dec')
  const lines=items=>items.map(text=>'<p>'+text+'</p>').join('')
  return '<article class="report"><small>'+dates+'</small><h3>'+title+'</h3>'+
   row('Regional population',y.population.toLocaleString())+row('Public trust',Math.round(y.trust)+' / 100')+
   row('Projects completed',y.built)+lines(y.projects)+row('New households',y.arrivals)+lines(y.newcomers)+
   (y.ridership.length?'<hr><small>Rail ridership</small>'+lines(y.ridership):'')+
   (y.moments.length?'<hr><small>In the news</small>'+lines(y.moments):'')+'</article>'
 }
 const last=years.at(-1)
 return '<small>Alderton Sound</small><h2>City timeline</h2>'+card(snapshot(s),true)+
  (last?card(last):'<p>Your first year in review will appear on 1 January.</p>')+
  years.slice(0,-1).reverse().map(y=>'<details><summary>'+y.year+' · '+y.population.toLocaleString()+' residents</summary>'+card(y)+'</details>').join('')+
  btn('mail','Recent district record','action')+btn('weather','City clock','action')
}
