import {railPhase,streetWorks} from './rail.js'
// Distances match the tenants' petition radius. Counts are occupied homes,
// never passenger forecasts. Each address contributes once per network.
import {locate,stopsOf,roadsFor,closest,valid,lengthOf,looped,busAt,cost} from './bus.js'
import {tenantFirm} from './commerce.js'
import {foodReport} from './groceries.js'

export function demand(state,coords,id,petition){
 const {points,stores}=foodReport(state,coords,id)
 const stock=id?state.region.plots[id]:coords
 const campaigns=state.housing.areas[id].sites.flatMap((s,i)=>s.signers?[stock[i]]:[])
 const homes=points.map(p=>({...p,focus:petition?.x===p.x&&petition?.z===p.z,petition:campaigns.some(q=>q.x===p.x&&q.z===p.z)}))
 const hubs=stores.map(s=>({...s.at,label:'Shop'}))
 if(state.region.rail[id])for(const z of id?[12]:[12,-65])hubs.push({x:-11,z,label:'Rail'})
 if(id)hubs.push({x:-26,z:11,label:'Market'})
 else hubs.push({x:-55,z:-41,label:'Quay'})
 ;(id?stock:state.lots).forEach((p,i)=>{
  if(tenantFirm(p,id))hubs.push({...stock[i],label:'Work'})
 })
 return {homes,hubs,works:streetWorks(railPhase(state.region,id))}
}
const positions=l=>stopsOf(l).map(s=>locate(l.path,s))
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<=32
const served=(p,stops)=>stops.some(q=>near(p,q))
export function evaluate({homes,hubs},existing,line,editing){
 const other=existing.filter(l=>l!==editing).flatMap(positions)
 const before=editing?[...other,...positions(editing)]:other
 const now=line?positions(line):[]
 let total=0,gain=0,lost=0,repeat=0,covered=0,petitions=0
 const points=homes.map(p=>{
  const was=served(p,before),also=served(p,other),hit=served(p,now)
  total+=p.count
  if(hit&&also)repeat+=p.count
  if(hit&&!was)gain+=p.count
  if(was&&!also&&!hit)lost+=p.count
  if(hit||also)covered+=p.count
  if(hit&&p.petition)petitions++
  return {...p,also,hit,was}
 })
 return {total,gain,lost,repeat,covered,points,petitions,hubs:hubs.filter(p=>served(p,now))}
}
// Greedy set cover on a 5 m sampling of the actual sketch plus exact
// projections. Prefer petitioners, then unserved households and connections.
export function placeStops(path,data,others){
 const n=lengthOf(path),stops=[0,n],old=others.flatMap(positions)
 const weights=[...data.homes.map(p=>({...p,score:(p.petition||p.focus?120:0)+p.count*(served(p,old)?.08:1)})),
 ...data.hubs.map(p=>({...p,score:p.label==='Rail'?6:3}))]
 const candidates=new Set(weights.map(p=>closest(path,[p.x,p.z]).s))
 for(let s=10;s<n;s+=5)candidates.add(s)
 let unseen=weights.filter(p=>!served(p,positions({path,stops})))
 while(stops.length<24){
  let best=0,pick
  for(const s of candidates){
   if(stops.some(v=>Math.abs(v-s)<10))continue
   const q=locate(path,s)
   let score=0
   for(const p of unseen)if(near(p,q))score+=p.score*(1-Math.hypot(p.x-q.x,p.z-q.z)/160)
   if(score>best){best=score;pick=s}
  }
  if(!best)break
  stops.push(pick)
  unseen=unseen.filter(p=>!near(p,locate(path,pick)))
 }
 if(looped({path})&&stops.length===2)stops.push(Math.round(n/2))
 return stops.sort((a,b)=>a-b)
}
export function suggestions(id,slot,data,existing,editing,grid){
 const roads=roadsFor(id,grid),options=[],others=existing.filter(l=>l!==editing)
 function add(path){
  const line={id,slot,path,stops:placeStops(path,data,others),start:0}
  if(!valid(line,grid))return
  const report=evaluate(data,existing,line,editing)
  const period=busAt(line,0,5,data.works).period
  const value=report.gain-report.lost+report.petitions*120+report.hubs.length*2
  const score=(report.points.some(p=>p.focus&&p.hit)?10000:0)+value/(1+period/75+cost(line)/140)
  options.push({line,report,period,score})
 }
 for(const [a,b,c,d] of roads){
  add([[a,b],[c,d]])
  if(a!==c)continue
  const cross=roads.filter(([x,z,u])=>x<=a&&a<=u&&x!==u&&b<=z&&z<=d)
  for(let i=0;i<cross.length;i++)for(let j=i+1;j<cross.length;j++){
   const [left,z,right]=cross[i],[west,v,east]=cross[j]
   if(z===v)continue
   for(const x of [left,a,right])for(const u of [west,a,east]){
    if(x===a&&u===a)continue
    add([...(x!==a?[[x,z]]:[]),[a,z],[a,v],...(u!==a?[[u,v]]:[])])
   }
  }
 }
 return options.sort((a,b)=>b.score-a.score||a.period-b.period)
}
