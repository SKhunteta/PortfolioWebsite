import {locate,stopsOf} from './bus.js'
import {parkingEffects} from './parking.js'
import {edges} from './passage.js'
import {locals} from './locals.js'
import {dayTrips} from './valley.js'

// An address belongs to the scene, not a save. Keep the city coordinate table
// beside its simulation so a second open city never reuses the first one's map.
const geometry=new WeakMap()
export const rememberAddresses=(s,coords)=>geometry.set(s,coords)
const parcels=(s,d)=>(d?s.region.plots?.[d]:s.lots)||[]
const point=(s,d,i)=>d?parcels(s,d)[i]:geometry.get(s)?.[i]
const {min,max,hypot,round}=Math
const score=x=>min(100,max(0,round(x)))

// Eligibility follows a resident, including between leases and across saves.
// Children become eligible at 18. A stable 16% of adults never get a licence
// or choose not to drive. It is independent of income, age and occupation.
export function canDrive(s,p){
 return !!p&&p.age>=18&&(Math.imul(p.id^0x6472,2654435761)>>>0)%100>=16
}

function fringe(r,d){
 let homes=0,shops=0
 if(d>=2&&d<=5)for(const p of r.plots?.[d]||[]){
  if(p.x<145)continue
  if(p.style===7)homes++
  if(p.style===8)shops++
 }
 return {homes,shops}
}
export function sprawlDemand(r,d){
 const {homes,shops}=fringe(r,d)
 return min(6,homes+2*shops)
}

function stopsNear(l,x,z){
 for(const offset of stopsOf(l)){
  const p=locate(l.path,offset)
  if(hypot(p.x-x,p.z-z)<=40)return true
 }
 return false
}
const hasDock=(r,d,x,z)=>r.bikes?.docks?.some(p=>p.id===d&&hypot(p.x-x,p.z-z)<=40)

// Match street-level opportunities. A lift at a station across town is of
// little help unless there is a route to it. Use the real local bus stops.
export function accessAt(s,d,x=0,z=0){
 const r=s.region,life=r.life?.[d]||{}
 const distance=hypot(x+11,z-12)
 const bus=r.lines?.some(l=>l.id===d&&stopsNear(l,x,z))
 const rail=r.rail?.[d]&&(distance<=72||bus)
 const boat=edges(d).reduce((n,i)=>n+(r.sea?.levels?.[i]||0),0)
 const bicycle=hasDock(r,d,x,z)&&r.bikes.docks.some(p=>p.id===d&&hypot(p.x-x,p.z-z)>40)
 const curb=parkingEffects(r,d)
 const connections=(bus?24:0)+(rail?14+min(8,(s.transit||0)*4):0)+min(22,boat*(d>=6?6:2))+
  (bicycle?14-curb.bike:0)+(life.crossing?6:0)+curb.walk+(life.filtered?3:0)+min(6,(r.reclaimed?.[d]||0)*2)
 let work=0,venues=0
 const sites=parcels(s,d)
 for(let i=0;i<sites.length;i++){
  const q=point(s,d,i)
  if(!q||hypot(q.x-x,q.z-z)>55)continue
  const p=sites[i]
  if(p.style===4||p.style===5)venues+=5
  if(d?p.style>=15:p.style===8||p.style===9)work+=5
  for(const firm of p.tenants||[]){
   if(!firm||firm.opening)continue
   work+=min(5,(firm.jobs||0)*.5)
   if([0,1,2,3,5,6,24,25,26,27,28,29,30].includes(firm.k))venues+=4
  }
 }
 const jobs=score(64-min(56,distance*.31)+connections+min(19,work))
 const social=score(69-min(60,distance*.33)+connections+min(21,venues)+(life.tables?4:0))
 const commute=12+max(0,round((distance-35)*.13-(bus?6:0)-(bicycle?4:0)))+min(6,sprawlDemand(r,d))
 return {jobs,social,score:round((jobs+social)/2),commute}
}

// Remote hiring needs a route to both ends. Founders and existing scripted
// jobs have their own schedules. A rail link or bike dock alone is not a bus.
export function canReachJob(s,p,site){
 const d=p.d,r=s.region
 if(d>=6||canDrive(s,p))return true
 const a=point(s,d,p.i),b=point(s,d,site)
 if(!a||!b)return true
 const walk=118+(r.life?.[d]?.crossing?16:0)+parkingEffects(r,d).walk*3
 if(hypot(a.x-b.x,a.z-b.z)<=walk)return true
 if(r.lines?.some(l=>l.id===d&&stopsNear(l,a.x,a.z)&&stopsNear(l,b.x,b.z)))return true
 if(hasDock(r,d,a.x,a.z)&&hasDock(r,d,b.x,b.z))return true
 // A regional driverless service also opens distant jobs to some households.
 return (Math.imul(p.id+site+1,1597334677)>>>0)%4<(r.auto||0)
}

export function socialReach(s,p){
 if(canDrive(s,p)||p.age<18)return 1
 const a=point(s,p.d,p.i)
 if(!a)return 1
 return min(1,.5+accessAt(s,p.d,a.x,a.z).social/120)
}

export function townAccess(s,coords,d){
 const area=s.housing?.areas?.[d]
 let weight=0,jobs=0,social=0,commute=0
 function include(x,z,n){
  const a=accessAt(s,d,x,z)
  weight+=n;jobs+=n*a.jobs;social+=n*a.social;commute+=n*a.commute
 }
 // Cottage addresses follow the resident schedule. Each existing Willow
 // Lane subdivision represents 42 households clustered around its lane.
 if(d&&s.people)for(const p of locals){
  if(p.d!==d||s.people.pages?.[p.id]?.died!==undefined)continue
  if(d>=6)include(8,-36+p.house*15,1)
  else include(6.5,64+p.house%6*7,1)
 }
 if(d>=2&&d<=5)for(let i=0;i<(s.region.estates?.[d]||0);i++)include(26+36*i,83,42)
 for(let i=0;i<(area?.sites.length||0);i++){
  const n=area.sites[i].leases.length
  if(!n)continue
  const q=d?point(s,d,i):coords?.[i]||point(s,d,i)
  if(q)include(q.x,q.z,n)
 }
 const profile=weight?{jobs:round(jobs/weight),social:round(social/weight),commute:round(commute/weight),score:round((jobs+social)/(2*weight))}:accessAt(s,d,0,0)
 return {...profile,...fringe(s.region,d),weight}
}

export function sprawlPanel(s,coords,d,{row,btn}){
 const title=id=>dayTrips[id]||'Alderton'
 const here=townAccess(s,coords,d)
 let html='<small>Getting around without a car</small>'+row('Job access',here.jobs+' / 100')+
 row('Social access',here.social+' / 100')+row('Typical commute',here.commute+' min')
 if(d>=2&&d<=5)html+=row('East Road · houses / retail sites',here.homes+' / '+here.shops)
 html+='<p>Long trips can put jobs out of reach for residents who don’t drive. Parks and gathering places help neighbors keep in touch. Bus stops or bike docks near both ends of a trip connect outlying homes to employers.</p>'+
  '<details><summary>Compare towns · access / commute</summary>'
 for(const id of [0,2,3,4,5,6,7]){
  const p=d===id?here:townAccess(s,coords,id)
  html+=row(title(id),p.score+' / 100 · '+p.commute+' min')
 }
 html+='<p>Scores estimate access to work and social life from occupied homes. Towns without tracked households use the town center. Commutes are estimates in civic minutes.</p></details>'
 if(d<6)html+=btn('buses','Plan bus routes','action')+btn('bikes','Plan bike connections','action')
 return html+btn('population','Population & zoning','action')
}
