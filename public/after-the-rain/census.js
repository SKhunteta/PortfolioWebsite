import {frontage} from './coastRoad.js'
// Editable homes use individual lives. The rest of each town uses single-year
// age cohorts, including estates and station housing outside the lease book.
import {roster,diedAt} from './people.js'
import {towns} from './region.js'
import {ports} from './passage.js'
import {stationHomes} from './growth.js'
import {dateOf} from './calendar.js'
import {employment} from './employment.js'
import {campus} from './university.js'

export const places=[0,2,3,4,5,6,7]
const list=f=>Array.from({length:8},(_,d)=>d===1?null:f(d))
const sum=a=>a.reduce((n,v)=>n+v,0)
const base=d=>!d?1862:d<6?towns[d][3]:ports[d].pop
const extra=(r,d)=>frontage(r,d).people+(d>=2&&d<=5?105*r.estates[d]+(r.works[d]===3?14:0)+
 (r.rail[d]?Math.round(2.1*stationHomes(r.age[d])):0):0)
const count=(n,limit=1e7)=>Number.isSafeInteger(n)&&n>=0&&n<=limit
const fields=['start','births','deaths','arrivals','departures','inward','outward','students','graduates','stayed','visitors','workers','end']
const record=start=>Object.fromEntries(fields.map(k=>[k,k==='start'||k==='end'?start:0]))
const year=day=>dateOf(day).getUTCFullYear()
const households=new WeakMap()
export function populations(s){
 const people=roster(s)
 let totals=households.get(people)
 if(!totals){
  totals=Array(8).fill(0)
  for(const p of people?.values()||[])if(p.h)totals[p.d]++
  if(people)households.set(people,totals)
 }
 return totals.map((n,d)=>{
  if(d===1)return 0
  const t=s.census?.towns[d]
  return n+(t?sum(t.ages)+t.students:base(d)+extra(s.region,d))
 })
}
export const regionalPopulation=s=>sum(populations(s))
function begin(s){
 const n=populations(s)
 return {year:year(s.day),from:s.day,areas:list(d=>record(n[d])),moves:{}}
}
function validPeriod(a){
 return a&&count(a.from)&&year(a.from)===a.year&&places.every(d=>
  fields.every(k=>count(a.areas?.[d]?.[k])))&&a.moves&&typeof a.moves==='object'&&
  Object.entries(a.moves).every(([key,n])=>/^[02-7][02-7]$/.test(key)&&count(n))
}
function initial(n,d){
 const ages=Array(101).fill(0)
 // Stratified distribution avoids rounding away younger island cohorts.
 for(let i=0;i<n;i++){
  const k=((i*37+d*13)%997)/997
  ages[Math.floor(k<.94?k*82:77+(k-.94)*240)]++
 }
 return ages
}
export function restoreCensus(s){
 const a=s.census
 if(a?.v===1&&count(a.from,s.day)&&validPeriod(a.current)&&a.current.from<=s.day&&a.current.year===year(s.day)&&
   Array.isArray(a.years)&&a.years.every((v,i)=>validPeriod(v)&&v.year===a.current.year-a.years.length+i)&&places.every(d=>{
    const t=a.towns?.[d]
    return Array.isArray(t?.ages)&&t.ages.length===101&&t.ages.every(n=>count(n,1e5))&&
      count(t.baseJobs)&&count(t.students,10000)&&t.extra===extra(s.region,d)&&
      ['birth','death','arrival','departure','transfer'].every(k=>Number.isFinite(t[k])&&t[k]>=0&&t[k]<1)&&
      Number.isFinite(t.decline?.severity)&&t.decline.severity>=0&&t.decline.severity<=1
   }))return
 // Old saves start a ledger today. Do not count incumbent households as arrivals.
 s.census={v:1,from:s.day,years:[],towns:list(d=>{
  const jobs=employment(s,d).jobs,n=extra(s.region,d)
  return {baseJobs:jobs,extra:n,ages:initial(base(d)+n,d),students:0,
   birth:0,death:0,arrival:0,departure:0,transfer:0,decline:{peak:jobs,severity:0}}
 })}
 s.census.current=begin(s)
}
export function openCensusDay(s){
 const c=s.census
 if(c.current.year!==year(s.day)){
  const n=populations(s)
  for(const d of places)c.current.areas[d].end=n[d]
  c.years.push(c.current)
  c.current=begin(s)
 }
 return roster(s)
}
function move(y,d,to){
 y.areas[d].outward++
 y.areas[to].inward++
 const key=''+d+to
 y.moves[key]=(y.moves[key]||0)+1
}
function take(ages,age){
 for(let i=0;i<ages.length;i++){
  const k=(age+i)%ages.length
  if(ages[k]){ages[k]--;return k}
 }
 return -1
}
export function settlementChange(s,d){
 const t=s.census.towns[d],a=s.census.current.areas[d]
 const n=extra(s.region,d),delta=n-t.extra
 for(let i=0;i<delta;i++){t.ages[(i*17+31)%66]++;a.arrivals++}
 for(let i=0;i>delta;i--)if(take(t.ages,31-i)>=0)a.departures++
 t.extra=n
 a.end+=delta
}
function accrue(t,k,rate){
 const v=t[k]+Math.max(0,rate)/365.2425
 t[k]=v%1
 return Math.floor(v)
}
function standing(s,d,profiles){
 const c=s.census,t=c.towns[d],a=c.current.areas[d],p=profiles[d],ages=t.ages
 const {enrolled,graduates,retained,students}=campus(s,d,p)
 t.students=students
 a.students+=enrolled;a.graduates+=graduates;a.stayed+=retained
 a.arrivals+=enrolled;a.departures+=graduates-retained
 ages[22]+=retained
 // Age cohorts on the anniversary of the first census. Keep a final open band.
 if(Math.floor((s.day-c.from)/365.2425)>Math.floor((s.day-1-c.from)/365.2425)){
  const oldest=ages.pop()
  ages.unshift(0);ages[100]+=oldest
 }
 const n=sum(ages),seed=s.day*53+d*41
 const births=accrue(t,'birth',sum(ages.slice(20,41))*(d===3?.053:.044))
 ages[0]+=births;a.births+=births
 const deaths=accrue(t,'death',sum(ages.slice(67,80))*.025+sum(ages.slice(80))*.18)
 for(let j=0;j<deaths;j++)if(take(ages,67+(seed+j)%19)>=0)a.deaths++
 const out=accrue(t,'departure',n*(.009+(1-p.pull)*.009+t.decline.severity*.05))
 for(let j=0;j<out;j++)if(take(ages,18+(seed+j)%46)>=0)a.departures++
 // Established streets have some spare bedrooms and empty homes. They cannot
 // absorb unlimited newcomers, even with a very successful local economy.
 const room=Math.max(0,Math.floor(base(d)*(d===7?1.02:1.09))+t.extra-sum(ages))
 const arrivals=accrue(t,'arrival',n*(.004+p.pull*.025)*Math.min(1,room/(base(d)*.05)))
 const visitors=Math.min(room,p.visitors)
 a.visitors+=visitors
 const regular=Math.min(room-visitors,arrivals)
 a.arrivals+=regular+visitors
 for(let j=0;j<regular+visitors;j++)ages[19+(seed+j*13)%40]++
 if(d!==7){
  const to=places[(Math.floor(s.day/17)+d)%places.length]
  const target=c.towns[to]
  if(d!==to&&to!==7&&profiles[to].pull>p.pull+.06&&sum(target.ages)<base(to)*1.08+target.extra){
   const movers=accrue(t,'transfer',n*.008*(profiles[to].pull-p.pull))
   for(let j=0;j<movers;j++){
    const age=take(ages,19+seed%35)
    if(age>=0){target.ages[age]++;move(c.current,d,to)}
   }
  }
 }
}
export function closeCensusDay(s,before,profiles){
 const y=s.census.current,after=roster(s)
 for(const p of before.values()){
  if(!p.h)continue
  const next=after.get(p.id),a=y.areas[p.d]
  if(!next?.h){
   if(diedAt(s,p,s.day))a.deaths++
   else a.departures++
  }else if(next.d!==p.d)move(y,p.d,next.d)
 }
 for(const p of after.values()){
  if(!p.h||before.get(p.id)?.h)continue
  const a=y.areas[p.d]
  if(p.born===s.day)a.births++
  else{
   a.arrivals++
   if(p.h.visitor)a.visitors++
   if(!p.part&&p.h.studentUntil)a.students++
   if(!p.part&&p.h.recruited)a.workers++
  }
 }
 for(const d of places){
  settlementChange(s,d)
  standing(s,d,profiles)
 }
 const totals=populations(s)
 for(const d of places)y.areas[d].end=totals[d]
}
export function ageBands(s,ids){
 const ages=Array(101).fill(0)
 for(const d of ids){
  const t=s.census.towns[d]
  t.ages.forEach((n,i)=>ages[i]+=n)
  ages[20]+=t.students
 }
 for(const p of roster(s).values())if(p.h&&ids.includes(p.d))ages[Math.min(100,p.age)]++
 return [0,10,20,30,40,50,60,70,80].map(i=>sum(ages.slice(i,i===80?101:i+10)))
}
