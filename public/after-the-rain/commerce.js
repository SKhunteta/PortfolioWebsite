import {streetWorks,railPhase} from './rail.js'
import {stationLoss} from './growth.js'
import {stopsOf,locate} from './bus.js'
import {valleyStop} from './valley.js'
// Frontage concessions stay with the premises. Editing the use ends the lease.
import {firms,frontage,businessFor,tenantList,active,grantFits,validGrant,groundCount} from './premises.js'
export {firms,frontage}
export function tenantFirm(p,id){
 const b=p?.tenants?.slice(0,groundCount(p)).find(Boolean)
 if(b&&frontage(p,id))return {...businessFor(b),name:b.name}
 return p&&validGrant(p,id)?firms[p.business-1]:null
}
export function eligible(s,id,i,k){
 const p=(id?s.region.plots[id]:s.lots)[i]
 return frontage(p,id)&&!p.layout&&!tenantFirm(p,id)&&!p.protected&&(id||!s.jobs.some(j=>j.i===i))&&(k===undefined||grantFits(p,k))
}
// Allocate each household to the nearest branch of each business. A second
// cafe across the street splits local trade instead of duplicating it.
export function trade(stock,coords,id,points,region){
 const branches=[]
 stock.forEach((p,i)=>{
  if(p?.tenants?.[0]||!p?.business||!validGrant(p,id))return
  branches.push({i,f:firms[p.business-1],at:id?p:coords[i],customers:0})
 })
 for(const p of points){
  const nearest=new Map()
  for(const b of branches){
   const d=Math.hypot(p.x-b.at.x,p.z-b.at.z)
   if(d<=b.f.radius&&d<(nearest.get(b.f)?.d??Infinity))nearest.set(b.f,{b,d})
  }
  for(const {b} of nearest.values())b.customers+=p.count
 }
 const restricted=region&&streetWorks(railPhase(region,id))
 const stops=restricted?region.lines.filter(l=>l.id===id).flatMap(l=>stopsOf(l).map(s=>locate(l.path,s))):[]
 let jobs=0,income=0,normal=0
 for(const b of branches){
  b.jobs=Math.min(b.f.jobs,Math.ceil(b.customers/3))
  jobs+=b.jobs
  // Reduced footfall affects receipts, never lease eligibility or staffing.
  const near=region&&id>=2&&Math.hypot(b.at.x-valleyStop[0],b.at.z-valleyStop[1])<=45
  const served=near&&restricted&&stops.some(p=>Math.hypot(p.x-b.at.x,p.z-b.at.z)<=32)
  b.loss=near?stationLoss(region,id,served):0
  normal+=b.jobs*.42
  income+=b.jobs*.42*(1-b.loss/100)
 }
 stock.forEach((p,i)=>{
  for(const b of tenantList(p).filter(active)){
   const f={...businessFor(b),name:b.name}
   branches.push({i,f,at:id?p:coords[i],customers:b.customers,jobs:b.jobs,loss:b.loss})
   jobs+=b.jobs
   income+=b.tax
   normal+=b.tax+b.lost
  }
 })
 return {jobs,income:Math.floor(income),lostTax:Math.max(0,Math.floor(normal)-Math.floor(income)),branches}
}
export function invite(s,id,i,k){
 const f=firms[k]
 if(!f||!eligible(s,id,i,k)||s.cash<f.grant)return false
 Object.assign((id?s.region.plots[id]:s.lots)[i],{business:k+1,shop:f.shop})
 delete (id?s.region.plots[id]:s.lots)[i].vacancy
 s.cash-=f.grant
 return true
}
export function commercePanel(s,id,coords,points,choice,{row,btn,money,address}){
 const stock=id?s.region.plots[id]:s.lots
 const current=trade(stock,coords,id,points,s.region)
 let h='<small>Commercial leases &nbsp; / &nbsp; '+money(s.cash)+'</small><h2>Local businesses</h2>'+
 row('Local jobs',current.jobs)+row('Tax per budget',money(current.income))
 if(streetWorks(railPhase(s.region,id)))h+=(s.region.railMode?.[id]?'<p>Main Street stays open during rail works. Receipts within 45 m of the station fall by 15%, or 5% with a bus stop within 32 m.</p>':'<p>Rail works reduce receipts within 45 m of the station by 40%. A bus stop within 32 m of a shop limits its loss to 15%.</p>')+btn('buses','Plan bus access','action')
 const f=firms[choice]
 if(f){
  h+=btn('commerce','‹ All businesses','action')+'<h3>'+f.name+'</h3><p>Sign a flexible storefront for a one-time grant of '+money(f.grant)+'. Homes above stay occupied. The opening forecast uses nearby homes. Operating results begin next budget.</p>'
  const offers=[]
  stock.forEach((p,i)=>{
   if(!eligible(s,id,i,choice))return
   const list=stock.slice()
   list[i]={...p,shop:f.shop,business:choice+1}
   const next=trade(list,coords,id,points,s.region)
   offers.push({i,jobs:next.jobs-current.jobs,income:next.income-current.income,count:next.branches.find(b=>b.i===i).customers})
  })
  offers.sort((a,b)=>b.jobs-a.jobs||b.count-a.count)
  if(!offers.length)h+='<p>Build a street shop or apartments to make room for a tenant.</p>'
  h+=btn('shopSite',id?'Plan a street shop':'Plan a mixed-use building','action')
  for(const {i,jobs,income,count} of offers){
   h+='<div class="report"><b>'+address(id,i)+'</b><p>'+count+' nearby homes · '+(jobs>=0?'+':'')+jobs+' net jobs · '+money(income)+' net tax</p>'+
    btn('invite-'+i,'Invite here · '+money(f.grant),'action',s.cash<f.grant?'disabled':'')+'</div>'
  }
  return h
 }
 h+='<p>These grants open a flexible storefront immediately. The business joins the full economy at the next budget.</p>'
 for(const [k,f] of firms.entries())h+=btn('offer-'+k,f.name+' · '+money(f.grant)+' · up to '+f.jobs+' jobs','action')
 if(current.branches.length)h+='<hr><small>Open for business</small>'
 for(const {i,f,jobs,customers,loss} of current.branches)h+='<div class="report"><b>'+f.name+'</b><p>'+address(id,i)+' · '+jobs+' jobs · '+customers+' homes'+(loss>0?' · Receipts down '+loss+'%':loss<0?' · Station footfall +'+(-loss)+'%':'')+'</p>'+btn('shopVisit-'+i,'Visit storefront','action')+'</div>'
 return h
}
