import {tripRoad} from './highways.js'
import {roster} from './people.js'
import {capacity,protectedCount,qualifies,limitedRent,rentBudget} from './housing.js'
import {attachment} from './attachment.js'

// Match against today's remaining homes, after local rehousing and before
// outside applications. The same daily leasing speed applies across all three.
function openings(s){
 const out=[]
 s.housing.areas.forEach((d,to)=>{
  if(to===1)return // North Basin belongs to Alderton.
  d.sites.forEach((r,i)=>{
   const p=to?s.region.plots[to][i]:s.lots[i],n=capacity(p,to)
   if(n<=r.leases.length)return
   let limit=Math.ceil(n*.21),reserved=protectedCount(p,to)
   for(const h of r.leases){
    if(!h.tenure)limit--
    if(h.limited)reserved--
   }
   if(limit>0)out.push({r,n,to,limit,reserved})
  })
 })
 return out
}

// Households compare housing and travel costs against the appeal of the
// destination. Each point of local quality counts as $4 of monthly rent.
function benefit(p){
 return ((p?.score??50)-50)*4+((p?.pull??.5)-.5)*250
}

export function relocate(s,profiles=[]){
 const m=s.housing,moves=[],review=m.cycle%14===0
 if(!review&&!m.queue.some(h=>m.cycle-h.since>=3))return moves
 const homes=openings(s)
 if(!homes.length)return moves
 function move(h,from,displaced){
  let best
  const child=roster(s)?.get(h.id*4+2)
  const school=d=>child?.age<18?(profiles[d]?.factors?.Education??0)*5:0
  for(const site of homes){
   const {r,n,to,reserved}=site
   if(to===from||!site.limit||r.leases.length>=n)continue
   const limited=reserved>0&&qualifies(h)
   if(!limited&&(n-r.leases.length<=reserved||r.ask>rentBudget(h)))continue
   const rent=limited?limitedRent(h,r.ask):r.ask
   const rail=!!(s.region.rail[from]&&s.region.rail[to])
   const travel=rail?65:from>=6||to>=6?335:Math.round(215*(tripRoad(s.region,from,to)?.factor??1))
   const gain=h.rent-rent-travel+school(to)-school(from)+benefit(profiles[to])-benefit(profiles[from])
   if(!best||gain>best.gain)best={site,limited,rent,rail,gain}
  }
  if(!best)return false
  const {site,limited,rent,rail,gain}=best,{r,to}=site
  if(!displaced){
   if(gain<100)return false
   // Stable across saves. Strong ties raise the threshold to uproot a family.
   const year=Math.floor(m.cycle/364)
   const draw=(Math.imul(h.id^Math.imul(year,0x9e3779b1),0x27d4eb2d)>>>0)/2**32
   if(draw>=Math.min(.6,gain/1400)*(1-attachment(s,h,from)))return false
  }
  const taken=new Set(r.leases.map(o=>o.unit))
  let unit=0
  while(taken.has(unit))unit++
  Object.assign(h,{rent,limited,unit,tenure:0,stress:0})
  delete h.from
  delete h.since
  if(rail)h.commuteFrom=from
  else delete h.commuteFrom
  r.leases.push(h)
  site.limit--
  if(limited)site.reserved--
  moves.push({from,to,h,displaced,rail})
  return true
 }
 // Try the original town alone for the first three days. Displaced people
 // then have priority across the Sound over voluntary movers and newcomers.
 m.queue=m.queue.filter(h=>m.cycle-h.since<3||!move(h,h.from,true))
 if(review){
  // Review one cohort each fortnight, once per year. No short-term churn.
  const cohort=(m.cycle/14)%26
  for(const [from,d] of m.areas.entries()){
   if(from===1)continue
   for(const r of d.sites){
    for(let i=r.leases.length-1;i>=0;i--){
     const h=r.leases[i]
     if(h.tenure>=365&&h.id%26===cohort&&move(h,from,false))r.leases.splice(i,1)
    }
   }
  }
 }
 return moves
}
