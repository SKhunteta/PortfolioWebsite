import {streetWorks,railPhase} from './rail.js'
import {stopsOf,locate} from './bus.js'
import {valleyStop} from './valley.js'
// Frontage concessions stay with the premises. Editing the use ends the lease.
export const firms=[
 {name:'Spruce Coffee',shop:0,grant:42,jobs:6,radius:46},
 {name:'Tidepool Books',shop:1,grant:55,jobs:8,radius:72},
 {name:'Juniper Kitchen',shop:2,grant:86,jobs:16,radius:56},
 {name:'Northlight Arts',shop:3,grant:72,jobs:10,radius:84},
 {name:'Moss & Stem',shop:4,grant:34,jobs:4,radius:42},
 {name:'Foghorn Brewing',shop:6,grant:95,jobs:18,radius:65}
]
export const frontage=(p,id)=>!!p&&(p.style<4||id>0&&p.style===8)
export function tenantFirm(p,id){
 const f=Number.isInteger(p?.business)&&firms[p.business-1]
 return f&&frontage(p,id)&&f.shop===p.shop?f:null
}
export function eligible(s,id,i){
 const p=(id?s.region.plots[id]:s.lots)[i]
 return frontage(p,id)&&!tenantFirm(p,id)&&!p.protected&&(id||!s.jobs.some(j=>j.i===i))
}
// Allocate each household to the nearest branch of each business. A second
// cafe across the street splits local trade instead of duplicating it.
export function trade(stock,coords,id,points,region){
 const branches=[]
 stock.forEach((p,i)=>{
  const f=tenantFirm(p,id)
  if(f)branches.push({i,f,at:id?p:coords[i],customers:0})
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
  const near=restricted&&Math.hypot(b.at.x-valleyStop[0],b.at.z-valleyStop[1])<=45
  const served=near&&stops.some(p=>Math.hypot(p.x-b.at.x,p.z-b.at.z)<=32)
  b.loss=near?(served?15:40):0
  normal+=b.jobs*.42
  income+=b.jobs*.42*(1-b.loss/100)
 }
 return {jobs,income:Math.floor(income),lostTax:Math.floor(normal)-Math.floor(income),branches}
}
export function invite(s,id,i,k){
 const f=firms[k]
 if(!f||!eligible(s,id,i)||s.cash<f.grant)return false
 Object.assign((id?s.region.plots[id]:s.lots)[i],{business:k+1,shop:f.shop})
 s.cash-=f.grant
 return true
}
export function commercePanel(s,id,coords,points,choice,{row,btn,money,address}){
 const stock=id?s.region.plots[id]:s.lots
 const current=trade(stock,coords,id,points,s.region)
 let h='<small>Commercial leases &nbsp; / &nbsp; '+money(s.cash)+'</small><h2>Local businesses</h2>'+
 row('Local jobs',current.jobs)+row('Tax per budget',money(current.income))
 if(streetWorks(railPhase(s.region,id)))h+='<p>Rail works reduce receipts within 45 m of the station by 40%. A bus stop within 32 m of a shop limits its loss to 15%.</p>'+btn('buses','Plan bus access','action')
 const f=firms[choice]
 if(f){
  h+=btn('commerce','‹ All businesses','action')+'<h3>'+f.name+'</h3><p>Replace the shop at street level for a one-time grant of '+money(f.grant)+'. Homes above stay occupied. A change of storefront ends the lease.</p>'
  const offers=[]
  stock.forEach((p,i)=>{
   if(!eligible(s,id,i))return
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
 h+='<p>Invite a tenant to an existing storefront. Jobs and taxes depend on occupied homes nearby. Branches of the same firm share customers.</p>'
 for(const [k,f] of firms.entries())h+=btn('offer-'+k,f.name+' · '+money(f.grant)+' · up to '+f.jobs+' jobs','action')
 if(current.branches.length)h+='<hr><small>Open for business</small>'
 for(const {i,f,jobs,customers,loss} of current.branches)h+='<div class="report"><b>'+f.name+'</b><p>'+address(id,i)+' · '+jobs+' jobs · '+customers+' homes'+(loss?' · Receipts down '+loss+'%':'')+'</p>'+btn('shopVisit-'+i,'Visit storefront','action')+'</div>'
 return h
}
