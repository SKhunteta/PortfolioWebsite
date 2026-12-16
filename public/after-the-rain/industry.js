import {fuelReport} from './fuel.js'
import {shoreLoad} from './seasons.js'
import {powerFor} from './premises.js'
// Municipal accounts use thousands of game dollars. Each settlement samples
// one representative hour for load, inflow and stored energy.
export const contracts=[
 {name:'Trawler overhaul',seconds:36,fee:18,pay:59,load:3},
 {name:'Harbor tug rebuild',seconds:64,fee:38,pay:122,load:6}
]
export const projects={
 yard:['Open the shipyard',210],shop:['Add a machine shop',125],
 plant:['Commission unit 1',295],second:['Install unit 2',175],
 storage:['Build a battery bank',95],cable:['Lay the island cable',125]
}
export function restoreIndustry(old={},day=0){
 const s={charge:0,done:0,job:null,automatic:old?.automatic!==false}
 for(const k of Object.keys(projects))s[k]=old?.[k]===true
 if(!s.yard)s.shop=false
 if(!s.plant)s.storage=s.second=false
 if(!s.yard||!s.plant)s.cable=false
 if(s.storage&&Number.isFinite(old.charge))s.charge=Math.max(0,Math.min(18,Math.floor(old.charge)))
 if(s.yard&&Number.isSafeInteger(old.done)&&old.done>0)s.done=old.done
 const j=old?.job
 if(s.yard&&(j?.type===0||j?.type===1&&s.shop)&&Number.isFinite(j.left)&&j.left>0&&j.left<=contracts[j.type].seconds)
  s.job={type:j.type,left:j.left,...(j.automatic?{automatic:true}:{})}
 // The booking belongs to the day it was taken, even if the lift runs
 // past midnight. Legacy saves only have the vessel currently on the lift.
 s.bookedOn=contracts.map((_,i)=>{
  const date=old?.bookedOn?.[i]
  if(Number.isSafeInteger(date)&&date>=0&&date<=day)return date
  return s.job?.type===i?day:null
 })
 return s
}
export function bookedToday(state,type){
 return state.region.industry.bookedOn[type]===(state.day??0)
}
export function order(state,key){
 const s=state.region.industry
 const type=key==='trawler'?0:key==='tug'?1:-1
 if(type>=0){
  if(s.job||!s.yard||type===1&&!s.shop||bookedToday(state,type))return
 }else if(!Object.hasOwn(projects,key)||s[key]||
   key==='shop'&&!s.yard||['second','storage'].includes(key)&&!s.plant||
   key==='cable'&&!(s.yard&&s.plant))return
 const c=contracts[type],cost=c?c.fee:projects[key][1]
 if(state.cash<cost)return
 state.cash-=cost
 if(c){
  s.bookedOn[type]=state.day??0
  s.job={type,left:c.seconds}
 }else s[key]=true
 return c?'Bellhaven · '+c.name+' started':{
  yard:'Bellhaven Shipyard opened',shop:'Bellhaven · Machine shop opened',
  plant:'Stillwater Hydro is online',second:'Stillwater · Second turbine online',
  storage:'Stillwater · Battery bank online',cable:'Bellhaven connected to the grid'
 }[key]
}
// The yard covers its own booking costs on automatic orders. Pay the
// net proceeds on launch, including after a save or a change of mode.
export function scheduleYard(state){
 const s=state.region.industry
 if(!s.automatic||!s.yard||s.job)return false
 const type=s.shop&&!bookedToday(state,1)?1:0
 if(bookedToday(state,type))return false
 s.bookedOn[type]=state.day
 s.job={type,left:contracts[type].seconds,automatic:true}
 return true
}
export function advanceYard(state,seconds){
 const s=state.region.industry
 if(!s.job||seconds<=0)return
 s.job.left-=seconds
 if(s.job.left>0)return
 const c=contracts[s.job.type]
 const pay=c.pay-(s.job.automatic?c.fee:0)
 state.cash+=pay
 s.done++
 s.job=null
 return {...c,pay}
}
export function powerReport(state,daily=false,lots=state.lots){
 const r=state.region,s=r.industry
 const routes=r.sea.levels.filter(Boolean).length
 const homes=state.housing.areas.reduce((n,d)=>n+d.sites.reduce((a,b)=>a+b.leases.length,0),0)
 const grid=6+Math.ceil(homes/240)+r.rail.filter(Boolean).length-2+r.estates.reduce((a,b)=>a+b,0)
 const yard=s.yard?2+(s.job?contracts[s.job.type].load:0):0
 const commercial=(list=[])=>list.reduce((n,p)=>n+(p.tenants||[]).reduce((v,b)=>v+powerFor(b),0),0)
 const charging=fuelReport(r,lots).load
 const mainland=charging+commercial(state.lots)+r.plots.slice(2,6).reduce((n,a)=>n+commercial(a),0)
 const island=commercial(r.plots[6]),remote=commercial(r.plots[7])
 const shore=shoreLoad(state,daily)
 const forestLoad=state.longwater?.projects?.filter(p=>p.use===5).length||0
 const connected=Math.min(forestLoad,2*(state.longwater?.works?.filter(w=>w.type==='power'&&w.open&&w.retired==null).length||0))
 const load=grid+shore+mainland+(s.cable?yard+island:0)+connected
 const flow=[13,7,4,21,5][state.weather]
 const capacity=s.plant?(s.second?20:11):0
 const generated=Math.min(capacity,flow)
 const direct=Math.min(generated,load)
 const discharge=Math.min(load-direct,s.charge)
 const charge=s.storage?Math.min(18-s.charge,generated-direct):0
 const supplied=direct+discharge
 const imports=grid+shore+mainland+yard+island+remote+forestLoad-supplied
 // The existing budget includes mainland power purchases. Local generation
 // offsets these purchases. Unconnected island loads run on local diesel.
 const savings=2*(grid-imports)
 const upkeep=(s.plant?4:0)+(s.second?2:0)+(s.storage?1:0)+(s.cable?1:0)
 const maintenance=s.yard?routes*2+5:0
 return {flow,capacity,generated,shore,charging,forestLoad,connected,grid:grid+shore+mainland+remote+forestLoad,yard:yard+island,imports,supplied,charge,discharge,
  next:s.charge+charge-discharge,maintenance,upkeep,savings,net:maintenance+savings-upkeep}
}
export function yardPhase(j){
 const progress=1-j.left/contracts[j.type].seconds
 const u=Math.min(1,progress*6,(1-progress)*6)
 return {progress,lift:u*u*(3-2*u),label:progress<1/6?'Hauling out':progress>5/6?'Launching':'Refitting'}
}
