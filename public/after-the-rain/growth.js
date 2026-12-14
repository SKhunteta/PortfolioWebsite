import {retimeBus} from './bus.js'
import {advanceRail,railPhase,streetWorks} from './rail.js'
import {townStats} from './plots.js'
// Town state is indexed by the same stop numbers as the regional map.
export const milestones=[0,44,110,198]
export const events=['Station opens','Market stalls arrive','The cycle shelter opens','Homes above the shops open']
export const stageAt=age=>milestones.filter(m=>m<=age).length-1
export function settlement(r,i){
 const stats=townStats(r.plots?.[i])
 let s=stageAt(r.age[i]),n=r.estates[i],j=r.works[i]
 return {stage:s,people:Math.round(stats.homes*2.3)+105*n+(s>=3?34:0)+(j==3?14:0),units:s>=3?16:0,extra:stats.homes+(j==3?6:0),shift:stats.travel+(s>=2?4:0)+(j==2?3:0)}
}
// notify receives -1 for a construction phase change, then the event index from opening onward.
export function grow(r,dt,notify){
 for(let i=2;i<=5;i++){
 const wasActive=streetWorks(railPhase(r,i))
 const operating=advanceRail(r,i,dt,(id,event)=>{
  const active=streetWorks(railPhase(r,id))
  if(active!==wasActive)for(const line of r.lines)if(line.id===id)retimeBus(line,r.serviceTime,active)
  notify(id,event)
 })
 if(!operating)continue
 let prev=stageAt(r.age[i])
 r.age[i]=Math.min(1e8,r.age[i]+operating)
 for(let j=prev+1;j<=stageAt(r.age[i]);j++)notify(i,j)
 }
}
