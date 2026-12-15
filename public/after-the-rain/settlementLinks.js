// Connections are keyed by surveyed coordinates, so renaming a town or
// removing an unrelated project never changes the origin of a service.
import {surveyForest,checkSite,inside,width,centre,key} from './longwater.js'
import {portsNorth} from './northernRoutes.js'
import {corridorQuote,capacityError,startWork} from './forestIndustry.js'
import {dist,point,lerp,lineLength,workPath} from './forestFootprint.js'

export const modes={
 road:{name:'Road',type:'road',limit:800},
 rail:{name:'Commuter rail',type:'single',limit:4000,run:3},
 ferry:{name:'Ferry',limit:500,run:2,fee:95},
 floatplane:{name:'Floatplane',limit:150,run:3,fee:60},
 airstrip:{name:'Regional airstrip',type:'airstrip',limit:350,run:4},
 river:{name:'Mill River boat',limit:220,run:1,fee:48},
 trail:{name:'Hiking trail',type:'trail',limit:18}
}
const roots=()=>[...surveyForest().gates.filter(Boolean),...portsNorth]
export const address=p=>p.x+','+p.z
export const at=(a,b)=>a.x===b.x&&a.z===b.z
const villages=f=>f.projects.filter(p=>p.village)
export const community=(f,p)=>roots().find(q=>at(p,q))||f.projects.find(q=>q.village&&at(p,q))
export const capacity=l=>l.frequent?1600:modes[l.mode].limit
export const runningCost=l=>l.frequent?5:modes[l.mode].run||0
export const retired=(f,l)=>l.work!=null&&(!f.works[l.work]||f.works[l.work].retired!=null)
export const opened=(f,l)=>!retired(f,l)&&l.due<=f.day&&(l.work==null||f.works[l.work].open)
export const linksAt=(f,p)=>(f.links||[]).filter(l=>at(l,p)&&!retired(f,l))

// Widest path from an inhabited regional hub. A site may receive supplies
// before it has residents, but only populated villages can relay them.
export function network(f,skip){
 const limits=new Map(),out=new Map()
 if(!f?.links?.length)return limits
 const inhabited=new Set(villages(f).filter(q=>q.village.population).map(address))
 for(const l of f.links){
  if(l===skip||l.paused||!opened(f,l))continue
  const a=address(l.from)
  if(!out.has(a))out.set(a,[])
  out.get(a).push(l)
 }
 const queue=roots().map(address)
 for(const id of queue)limits.set(id,4000)
 for(let i=0;i<queue.length;i++){
  const a=queue[i]
  for(const l of out.get(a)||[]){
   const b=address(l),n=Math.min(limits.get(a),capacity(l))
   if(n<=(limits.get(b)||0))continue
   limits.set(b,n)
   if(inhabited.has(b))queue.push(b)
  }
 }
 return limits
}
export const accessLimit=(f,p,net=network(f))=>net.get(address(p))||0
export function origins(f,p,net=network(f)){
 return roots().concat(villages(f).filter(q=>q.village.population&&accessLimit(f,q,net)))
  .filter(q=>dist(q,p)>=110).sort((a,b)=>dist(a,p)-dist(b,p))
}
export function serviceCost(f){
 return (f?.links||[]).reduce((n,l)=>n+(!l.paused&&opened(f,l)?runningCost(l):0),0)
}

// Search water cells only. The short approach between a berth and its
// town is included in the distance, but never used to cross a land barrier.
function berth(p){
 const {zone}=surveyForest()
 let best,d=2001
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
  const u=p.x+x*1000,v=p.z+z*1000
  if(!inside(u,v))continue
  const k=key(u,v),r=dist(p,centre(k))
  if(zone[k]<0&&r<d){best=k;d=r}
 }
 return best
}
function channel(a,b){
 const {zone}=surveyForest(),prev=new Int32Array(zone.length).fill(-1),queue=[a]
 prev[a]=a
 for(let i=0;i<queue.length&&prev[b]<0;i++){
  const k=queue[i]
  for(const j of [k-width,k+width,k-1,k+1]){
   if(zone[j]!==-1||prev[j]!==-1||Math.abs(k%width-j%width)>1)continue
   queue.push(j);prev[j]=k
  }
 }
 if(prev[b]<0)return null
 const path=[centre(b)]
 for(let k=b;k!==a;k=prev[k])if(prev[k]===a||prev[k]-k!==prev[prev[k]]-prev[k])path.push(centre(prev[k]))
 return path.reverse()
}
// Navigable reach between the Alderton landing and Stillwater, via the
// Mill River trailhead. Project each landing onto its nearest reach.
export function millRiver(){
 const {gates,sites}=surveyForest()
 return [gates[0],sites[0],gates[4]]
}
function landing(p){
 const r=millRiver()
 let best,d=2001
 for(let i=0;i<2;i++){
  const a=r[i],b=r[i+1]
  const t=Math.min(1,Math.max(0,((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/dist(a,b)**2))
  const q=lerp(a,b,t)
  if(dist(p,q)<d){best={i,q};d=dist(p,q)}
 }
 return best
}
function servicePath(a,b,mode){
 if(mode==='river'){
  const x=landing(a),y=landing(b)
  if(!x||!y)return {error:'Choose two landings within 2 km of the Mill River between Alderton and Stillwater.'}
  return {path:[a,x.q,...(x.i===y.i?[]:[millRiver()[1]]),y.q,b]}
 }
 if(mode==='ferry'||mode==='floatplane'){
  const y=berth(b)
  if(y==null)return {error:'Choose a site within 2 km of a shore.'}
  if(mode==='floatplane')return {path:[a,centre(y),b]}
  const x=berth(a)
  if(x==null)return {error:'Choose a coastal origin such as Port Ellis.'}
  const water=channel(x,y)
  if(!water)return {error:'No continuous water passage. Try a different port or a floatplane.'}
  return {path:[a,...water,b]}
 }
 return {path:[a,b]}
}
const roadAccess=(a,b)=>({from:point(a),to:point(b),gate:roots().some(q=>at(q,a))})
function matchesRoad(w,a,b){
 const t=90/dist(a,b)
 return w.type==='road'&&!w.link&&!w.style&&w.points.length===2&&t<=.425&&
  dist(w.points[0],lerp(a,b,t))<.01&&dist(w.points[1],lerp(b,a,t))<.01
}
function alignment(f,a,b,type){
 if(type==='airstrip'){
  for(let i=0;i<16;i++){
   const x=Math.cos(i*Math.PI/8),z=Math.sin(i*Math.PI/8)
   const w=corridorQuote(f,type,[-310,310].map(d=>({x:b.x+230*x+d*z,z:b.z+230*z-d*x})))
   if(!w.error)return w
  }
  return {error:'No clear 620 m runway. Try flatter, unprotected land.'}
 }
 const t=90/dist(a,b)
 if(t>.425)return {error:'Leave at least 215 m for the two approaches.'}
 return corridorQuote(f,type,[lerp(a,b,t),lerp(b,a,t)],0,'',type==='road'?roadAccess(a,b):null)
}
export function quoteLink(f,p,from,mode){
 if(!Object.hasOwn(modes,mode)||!from||!origins(f,p).some(a=>at(a,from)))return {error:'Choose a connected, inhabited origin.'}
 if(!f.projects.some(q=>(q.use===3||q.village)&&at(q,p))){
  const error=checkSite(f,p,4)
  if(error)return {error}
 }
 if(f.links.length>=320)return {error:'Route register full.'}
 if(linksAt(f,p).some(l=>l.mode===mode&&at(l.from,from)))return {error:'Already scheduled. Manage this route above.'}
 const a=point(from),b=point(p),m=modes[mode]
 const {path:route,error}=servicePath(a,b,mode)
 if(error)return {error}
 if(mode==='trail'&&lineLength(route)>12000)return {error:'Trail supplies are limited to 12 km. Choose a nearer town.'}
 const work=m.type?alignment(f,a,b,m.type):null
 if(work&&capacityError(f,work))return {error:capacityError(f,work)}
 const path=work?.access?workPath(work):route,km=lineLength(path)/1000
 const cost=work?.cost??Math.ceil(m.fee+km*(mode==='ferry'?1.5:.7))
 const due=work?.due??f.day+Math.ceil(2+km/35)
 const upkeep=(m.run||0)+(work?Math.ceil(cost*.003):0)
 return {link:{...b,from:a,mode,due,cost,paused:false,frequent:false},work,path,upkeep,km}
}
export function fundLink(s,p,from,mode){
 const f=s.longwater,{link,work,error}=quoteLink(f,p,from,mode)
 if(error)return error
 if(s.cash<link.cost)return 'Insufficient funds.'
 if(work){
  const reason=startWork(s,work)
  if(reason)return reason
  link.work=f.works.length-1
 }else s.cash-=link.cost
 f.links.push(link)
 return ''
}

export function restoreLinks(f,old){
 f.links=[]
 const valid=p=>p&&inside(p.x,p.z)
 for(const l of Array.isArray(old.links)?old.links.slice(0,320):[]){
  if(!valid(l)||!valid(l.from)||typeof l.mode!=='string'||!Object.hasOwn(modes,l.mode)||!community(f,l.from)||dist(l.from,l)<110)continue
  if(!Number.isSafeInteger(l.due)||l.due<0||l.due>f.day+5000||!Number.isSafeInteger(l.cost)||l.cost<1||l.cost>1e8)continue
  if(f.links.some(q=>at(q,l)&&at(q.from,l.from)&&q.mode===l.mode&&!retired(f,q)))continue
  if(l.mode==='trail'&&dist(l.from,l)>12000)continue
  const link={...point(l),from:point(l.from),mode:l.mode,due:l.due,cost:l.cost,paused:l.paused===true,frequent:l.mode==='ferry'&&l.frequent===true}
  const type=modes[l.mode].type
  if(type){
   const w=f.works[l.work]
   if(!Number.isInteger(l.work)||w?.type!==type||w.due!==l.due||w.cost!==l.cost||w.points.length!==2)continue
   if(type==='airstrip'?w.points.some(q=>dist(q,l)>400):dist(w.points[0],l.from)>91||dist(w.points[1],l)>91)continue
   if(type==='road'){
    if(w.access||!matchesRoad(w,l.from,l))continue
    w.access=roadAccess(l.from,l)
   }
   link.work=l.work
  }else if(servicePath(l.from,l,l.mode).error)continue
  f.links.push(link)
 }
 // Removing an origin cancels the supply service, but leaves the paid
 // road in place. Restore its ends only if they match the surveyed trunk.
 f.works.forEach((w,i)=>{
  const a=old.works?.[i]?.access
  if(!w.access&&valid(a?.from)&&valid(a?.to)&&matchesRoad(w,a.from,a.to)){
   w.access=roadAccess(a.from,a.to)
  }
 })
}
const paths=new WeakMap()
export function linkPath(l,f){
 const work=f?.works?.[l.work]
 if(work?.access)return workPath(work)
 if(!paths.has(l))paths.set(l,servicePath(l.from,l,l.mode).path)
 return paths.get(l)
}
