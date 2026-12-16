// The index is the permanent save ID. Values are in $1,000 and civic days.
// Each pair shares one right of way in both directions. North Basin uses 0.
export const roads=[
 [0,5,1,640,24],[0,2,2,520,18],[2,3,2,440,16],[0,4,3,960,36],
 [3,4,9,760,30],[4,5,9,820,32],[0,3,6,1250,48,true],[2,4,8,1120,42,true]
].map(([a,b,number,cost,days,bypass=false])=>({a,b,number,cost,days,bypass,upkeep:bypass?12:8}))
export function routeIndex(from,to){
 const x=from===1?0:from,y=to===1?0:to
 return roads.findIndex(({a,b})=>a===Math.min(x,y)&&b===Math.max(x,y))
}
export const defaultRoute=id=>id===2?1:id===3?2:id===5?0:3
export const millRoute=routeIndex(0,4)
const mature=90
export const carDemand=age=>2+Math.round(6*age/mature)
export const timeSaving=(road,age)=>age<0?(road.bypass?0:-15):(road.bypass?40:30)-Math.round(20*age/mature)
// Null = ordinary road or unbuilt bypass, negative = days left, 0+ = open.
export function restoreHighways(saved){
 return roads.map(({days},i)=>{
  const age=Array.isArray(saved)?saved[i]:null
  return Number.isInteger(age)&&age>=-days&&age<=mature?age:null
 })
}
// The original junction uses the existing right of way. An outer exit
// connects East Road, while a compact town exit takes a residential parcel.
export const exitTypes=[
 {name:'Existing junction',cost:0,upkeep:0,saving:0,demand:0},
 {name:'East Road',cost:110,upkeep:1,saving:2,demand:2},
 {name:'Town center',cost:160,upkeep:2,saving:5,demand:3}
]
export function junction(index,d,kind=0){
 const north=roads[index].b<=3
 if(kind===1)return {kind,x:d?156:103,z:d?57:north?-50:50}
 return {kind:0,x:0,z:d?-21:north?-100:50}
}
export function junctions(r,index){
 return [roads[index].a,roads[index].b].map((d,k)=>r.interchanges?.[index]?.[k]??junction(index,d))
}
export function exitsFor(r,d){
 if(d===1)d=0
 const out=[]
 for(const [index,road] of roads.entries()){
  const age=r.highways?.[index]
  if(age==null||road.a!==d&&road.b!==d)continue
  const end=road.a===d?0:1
  out.push({...r.interchanges?.[index]?.[end]??junction(index,d),index,age})
 }
 return out
}
export const rampEffect=(pair,key)=>pair.reduce((n,e)=>n+exitTypes[e.kind][key],0)
export const savings=(index,age,pair)=>timeSaving(roads[index],age)+(age<0?0:rampEffect(pair,'saving'))
export const upkeepFor=(index,pair)=>roads[index].upkeep+rampEffect(pair,'upkeep')
export function orderHighway(state,i,remove=false,price=remove?0:roads[i]?.cost){
 const h=state.region.highways,road=roads[i]
 if(!Number.isInteger(i)||!road)return 'Choose a mainland route.'
 if(!Number.isFinite(price)||price<0)return 'Invalid construction price.'
 if(remove){
  if(h[i]==null)return 'No highway project here.'
  if(state.cash<price)return 'Insufficient municipal funds.'
  state.cash-=price
  h[i]=null
  if(state.region.interchanges)state.region.interchanges[i]=null
 }else{
  if(h[i]!=null)return 'Already funded.'
  if(state.cash<price)return 'Insufficient municipal funds.'
  state.cash-=price
  h[i]=-road.days
 }
 return ''
}
export function roadDay(r,opened){
 r.highways.forEach((age,i)=>{
  if(age==null||age>=mature)return
  r.highways[i]=age+1
  if(age===-1)opened(i)
 })
}
export function tripRoad(r,from,to){
 const i=routeIndex(from,to),age=r.highways?.[i]
 if(age==null)return null
 const {number}=roads[i]
 // Bypasses are built offline. Existing roads narrow during widening.
 const saving=savings(i,age,junctions(r,i))
 return {number,open:age>=0,saving,factor:1-saving/100}
}
export const stacked=p=>p.style===6&&p.stack===true
export const liftPrice=120
export function roadImpact(r,id,lots=[]){
 let open=0,works=0,demand=0,lifts=0
 if(id>=6)return {open,works,demand,lifts}
 if(id===1)id=0
 for(const [i,age] of (r.highways||[]).entries()){
  if(age==null||roads[i].a!==id&&roads[i].b!==id)continue
  if(age<0)works++
  else{
   const kind=r.interchanges?.[i]?.[roads[i].a===id?0:1]?.kind??0
   open++;demand+=carDemand(age)+exitTypes[kind].demand
  }
 }
 for(const p of id?r.plots?.[id]||[]:lots)if(stacked(p))lifts++
 return {open,works,demand:demand+Math.min(8,lifts*2),lifts}
}
export function roadBudget(r,lots){
 let upkeep=0,fees=0,parking=0
 r.highways?.forEach((age,i)=>{
  if(age!=null&&age>=0)upkeep+=upkeepFor(i,junctions(r,i))
 })
 for(const sites of [lots,...r.plots.slice(2,6)]){
  const count=sites.filter(stacked).length
  parking+=count*2
  fees+=Math.min(2,count)*3
 }
 return {upkeep,fees,parking}
}
