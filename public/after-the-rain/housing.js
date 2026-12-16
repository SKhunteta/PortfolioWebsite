import {rememberAddresses} from './sprawl.js'
import {roadExposure} from './roadEnvironment.js'
import {transportCost} from './ownership.js'
import {officeArea,upper} from './premises.js'
import {floorArea,residentialArea} from './architecture.js'
// Household rents and incomes are monthly dollars. Construction grants are in $k.
// Each district mirrors its editable plots. A renovation retains the lease book.
import {units} from './plots.js'
import {locate,stopsOf,roadsFor} from './bus.js'
const {max,min,round,ceil,hypot}=Math
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9
const leaseDays=365
export const rentCapPercent=5,stressDays=90
export const shares=[0,10,20,30,50,75,100]
// Keep the original storefront's first-floor allowance when changing desks.
// Hand-painted streets have their own ground layout. Only their actual
// residential modules above it can house people.
const originalFront=p=>!p.plan.ground||p.plan.ground.every(cell=>cell===2)
const existingUnits=new WeakMap()
// Summing a series of fractional bays can fall a few ulps below half a unit.
const homesForArea=area=>round(area/56+1e-9)
export function capacity(p,id){
 if(!p)return 0
 if(id)return units(p)
 if(p.style===7)return 1
 const top=upper(p)
 if(!(p.style<4&&top<p.h))return 0
 if(!p.plan?.layers)return max(1,homesForArea(floorArea(p,true)-officeArea(p)))
 if(!originalFront(p))return homesForArea(residentialArea(p,top))
 if(!p.plan.layers.some((l,i)=>i>=top&&(l.kind==='rooms'||l.kind==='cottages')&&l.cells.some(Boolean)))return 0
 return max(1,existingUnits.get(p)||0,homesForArea(residentialArea(p,1)-officeArea(p)))
}
export const protectedCount=(p,id)=>ceil(capacity(p,id)*(shares[p?.reserve]||0)/100)
export const grant=(p,old,id)=>max(0,protectedCount(p,id)-protectedCount(old,id))*6
const district=()=>({sites:[],displaced:0,returned:0,left:0,arrivals:0,wins:0,overruled:0,trend:[]})
const register=()=>({leases:[],ask:0,signers:0,wait:0})
const stock=(s,id)=>id?s.region.plots[id]:s.lots
const point=(p,id,i,coords)=>id?p:coords[i]
export const qualifies=h=>h.pay<=4800
export const limitedRent=(h,ask)=>min(1200,round(h.pay*.30),ask)
const tenant=(m,local)=>{const id=++m.serial;return {id,pay:round((3100+(id*3517)%6800)*local),rent:0,tenure:0,stress:0,limited:false}}
const zoneFactor=id=>id===0?1:id===5?.9:id>=6?.84:.75
const okTenant=h=>h&&[h.id,h.pay,h.rent,h.tenure,h.stress].every(valid)&&h.pay>0&&typeof h.limited==='boolean'
// Only a new household can select a lower market rent ceiling.
export const rentBudget=h=>h.pay*(Number.isFinite(h.budgetShare)&&h.budgetShare>=.28&&h.budgetShare<=.355?h.budgetShare:.355)
// A lease keeps its unit when a neighbour leaves. Migrate older saves in
// lease order and repair duplicate/out-of-range slots after a renovation.
function assignUnits(r,n){
 const used=new Set(),pending=[]
 for(const h of r.leases){
  if(valid(h.unit)&&h.unit<n&&!used.has(h.unit))used.add(h.unit)
  else pending.push(h)
 }
 let next=0
 for(const h of pending){
  while(used.has(next))next++
  h.unit=next++
 }
}
export function initHousing(s,coords,lease){
 rememberAddresses(s,coords)
 const last=s.housing,restore=last?.version===1&&valid(last.serial)&&valid(last.cycle)
 const m=s.housing={version:1,serial:restore?last.serial:0,cycle:restore?last.cycle:0,areas:[],queue:[],news:[]}
 if(restore){
  if(Array.isArray(last.queue))m.queue=last.queue.filter(h=>okTenant(h)&&valid(h.from)&&h.from<8&&valid(h.since))
  if(Array.isArray(last.news))m.news=last.news.filter(n=>valid(n?.id)&&valid(n.at)&&typeof n.msg==='string'&&!/[<>]/.test(n.msg)).slice(0,60)
 }
 for(let id=0;id<8;id++){
  const d=district(),prev=restore&&last.areas?.[id]
  m.areas.push(d)
  if(prev){
   for(const key of ['arrivals','returned','left','displaced','wins','overruled'])if(valid(prev[key]))d[key]=prev[key]
   if(Array.isArray(prev.trend))d.trend=prev.trend.filter(v=>Array.isArray(v)&&v.length===4&&v.every(valid)).slice(-12)
  }
  stock(s,id).forEach((p,i)=>{
   if(!valid(p.reserve)||p.reserve>=shares.length)p.reserve=0
   const r=register(),old=prev?.sites?.[i]
   let n=capacity(p,id)
   d.sites.push(r)
   if(!n)return
   if(Array.isArray(old?.leases)&&valid(old.ask)&&old.leases.every(okTenant)){
    // Older layered saves counted the first floor as housing. Honor occupied
    // homes until redevelopment, without transferring them to new drafts.
    if(!id&&p.plan?.layers&&originalFront(p)&&old.leases.length>n){
     n=max(n,min(old.leases.length,round(residentialArea(p,upper(p))/56)))
     existingUnits.set(p,n)
    }
    r.leases=old.leases.slice(0,n)
    assignUnits(r,n)
    if(valid(old.addressId))r.addressId=old.addressId
    for(const k of ['ask','wait','signers'])if(valid(old[k]))r[k]=old[k]
    return
   }
   r.ask=asking(s,coords,lease,id,i,p)
   for(let k=0;k<round(n*.94);k++){
    const h=tenant(m,zoneFactor(id))
    // A mix of incumbent incomes and older, below-market leases.
    if(h.id%4!==0)h.pay=max(h.pay,round(r.ask*(2.62+.17*(h.id%8))))
    h.rent=round(min(r.ask*(.78+(h.id%10)*.02),h.pay*.31))
    // Stagger incumbent lease anniversaries. New and rehoused tenants start at day zero.
    h.tenure=(h.id*139)%leaseDays;r.leases.push(h)
   }
   assignUnits(r,n)
   assign(r,protectedCount(p,id))
  })
 }
}
export function asking(s,coords,base,id,i,p){
 const {x,z}=point(p,id,i,coords)
 let premium=(p.style===3?95:p.style===7?190:0)+28*p.roof+9*p.trees+(p.newWork?115:0)
 stock(s,id).forEach((q,j)=>{
  if(j===i)return
  const a=point(q,id,j,coords),dist=hypot(x-a.x,z-a.z)
  if(dist<38)premium+=(1-dist/38)*([4,5].includes(q.style)?145:q.style===6?-65:q.newWork?82:6*q.trees)
 })
 if(s.region.highways?.some(age=>age!=null))premium-=roadExposure(s,id,x,z,p).rent
 return round(max(640,base*zoneFactor(id)*(1+(s.economy?.pressure?.[id]||0)/100)+premium))
}
function reachable(id,x,z,grid){
 if(id>5)return false
 return roadsFor(id,grid).some(([a,b,c,d])=>hypot(x-min(max(x,a),c),z-min(max(z,b),d))<=32)
}
function assign(r,quota){
 // Longstanding eligible tenants keep their protection first.
 const eligible=r.leases.filter(qualifies).sort((a,b)=>b.limited-a.limited||a.pay-b.pay)
 for(const h of r.leases)h.limited=false
 for(const h of eligible.slice(0,quota)){h.limited=true;h.rent=limitedRent(h,r.ask)}
}
export function hearing(s,id,i,p){
 const old=stock(s,id)[i],r=s.housing.areas[id].sites[i],n=capacity(p,id),quota=protectedCount(p,id)
 const lost=max(0,(r?.leases.length||0)-n),cut=max(0,protectedCount(old,id)-quota)
 const risk=r?.leases.filter(h=>qualifies(h)&&!h.limited).length||0
 const upzone=n>=8&&(!old||old.style>=4||n>=capacity(old,id)*1.5||p.style!==old.style)
 const target=min(n,max(protectedCount(old,id),ceil(n*.2)))
 const demand=lost?'Keep '+r.leases.length+' homes for current tenants':cut?'Retain '+protectedCount(old,id)+' affordable homes':upzone&&quota<target?'Reserve at least '+target+' homes at affordable rents':''
 const signatures=demand?ceil(5+lost*2.2+cut+risk+Math.sqrt(n)*3):0
 return {lost,cut,demand,signatures,n,quota}
}
function news(m,id,msg){
 m.news.unshift({at:m.cycle,id,msg});m.news.length=min(60,m.news.length)
}
export function decide(s,id,i,p,label){
 const m=s.housing,d=m.areas[id],a=hearing(s,id,i,p)
 if(!a.signatures)return
 d.overruled++
 news(m,id,label+' · '+a.signatures+' residents opposed the approved plan. “'+a.demand+'.”')
}
function displace(s,id,h){
 const m=s.housing
 m.areas[id].displaced++
 m.queue.push({...h,limited:false,stress:0,from:id,since:m.cycle})
}
// Called once at handover. For a removal the site has already left the plot array.
export function handover(s,coords,base,id,i,label,operation='edit'){
 const m=s.housing,d=m.areas[id],p=operation==='remove'?null:stock(s,id)[i]
 if(operation==='insert')d.sites.splice(i,0,register())
 const r=d.sites[i]??(d.sites[i]=register()),n=capacity(p,id)
 if(r.leases.length>n){
  const lost=r.leases.sort((a,b)=>b.limited-a.limited||b.tenure-a.tenure).splice(n)
  for(const h of lost)displace(s,id,h)
  news(m,id,label+' · '+lost.length+' households displaced by redevelopment.')
 }
 if(!n)d.sites[i]=register()
 else{
  r.ask=asking(s,coords,base,id,i,p)
  const count=protectedCount(p,id)
  assignUnits(r,n)
  assign(r,count)
  news(m,id,label+' · '+n+' homes, '+count+' reserved. '+(n-r.leases.length)+' vacant.')
 }
 if(operation==='remove')d.sites.splice(i,1)
}
export function totals(s,id){
 const d=s.housing.areas[id]
 let homes=0,occupied=0,restricted=0,quota=0,strained=0,rent=0,petitions=0
 d.sites.forEach((r,i)=>{
  homes+=capacity(stock(s,id)[i],id);quota+=protectedCount(stock(s,id)[i],id)
  if(r.signers)petitions++
  for(const h of r.leases){
   occupied++;restricted+=Number(h.limited);rent+=h.rent
   if(h.rent>h.pay*.35)strained++
  }
 })
 return {homes,occupied,restricted,quota,strained,petitions,rent:round(rent/max(1,occupied)),vacant:homes-occupied}
}
export function serviceAt(s,id,x,z){
 if(id===0&&s.transit>0||id>0&&s.region.rail[id])return true
 return s.region.lines.some(l=>l.id===id&&stopsOf(l).some(v=>{
  const a=locate(l.path,v);return hypot(x-a.x,z-a.z)<=32
 }))
}
export function renew(s,coords,base,label,migration){
 const markets=[]
 const m=s.housing;m.cycle++
 for(const [id,d] of m.areas.entries()){
  const addresses=stock(s,id),vacancies=[]
  let pricedOut=0
  d.sites.forEach((r,i)=>{
   const p=addresses[i],n=capacity(p,id)
   if(!n)return
   const quota=protectedCount(p,id),open=n-r.leases.length
   const target=asking(s,coords,base,id,i,p)*(1.03-.21*open/n)
   r.ask=round(.7*r.ask+.3*target)
   assign(r,quota)
   r.leases=r.leases.filter(h=>{
    h.tenure++
    if(migration?.leaves(h,id))return false
    // Asking rents change daily. Pass on falling rents promptly, but raise a
    // signed rent only on its anniversary, using tenure already stored in saves.
    if(!h.limited){
     if(r.ask<h.rent)h.rent=max(h.rent-85,r.ask)
     else if(h.tenure%leaseDays===0)h.rent=min(r.ask,h.rent+Math.floor(h.rent*rentCapPercent/100))
    }
    // Private transport expenses reduce the income available to pay rent.
    // Protected rent caps still apply to gross household pay.
    h.stress=h.rent>(h.pay-transportCost(s,h))*.39?h.stress+1:0
    // Stagger voluntary moves across a roughly annual renewal window.
    // Only a fraction leave each time, so some families can span generations.
    if(h.stress<stressDays){
     if(h.limited||h.tenure<12||(m.cycle+h.id*73)%390!==0)return true
     const review=Math.floor(m.cycle/390)
     const draw=Math.imul(h.id^Math.imul(review,0x9e3779b1),0x85ebca6b)>>>0
     return draw/2**32>=(migration?.turnover(h,id)??.08)
    }
    displace(s,id,h);pricedOut++;return false
   })
   const {x,z}=point(p,id,i,coords)
   if(serviceAt(s,id,x,z)){
    if(r.signers){
     news(m,id,label(id,i)+' · '+r.signers+' signatures. Residents celebrated new service.')
     d.wins++
    }
    r.wait=r.signers=0
   }else if(reachable(id,x,z,s.region.grid)&&(r.signers||r.leases.length>=18&&d.sites.filter(v=>v.signers).length<2)){
    r.wait++
    if(r.wait>=2){
     if(!r.signers)news(m,id,label(id,i)+' · Tenants are collecting signatures for a transit stop.')
     r.signers=min(r.leases.length*2+8,r.signers+ceil(r.leases.length*.22))
    }
   }
   if(r.leases.length<n)vacancies.push({r,n,quota,limit:ceil(n*.21)})
  })
  vacancies.sort((a,b)=>a.r.ask-b.r.ask)
  function place(h){
   for(const protectedOnly of [true,false]){
    if(protectedOnly&&!qualifies(h))continue
    for(const site of vacancies){
     const {r,n,quota}=site
     if(!site.limit||r.leases.length>=n)continue
     const reserved=quota-r.leases.filter(o=>o.limited).length
     if(protectedOnly?reserved<=0:n-r.leases.length<=reserved||r.ask>rentBudget(h))continue
     h.limited=protectedOnly;h.rent=protectedOnly?limitedRent(h,r.ask):r.ask
     delete h.unit
     h.tenure=h.stress=0
     r.leases.push(h);site.changed=true;site.limit--;return true
    }
   }
   return false
  }
  const before=d.returned,departed=d.left
  m.queue=m.queue.filter(h=>{
   if(h.from!==id)return true
   if(place(h)){d.returned++;return false}
   if(m.cycle-h.since<8)return true
   d.left++;return false
  })
  markets.push({id,d,addresses,place,vacancies,before,departed,pricedOut})
 }
 // Let households try their own district first, then the rest of the Sound.
 // New applicants see only the homes left after both rounds.
 for(const move of migration?.relocate()||[]){
  if(move.displaced)m.areas[move.from].left++
 }
 for(const {id,d,addresses,place,vacancies,before,departed,pricedOut} of markets){
  let filled=0
  if(migration)for(const site of vacancies){
   site.limit=max(0,ceil(site.n*.21)-site.r.leases.filter(h=>!h.tenure).length)
  }
  if(vacancies.some(a=>a.limit&&a.r.leases.length<a.n)){
   const count=3+ceil(addresses.length*.44+s.region.demand*.017)
   const applicants=migration?migration.applicants(id,count):count
   for(let j=0;j<applicants;j++){
    const h=tenant(m,zoneFactor(id))
    migration?.apply(h,id,j)
    if(place(h)){filled++;migration?.signed(h,id)}
   }
  }
  for(const {r,n,changed} of vacancies)if(changed)assignUnits(r,n)
  d.arrivals+=filled
  if(d.left>departed)news(m,id,(d.left-departed)+' households moved out of the district.')
  if(pricedOut)news(m,id,pricedOut+' households priced out after '+stressDays+' days above 39% of income.')
  if(d.returned>before)news(m,id,(d.returned-before)+' displaced households found new homes locally.')
  if(filled)news(m,id,filled+' new households moved in.')
  const a=totals(s,id)
  d.trend.push([a.occupied,a.rent,d.displaced,d.left]);if(d.trend.length>12)d.trend.shift()
 }
}
