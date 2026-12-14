import {retimeBus} from './bus.js'
import {advanceRail,trafficRestricted,worksLoss,dayFraction,payRailWorks} from './rail.js'
import {townStats} from './plots.js'
// Town state is indexed by the same stop numbers as the regional map.
// r.age counts civic days since the station opened.
export const milestones=[0,45,150,365]
export const events=['Station opens','Market stalls arrive','The cycle shelter opens','Homes above the shops open']
export const stageAt=age=>milestones.filter(m=>m<=age).length-1
// The station quarter keeps filling in after the first homes above the shops:
// eight more homes every half year, up to 64.
export const stationHomes=age=>age<milestones[3]?0:Math.min(64,16+8*Math.floor((age-milestones[3])/180))
// Saves made before civic-day stations counted simulation seconds of service.
const legacy=[0,44,110,198]
export function stationAgeFromSeconds(old){
 if(!(old>0))return 0
 if(old>=legacy[3])return milestones[3]+dayFraction(old-legacy[3])
 const k=legacy.findIndex(m=>m>old)-1
 return milestones[k]+(old-legacy[k])/(legacy[k+1]-legacy[k])*(milestones[k+1]-milestones[k])
}
export function settlement(r,i){
 const stats=townStats(r.plots?.[i])
 const age=r.rail?.[i]?r.age[i]:0,homes=stationHomes(age)
 let s=r.rail?.[i]?stageAt(age):0,n=r.estates[i],j=r.works[i]
 return {stage:s,people:Math.round(stats.homes*2.3)+105*n+Math.round(homes*2.1)+(j==3?14:0),units:homes,extra:stats.homes+(j==3?6:0),shift:stats.travel+(s>=2?4:0)+(j==2?3:0)}
}
// Extra receipts near an open station, as a share of normal trade.
export const stationBoost=(r,i)=>r.rail?.[i]&&i>=2&&i<=5?[4,6,9,12][stageAt(r.age[i])]:0
// Signed change in receipts within 45 m of a valley station: positive while
// works close the street, negative once trains bring passengers.
export function stationLoss(r,i,served){
 const loss=worksLoss(r,i,served),boost=stationBoost(r,i)
 return loss||(boost?-boost:0)
}
// Daily passengers at a valley station. Feeder buses and extra Sound Line
// trains raise the share of residents who ride.
export const riderMilestones=[250,500,1000]
export function riders(r,i,population,trains=0){
 if(!r.rail?.[i]||i<2||i>5)return 0
 const feeders=r.lines.filter(l=>l.id===i).length
 const share=[.05,.07,.09,.11][stageAt(r.age[i])]+Math.min(.06,.02*feeders)+.015*trains
 return Math.round(population*share)
}
// Settle work and billing on the same civic tick. Adjusting the hour of
// day cannot add unpaid construction time or generate extra installments.
export function settleRailDay(state,notify){
 const changes=payRailWorks(state)
 grow(state.region,1,notify)
 return changes
}
// notify receives -1 for a construction phase change, then the event index from opening onward.
export function grow(r,days,notify){
 for(let i=2;i<=5;i++){
 const wasActive=trafficRestricted(r,i)
 const operating=advanceRail(r,i,days,(id,event)=>{
  const active=trafficRestricted(r,id)
  if(active!==wasActive)for(const line of r.lines)if(line.id===id)retimeBus(line,r.serviceTime,active)
  notify(id,event)
 })
 if(!operating)continue
 let prev=stageAt(r.age[i]),homes=stationHomes(r.age[i])
 r.age[i]=Math.min(1e6,r.age[i]+operating)
 for(let j=prev+1;j<=stageAt(r.age[i]);j++)notify(i,j)
 if(prev>=3&&stationHomes(r.age[i])>homes)notify(i,4)
 }
}
