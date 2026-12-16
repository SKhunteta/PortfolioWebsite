import {report as landings} from './fisheries.js'
import {restaurant} from './restaurants.js'
import {roadExposure,footfallLoss} from './roadEnvironment.js'
import {exitsFor} from './highways.js'
import {canReachJob} from './sprawl.js'
import {dailyCall} from './seasons.js'
import {businessFor,powerFor,sectors,sectorFor,firms,spaces,readSpace,frontage,groundCount,publiclyRun,active,tenantList} from './premises.js'
import {foodReport} from './groceries.js'
import {totals} from './housing.js'
import {roster,record,placeName} from './people.js'
import {edges,other} from './passage.js'
import {locate,stopsOf} from './bus.js'
import {stationLoss} from './growth.js'
import {valleyStop} from './valley.js'
import {powerReport} from './industry.js'

const {min,max,round,ceil,floor,hypot}=Math
export const districts=[0,2,3,4,5,6,7]
export const stock=(s,d)=>d?s.region.plots[d]:s.lots
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9
const list=f=>Array.from({length:8},(_,d)=>f(d))
export const policies=[
 ['Open applications',0,'Residents and firms can lease empty units without a grant.'],
 ['Affordable leases',3,'Lower commercial rent by 30% and protect small shops from rent spikes.'],
 ['Trade school',4,'Train workers for skilled jobs and attract engineering firms.'],
 ['Municipal broadband',4,'Improve prospects for software, research and film.'],
 ['Freight consolidation',3,'Cut import costs and improve delivery reliability.'],
 ['Shop local',2,'Give independent firms more foot traffic and priority for open units.']
]
export const packages=[
 ['Standard grant',1,0,'Pay the requested grant.'],
 ['Tax holiday',.45,7,'Pay 45% now and waive business taxes for eight operating periods.'],
 ['Workforce agreement',1.25,10,'Fund local training and recruitment. Reserve half the jobs for local hires.'],
 ['Housing covenant',1.45,4,'Fund a housing allowance to offset the employer’s rent impact.'],
 ['Clean equipment',1.2,5,'Co-finance efficient machinery to halve electricity demand.'],
 ['Smaller project',.6,-3,'Limit the project to half its jobs and energy use.'],
 ['Infrastructure bid',1.7,20,'Offer a larger upfront contribution to win a competitive bid.']
]
export function initEconomy(s){
 const old=s.economy?.v===1?s.economy:null
 const e=s.economy={v:1,serial:valid(old?.serial)?old.serial:0,revision:0,pressure:list(()=>0),
  policy:list(d=>policies.map((_,j)=>typeof old?.policy?.[d]?.[j]==='boolean'?old.policy[d][j]:!j)),
  news:Array.isArray(old?.news)?old.news.filter(a=>districts.includes(a?.d)&&valid(a.at)&&typeof a.text==='string'&&!/[<>]/.test(a.text)).slice(0,42):[],
  wait:list(d=>sectors.map((_,k)=>valid(old?.wait?.[d]?.[k])?old.wait[d][k]:0))}
 // Proposals carry designs only. Reconcile occupants against the live parcel at handover.
 for(const p of [...s.jobs.map(j=>j.p),s.previous?.p,...(s.taste?.built||[])]){
  if(p){delete p.tenants;delete p.vacancy}
 }
 const ids=new Set()
 for(const d of districts)for(const p of stock(s,d)){
  const copy={...p}
  for(const key of ['tenants','layout','offices','vacancy'])delete p[key]
  readSpace(copy,p,d)
  if(tenantList(p).length||p.layout||!firms[p.business-1]||!frontage(p,d)||firms[p.business-1].shop!==p.shop)delete p.business
  for(const b of tenantList(p)){
   if(ids.has(b.uid))b.uid=++e.serial
   ids.add(b.uid);e.serial=max(e.serial,b.uid)
  }
 }
 refresh(s)
}
export const upkeep=(s,d)=>policies.reduce((n,[,cost],j)=>n+(s.economy.policy[d][j]?cost:0),0)
function news(s,d,text){
 const e=s.economy
 e.news.unshift({d,text,at:s.housing.cycle})
 e.news.length=min(42,e.news.length)
}
const worker=p=>p.house===undefined&&p.status==='housed'&&p.age>=18&&p.age<66&&(p.role<0||p.role>2)
import {impact,industryJobs} from './forestIndustry.js'
export function refresh(s){
 const e=s.economy
 if(!e)return
 e.revision++
 const taken=new Set(),people=[...(roster(s)?.values()||[])].filter(worker)
 for(const d of districts){
  const pool=people.filter(p=>p.d===d),byId=new Map(pool.map(p=>[p.id,p]))
  const tenants=[],workplaces=new Map()
  stock(s,d).forEach((p,i)=>{
   for(const b of tenantList(p)){tenants.push(b);workplaces.set(b,i)}
  })
  let impact=0
  for(const b of tenants){
   if(b.owner&&(!byId.has(b.owner)||taken.has(b.owner)))b.owner=0
   if(b.owner)taken.add(b.owner)
  }
  for(const b of tenants){
   b.staff=[]
   if(!active(b))continue
   const f=businessFor(b)
   if(b.owner)b.staff.push(b.owner)
   for(const skilled of [true,false]){
    for(const p of pool){
     if(b.staff.length>=b.jobs)break
     if(taken.has(p.id)||b.cuisine&&p.job==='University student'||skilled&&!f.skills.includes(p.job))continue
     if(!canReachJob(s,p,workplaces.get(b)))continue
     taken.add(p.id);b.staff.push(p.id)
    }
   }
   impact+=b.jobs*(f.pay>75?1.5:.65)*(b.homes?.2:1)*(b.local?.6:1)
  }
  e.pressure[d]=min(22,round(impact/(9+totals(s,d).vacant)))
 }
 const posts=industryJobs(s.longwater)
 for(const p of people)delete p.forestry
 for(const post of posts){
  let places=post.count
  for(const p of people){
   if(taken.has(p.id)||p.role>=0||p.job==='University student'||p.d>=6)continue
   taken.add(p.id)
   p.forestry={name:post.name,job:post.job}
   if(!--places)break
  }
 }
}
// Split a finite pool of purchases across open visitor-facing businesses.
// Values in accounts are thousands. The treasury only sees the ordinary tax.
const visitorShops=new Set([0,1,2,3,4,5,6,9,10,24,25,26,27,28,29,30])
function cruiseTrade(m,call){
 if(!call?.visitors)return
 const stores=m.busy.filter(u=>visitorShops.has(u.b.k)&&u.j<groundCount(u.p)&&!u.locked)
 const tickets=floor(call.visitors*.36),sales=floor(call.retained*.6/1000)
 if(!stores.length)return
 for(const [i,u] of stores.entries()){
  const split=n=>floor(n/stores.length)+(i<n%stores.length?1:0)
  u.excursionCustomers=split(tickets)
  u.customers+=u.excursionCustomers
  u.excursionSales=split(sales)
 }
}
// Snapshot demand before operating businesses. At midnight the civic clock
// has advanced, but the sales being settled belong to the day just ended.
export function markets(s,c,tradeDay=s.day){
 const r=s.region,e=s.economy,people=[...roster(s).values()].filter(worker)
 const power=powerReport(s,true)
 const calendar=tradeDay===s.day?s:{day:tradeDay,sound:s.sound,region:r}
 const fish=landings(s,tradeDay)
 const towns=[]
 for(const d of districts){
  const policy=e.policy[d],food=foodReport(s,c,d),housing=totals(s,d),sites=stock(s,d)
  const stops=r.lines.filter(l=>l.id===d).flatMap(l=>stopsOf(l).map(v=>locate(l.path,v)))
  const ferry=sum(edges(d),i=>r.sea.levels[i])
  const connected=d<6||edges(d).some(i=>r.sea.levels[i]&&other(i,d)<6)
  const regularVisitors=(1-impact(s).tourism/100)*([8,0,2,7,10,12,4,7][d]+(r.rail[d]?4:0)+min(6,ferry))*(d>=6&&!connected?.4:1)
  const call=dailyCall(calendar,d)
  const visitors=regularVisitors+min(15,Math.floor((call?.visitors||0)/120))
  const pool=people.filter(p=>p.d===d)
  const m=towns[d]={d,policy,wait:e.wait[d],food,housing,stops,ferry,connected,visitors,regularVisitors,pool,units:[],counts:sectors.map(()=>0),
   output:{},needs:{},power,rail:!!r.rail[d],hydro:r.industry.plant&&(d<6||d===6&&r.industry.cable),
   yard:r.industry.yard,works:r.works[d],pressure:e.pressure[d],cycle:s.housing.cycle,projects:s.jobs.length+sites.filter(p=>p.newWork&&p.age<12).length}
  sites.forEach((p,i)=>{
   if(!frontage(p,d))return
   const at=d?p:c[i],bus=stops.some(v=>distance(v,at)<=32)
   const near=hypot(at.x-valleyStop[0],at.z-valleyStop[1])<=45
   const loss=near?stationLoss(r,d,bus):0
   const homes=sum(food.points,a=>distance(a,at)<62?a.count:0)
   const locked=p.protected||!d&&s.jobs.some(v=>v.i===i)
   for(const space of spaces(p)){
    const b=p.tenants?.[space.j]
    const u={...space,p,i,d,b,at,bus,loss,homes,locked,near,customers:0}
    m.units.push(u)
    if(!b)continue
    m.counts[b.k]++
    if(active(b)){
     const f=businessFor(b)
     if(f.output)m.output[f.output]=(m.output[f.output]||0)+max(1,round(6*b.jobs/f.jobs))
     if(f.input)m.needs[f.input]=(m.needs[f.input]||0)+3
    }
   }
  })
  m.busy=m.units.filter(u=>active(u.b))
  m.free=m.units.filter(u=>!u.b&&!u.locked&&!u.p.business)
  m.jobs=sum(m.busy,u=>u.b.jobs)
  if(food.stores.length)m.needs.provisions=(m.needs.provisions||0)+food.stores.length*3
  if(d===6&&m.yard)m.needs.parts=(r.industry.job?6:2)
  if(d===2||d===3)m.output.produce=(m.output.produce||0)+(r.works[d]===2?6:2)
  if(d===4)m.output.logs=(m.output.logs||0)+2
  for(const a of food.points){
   const closest=new Map()
   for(const u of m.busy){
    const k=u.b.k,dist=distance(u.at,a)
    if(dist<=sectors[k].radius&&dist<(closest.get(k)?.dist??Infinity))closest.set(k,{u,dist})
   }
   for(const {u} of closest.values())u.customers+=a.count
  }
  // Co-located kitchens tie on distance. Share those households across
  // the hall without creating a new pool of diners for every menu.
  const halls=new Map()
  for(const u of m.busy)if(u.b.k===2&&groundCount(u.p)>1){
   if(!halls.has(u.p))halls.set(u.p,[])
   halls.get(u.p).push(u)
  }
  for(const units of halls.values()){
   const total=sum(units,u=>u.customers)
   units.forEach((u,j)=>u.customers=floor((total+j)/units.length))
  }
  // A finite pool of travelers stops along East Road. Divide the potential
  // visits over every shop entrance so adding empty units cannot mint sales.
  if(d>=2&&d<=5){
   const retail=m.units.filter(u=>u.p.style===8&&u.at.x>=145&&u.j<groundCount(u.p))
   if(retail.length){
    const pool=sum(exitsFor(r,d),e=>e.age<0?0:(e.kind===1?60:e.kind===2?12:32)*(1+min(e.age,90)/180))
    for(const u of retail){
     u.highway=floor(min(120,pool)/retail.length)
     if(active(u.b)&&visitorShops.has(u.b.k))u.customers+=u.highway
    }
   }
  }
  const severity=s.census?.towns?.[d]?.decline?.severity||0
  if(severity)for(const u of m.busy)u.customers=round(u.customers*(1-.42*severity))
  // Local roadside exposure affects the walk-in catchment before ship visits.
  for(const u of m.busy)if(u.customers&&d<6){
   const loss=footfallLoss(roadExposure(s,d,u.at.x,u.at.z,u.p))
   if(loss)u.customers=round(u.customers*(1-loss/100))
  }
  cruiseTrade(m,call)
 }
 const supply={},demand={}
 for(const m of towns.filter(Boolean)){
  for(const [key,n] of Object.entries(m.output))supply[key]=(supply[key]||0)+n*(m.connected?1:.2)
  for(const [key,n] of Object.entries(m.needs))demand[key]=(demand[key]||0)+n
 }
 // Keep the baseline from year-round suppliers for automatic lease retries.
 // Spring has no crab or coho. Only surplus oysters can be counted on then.
 const leanSupply={...supply}
 function land(d,key,amount){
  if(!amount)return
  const m=towns[d]
  m.output[key]=(m.output[key]||0)+amount
  supply[key]=(supply[key]||0)+amount*(m.connected?1:.2)
 }
 land(6,'catch',fish.supply[6])
 land(7,'catch',fish.supply[7])
 land(6,'provisions',fish.provisions)
 if(fish.oysterFloor)leanSupply.catch=(leanSupply.catch||0)+fish.oysterFloor*(towns[7].connected?1:.2)
 for(const m of towns.filter(Boolean)){
  m.supply=supply;m.leanSupply=leanSupply;m.demand=demand
  m.freight=min(1,(m.connected?.55:.05)+(m.rail?.15:0)+min(.18,m.ferry*.06)+(m.policy[4]?.28:0)+(supply.freight?.16:0))
  // A mainland connection lets each island trade through its neighbor as well.
  if(!m.connected&&r.sea.levels[5]&&towns[m.d===6?7:6].connected)m.freight=min(1,m.freight+.35)
 }
 return towns
}
const skilled=(m,f)=>m.pool.filter(p=>f.skills.includes(p.job)).length
export function suitability(m,u,f){
 const {d,policy}=m
 if(!f.uses.includes(u.layout)||u.area<f.min)return null
 const a=f.towns.includes(d),passers=u.bus||u.near&&m.rail
 const reasons=[]
 let score=29
 function add(n,label){if(n){score+=n;reasons.push({n,label})}}
 add(a?18:0,'Local specialty')
 add(min(11,round((u.area-f.min)/14)),'Floor space')
 add(passers?10:0,'Transit nearby')
 if(u.highway&&visitorShops.has(f.k))add(min(18,u.highway),'Highway visitors')
 add(u.p.cover?4:0,'Sheltered frontage')
 add(policy[1]||publiclyRun.includes(u.layout)?9:0,'Lower rent')
 add(policy[2]||skilled(m,f)>1?7:0,'Skilled workers')
 add(m.housing.vacant>=4?5:f.jobs>30?-7:0,'Workforce housing')
 if(f.k<7||f.k>=24&&f.k<=30||[10,16,20].includes(f.k))add(min(22,round(u.homes/2)),'Nearby households')
 if([0,2,6,9,10,14,25,26,27,28,29,35].includes(f.k))add(round(m.visitors*.9),'Visitors')
 if([7,14,15,21,31,32].includes(f.k))add(policy[3]?16:-6,'Broadband')
 if([7,15,21,31,32].includes(f.k))add(m.hydro?10:0,'Clean power')
 if(f.k===8)add(min(16,m.projects*4),'Construction activity')
 if(f.k===13)add(m.yard?16:-14,'Bellhaven shipyard')
 if([11,13,18,19,33,34].includes(f.k))add(m.ferry?12:-10,'Harbor connections')
 if([17,22].includes(f.k))add(m.works===2?10:0,'Orchards')
 if(f.mw)add(round(m.freight*14)-6,'Freight connections')
 if(f.input)add(m.supply[f.input]?6:-4,'Regional suppliers')
 // Different menus still compete for the same diners, but less directly.
 const others=max(0,m.counts[f.k]-(u.b?.k===f.k?1:0))
 const same=f.id?m.units.filter(v=>v.b&&v.b!==u.b&&v.b.cuisine===f.id).length:others
 add(-min(32,same*12+min(12,(others-same)*3)),'Competitors')
 add(-round(u.loss/2),u.loss<0?'Station footfall':'Street works')
 return {score:max(0,min(100,score)),reasons}
}
export function choices(m,f){
 return m.free.flatMap(u=>{
  const fit=suitability(m,u,f)
  return fit?[{...fit,u}]:[]
 }).sort((a,b)=>b.score-a.score)
}
export function bids(towns,d,k,deal=0){
 const f=sectors[k],m=towns[d],pkg=packages[deal],local=choices(m,f)
 const rival=towns.filter(o=>o&&o.d!==d&&o.policy[0]&&o.wait[k]<=o.cycle).flatMap(o=>choices(o,f).slice(0,1)).sort((a,b)=>b.score-a.score)[0]
 const cost=round((firms.find((_,i)=>sectorFor(i)===k)?.grant||30+f.jobs*3)*pkg[1])
 const jobs=ceil(f.jobs*(deal===5?.5:1))
 const pressure=min(22,round(jobs*(f.pay>75?1.5:.65)*(deal===3?.2:deal===2?.6:1)/(9+m.housing.vacant)))
 return {local,rival,cost,jobs,pressure,target:max(48,rival?.score||0),bonus:pkg[2]}
}
export function founders(m,towns){
 const owners=new Set(towns.filter(Boolean).flatMap(o=>o.units.map(u=>u.b?.owner)))
 const seen=new Set(),ideas=[]
 for(const p of m.pool.slice().sort((a,b)=>(b.role>=0)-(a.role>=0)||a.id-b.id)){
  if(owners.has(p.id))continue
  const k=p.job==='Baker'?6:sectors.find(f=>f.jobs<=23&&f.skills.includes(p.job))?.k
  if(k===undefined||seen.has(k)||m.counts[k]>=2||m.wait[k]>m.cycle)continue
  ideas.push({p,k});seen.add(k)
 }
 return ideas
}
function open(s,u,k,opts={}){
 const f=sectors[k],e=s.economy
 const b={uid:++e.serial,k,name:f.name,age:0,coop:false,branch:false,green:false,small:false,local:false,homes:false,sponsor:0,bad:0,good:0,opening:1,relief:0,loan:0,holiday:0,jobs:0,tax:0,lost:0,loss:0,customers:0,owner:0,staff:[],rent:0,revenue:0,cost:0,...opts}
 ;(u.p.tenants??=[])[u.j]=b
 delete u.p.vacancy
 if(!u.j)u.p.shop=f.shop
 if(b.owner)record(s,b.owner,'Founded '+b.name+' in '+placeName(u.d)+'.')
 news(s,u.d,b.name+(b.opening?' is fitting out premises in ':' opened in ')+placeName(u.d)+'.')
 return b
}
const named=(p,k)=>p.name.split(' ')[0]+'’s '+sectors[k].type
export function decide(s,c,d,action){
 const [verb,...args]=action.split('-'),[k,i,j,n]=args.map(Number)
 const e=s.economy,towns=markets(s,c),m=towns[d],f=sectors[k]
 const unit=m.free.find(u=>u.i===i&&u.j===j)
 const cooldown=()=>e.wait[d][k]>s.housing.cycle
 if(verb==='kitchen'){
  const r=restaurant(args[0])
  if(!r||!unit||s.cash<r.grant||!suitability(m,unit,businessFor({k:2,cuisine:r.id})))return
  s.cash-=r.grant
  // Hire from a forecast now. Do not post receipts before settlement.
  const b=open(s,unit,2,{name:r.name,cuisine:r.id,opening:0})
  b.jobs=accounts(m,{...unit,b,customers:unit.homes}).jobs
  refresh(s)
  return r.name+' opened in '+placeName(d)+' · '+r.type+' · '+r.hours
 }
 if(verb==='policy'&&policies[k]){
  m.policy[k]=!m.policy[k]
  return policies[k][0]+(m.policy[k]?' enabled.':' disabled.')
 }
 if(verb==='relief'){
  const b=m.busy.find(u=>u.b.uid===k)?.b
  if(!b||b.relief||s.cash<18)return
  s.cash-=18;b.relief=6;b.bad=0
  return b.name+' received six periods of rent relief.'
 }
 if(verb==='pass'&&f&&!cooldown()){
  e.wait[d][k]=s.housing.cycle+12
  return f.name+' declined for twelve budgets.'
 }
 if(!unit||!f||!suitability(m,unit,f))return
 if(verb==='start'){
  const p=founders(m,towns).find(v=>v.p.id===n&&v.k===k)?.p
  const mode=+args[4],cost=[24,36,12][mode]
  if(!p||cost===undefined||s.cash<cost)return
  s.cash-=cost
  open(s,unit,k,{owner:p.id,name:named(p,k),loan:mode===0?12:0,relief:mode===1?12:0,coop:mode===2})
 }else if(verb==='bid'&&packages[n]&&!cooldown()){
  const {cost,rival,bonus,target,pressure}=bids(towns,d,k,n)
  if(s.cash<cost)return
  const score=suitability(m,unit,f).score+bonus
  if(score<target){
   e.wait[d][k]=s.housing.cycle+8
   if(rival&&rival.score>=48&&towns[rival.u.d].policy[0]){
    open(s,rival.u,k,{opening:3})
    const text=f.name+' chose '+placeName(rival.u.d)+'. Your grant was returned.'
    news(s,d,text);return text
   }
   return 'Offer declined. Improve the site before applying again.'
  }
  s.cash-=cost
  open(s,unit,k,{opening:f.jobs>25?3:2,holiday:n===1?8:0,local:n===2,homes:n===3,green:n===4,small:n===5})
  if(pressure>=5)news(s,d,'Renters protested the deal with '+f.name+' over rising housing costs.')
  else if([2,3,4].includes(n))news(s,d,'Residents backed the terms for '+f.name+'.')
 }else return
 refresh(s)
 return f.type+' approved in '+placeName(d)+'.'
}
const lowSeason=36
// All operating figures are in thousands per representative budget period.
export function accounts(m,u){
 const b=u.b,f=businessFor(b),fit=suitability(m,u,f)?.score||0
 const cap=ceil(f.jobs*(b.small?.5:1))
 const local=b.owner||b.coop
 const shared=publiclyRun.includes(u.layout)
 const supplied=f.input?min(1,(m.supply[f.input]||0)/max(3,m.demand[f.input]||0))*m.freight:1
 const orders=f.output?min(1,(m.demand[f.output]||0)/max(1,m.supply[f.output]||0))*m.freight:0
 const foot=min(1,u.customers/max(6,cap*2))
 const seasonal=[9,10].includes(f.k)&&m.cycle%48>=lowSeason
 const demand=min(1,.12+(b.coop?.08:0)+fit/130+foot*.22+orders*.17+(local&&m.policy[5]?.16:0)+(b.sponsor?.12:0))
 const jobs=max(1,min(ceil(cap*demand),b.local?max(1,(m.pool.length-sum(m.busy.filter(v=>v.b!==b),v=>v.b.staff.length))*2):cap))
 const wages=round(jobs*f.pay/24)
 const rent=b.relief?0:ceil((1+u.area/48)*(shared?.38:m.policy[1]?.7:1)*(1+(m.policy[1]?0:m.pressure/30)))
 const energy=ceil(powerFor(b)*(m.hydro?1.1:2.2))
 const supplies=ceil(jobs*(f.input?1.1-supplied*.84:.22))
 const cost=wages+rent+energy+supplies+(b.loan?2:0)
 const gross=round(jobs*(f.pay/24+2.85)*demand*(seasonal?.46:1))+(u.excursionSales||0)
 const revenue=round(gross*(1-u.loss/100))
 const tax=b.holiday?0:round(revenue*.09)
 const lost=b.holiday?0:round(gross*.09)-tax
 return {jobs,customers:u.customers,loss:u.loss,cost,revenue,rent,tax,lost,wages,energy,supplies,seasonal}
}
function operate(s,m,u){
 const b=u.b
 if(b.opening){
  b.opening--
  if(!b.opening)news(s,m.d,b.name+' opened its doors.')
  else return false
 }
 const a=accounts(m,u),old=b.bad
 for(const key of ['jobs','customers','loss','cost','revenue','rent','tax','lost'])b[key]=a[key]
 b.age++
 for(const key of ['loan','holiday','relief','sponsor'])if(b[key])b[key]--
 const margin=b.revenue-b.cost-b.tax
 b.bad=margin<0?b.bad+1:max(0,b.bad-2)
 b.good=margin>=2?b.good+1:0
 if(b.bad===2&&old<2){
  news(s,m.d,b.name+' is losing money. Rent relief may help.')
  if(b.owner)record(s,b.owner,'Asked the town for rent relief at '+b.name+'.')
 }
 if(old>=2&&!b.bad)news(s,m.d,b.name+' has recovered.')
 if(b.good===8&&!b.branch){
  b.sponsor=4
  news(s,m.d,b.name+' is sponsoring a neighborhood market for four budgets.')
 }
 return (old>=4)!==(b.bad>=4)||b.age===1
}
function departure(s,m,u){
 const b=u.b,f=businessFor(b)
 const next=choices(m,f).find(v=>v.score>=62&&v.score>(suitability(m,u,f)?.score||0)+10&&v.u.p!==u.p&&!v.u.b&&!v.u.p.tenants?.[v.u.j])
 u.p.tenants[u.j]=null
 u.p.vacancy=5
 const text=next?b.name+' moved to a stronger location.':b.name+' closed after six losing periods.'
 if(next){
  const {p,j}=next.u
  ;(p.tenants??=[])[j]=b
  delete p.vacancy
  if(!j)p.shop=f.shop
  Object.assign(b,{opening:1,bad:0,jobs:0,tax:0,staff:[]})
 }else m.wait[b.k]=m.cycle+24
 news(s,m.d,text)
 if(b.owner)record(s,b.owner,text)
}
// Do not automatically repeat a failed lease on the strength of a high
// site score alone. Forecast actual sales, including the next low season.
function viable(m,u,k,owner,cuisine){
 if(!m.wait[k])return true
 const f=businessFor({k,cuisine}),rivals=m.busy.filter(v=>v.b.k===k)
 const customers=(visitorShops.has(k)?u.highway||0:0)+sum(m.food.points,a=>{
  const d=distance(a,u.at)
  return d<=f.radius&&!rivals.some(v=>distance(a,v.at)<=d)?a.count:0
 })
 // Include the new firm's own effect on rents and on the regional market.
 // A one-day cruise visit cannot sustain a year-round storefront.
 const market={...m,supply:m.leanSupply,counts:m.counts.slice(),cycle:lowSeason,visitors:m.regularVisitors,
  pressure:min(22,m.pressure+ceil(f.jobs*(f.pay>75?1.5:.65)/(9+m.housing.vacant)))}
 market.counts[k]++
 if(f.input)market.demand={...m.demand,[f.input]:(m.demand[f.input]||0)+3}
 if(f.output)market.supply={...market.supply,[f.output]:(market.supply[f.output]||0)+6*(m.connected?1:.2)}
 // Stress-test the lease without temporary bonuses from unfilled homes or
 // the current mix of applicants. A trade school still guarantees training.
 market.pool=[]
 market.housing={...m.housing,vacant:0}
 const {revenue,cost,tax}=accounts(market,{...u,customers,b:{k,owner,cuisine}})
 return revenue>cost+tax
}
function arrivals(s,m,towns){
 if(!m.policy[0]||!m.free.length||(m.cycle+m.d)%4)return false
 const ideas=founders(m,towns)
 const eligible=u=>!(u.p.vacancy>1)&&!u.p.tenants?.[u.j]
 for(const {b} of m.busy){
  if(b.good<12||b.branch||m.counts[b.k]>=2||m.wait[b.k]>m.cycle)continue
  const spot=choices(m,businessFor(b)).find(v=>eligible(v.u)&&v.score>=62&&viable(m,v.u,b.k,undefined,b.cuisine))
  if(!spot)continue
  open(s,spot.u,b.k,{name:b.name,branch:true,cuisine:b.cuisine})
  b.good=0
  if(b.owner)record(s,b.owner,'Opened a second location for '+b.name+'.')
  return true
 }
 let best
 for(const f of sectors){
  if(m.counts[f.k]>=2||m.wait[f.k]>m.cycle||f.jobs>35)continue
  const idea=ideas.find(q=>q.k===f.k)
  const bonus=idea?m.policy[5]?18:7:0
  const spot=choices(m,f).find(v=>v.score+bonus>=57&&v.score+bonus>(best?.score??0)&&eligible(v.u)&&viable(m,v.u,f.k,idea?.p.id))
  if(!spot)continue
  best={score:spot.score+bonus,u:spot.u,p:idea?.p,k:f.k}
 }
 if(!best)return false
 const {u,p,k}=best
 open(s,u,k,p?{owner:p.id,name:named(p,k)}:{})
 return true
}
export function settle(s,c,tradeDay=s.day){
 const e=s.economy,changed=new Set()
 // Adopt the original six one-off grants without charging an existing lease twice.
 for(const d of districts)for(const p of stock(s,d)){
  if(p.vacancy>1){p.vacancy--;if(p.vacancy===1)changed.add(d)}
  if(p.business&&frontage(p,d)&&firms[p.business-1]?.shop===p.shop){
   open(s,{p,j:0,d},sectorFor(p.business-1),{opening:0})
   delete p.business;changed.add(d)
  }
 }
 const towns=markets(s,c,tradeDay)
 for(const m of towns.filter(Boolean)){
  for(const u of m.units){
   if(!u.b)continue
   if(operate(s,m,u))changed.add(m.d)
   if(u.b.bad>=6&&!u.locked){departure(s,m,u);changed.add(m.d)}
  }
  if(arrivals(s,m,towns))changed.add(m.d)
 }
 refresh(s)
 return changed
}
export function balance(s,d){
 if(!s.economy)return 0
 let net=-upkeep(s,d)
 for(const p of stock(s,d)){
  for(const u of tenantList(p)){
   if(active(u)&&u.loan)net+=2
  }
  if(publiclyRun.includes(p.layout)){
   net-=2
   for(const space of spaces(p))if(publiclyRun.includes(space.layout)&&active(p.tenants?.[space.j]))net+=p.tenants[space.j].rent
  }
 }
 return net
}

// A deliberate use conversion includes the first operator. Secondary units
// remain available for recruitment. Ordinary renovations never revive a
// closed business, and the preview cannot allocate a real lease or staff.
export function openingTenant(p,old,d){
 if(!frontage(p,d))return
 const layout=p.layout||0
 if(frontage(old,d)&&(old.layout||0)===layout&&(layout||old.shop===p.shop))return
 const area=spaces(p).find(u=>u.j===0)?.area
 const preferred=layout?[0,10,2,17,8,20,16,12,19,9,11,2][layout]:[0,1,2,3,4,30,28][p.shop]
 const fits=f=>f&&f.uses.includes(layout)&&f.min<=area&&(layout||f.shop===p.shop)
 const f=fits(sectors[preferred])?sectors[preferred]:sectors.find(fits)
 return f||null
}
export function fitFront(s,p,old,d){
 const f=openingTenant(p,old,d)
 if(!f)return p
 if(!s)return {...p,shop:f.shop,tenants:[{k:f.k,name:f.name,opening:0}]}
 open(s,{p,d,j:0},f.k,{jobs:f.jobs,opening:0})
 return p
}
