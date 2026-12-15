// Timber in cubic metres. Accounts in thousands of municipal dollars.
// Cuts and corridors share one spatial history. Removed roads keep their
// footprint and never pay for the wood a second time.
import {surveyForest,region,inside,centre,checkSite} from './longwater.js'
import {standReader} from './forestLife.js'
import {point,dist,lerp,facilities,methods,isCut,pieces,workPath,boundsOK,nearest,footprint,lineLength,labelOf,workPoint} from './forestFootprint.js'
import {roads,routeIndex} from './highways.js'
import {changeTrust} from './trust.js'
const {min,max,round,ceil,abs,floor,hypot}=Math
const valid=p=>p&&inside(p.x,p.z)
const integer=(v,limit=1e8)=>Number.isSafeInteger(v)&&v>=0&&v<=limit?v:0
const clean=name=>typeof name==='string'?name.replace(/[<>&]/g,'').slice(0,58):''
const office=['Alderton Timber Co.','Mill River Forestry','West Fork Logging']
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k)
const keys=/^(h[0-7]|r[2-5]|e[2-5][0-2])$/
const stats=['trees','old','wood','area','carbon','risk','water','bore','opposition','minutes','cost','day','due']
export function restoreIndustry(f,old){
 f.works=[]
 const prev=old?.timber
 const t=f.timber={processed:integer(prev?.processed,f.day),freight:['truck','rail','barge'].includes(prev?.freight)?prev.freight:'truck',useLocal:prev?.useLocal!==false}
 for(const k of ['logs','lumber','sold','used','cut','earned','ship','arrival','last','slides','floods'])t[k]=integer(prev?.[k])
 if(t.last>500)t.last=0
 if(t.arrival>f.day+7)t.ship=t.arrival=0
 f.design={}
 let total=0
 for(const w of Array.isArray(old?.works)?old.works.slice(0,320):[]){
  if(!w||!(has(methods,w.type)||has(facilities,w.type))||!Array.isArray(w.points)||!w.points.every(valid))continue
  const ps=w.points.map(point)
  if(isCut(w)?ps.length!==1:ps.length<2||ps.length>18||lineLength(ps)>100000||ps.some((p,i)=>i&&dist(p,ps[i-1])<10))continue
  if(w.day>f.day||w.due>w.day+5000||!stats.every(k=>integer(w[k])===w[k]))continue
  if(isCut(w)&&!boundsOK(ps[0],ps[0],32))continue
  total+=lineLength(ps)
  if(total>2000000)break
  const item={type:w.type,points:ps,style:integer(w.style,4),name:clean(w.name),open:w.open===true,
   settled:w.settled===true,link:typeof w.link==='string'&&keys.test(w.link)?w.link:'',company:integer(w.company,2)}
  for(const k of stats)item[k]=w[k]
  for(const k of ['retired','planted'])if(Number.isInteger(w[k])&&w[k]>=w.day&&w[k]<=f.day)item[k]=w[k]
  f.works.push(item)
 }
 for(const [k,ps] of Object.entries(old?.design||{}))if(keys.test(k)&&Array.isArray(ps)&&ps.length<=14&&ps.every(valid))f.design[k]=ps.map(point)
}
export function overlapWork(f,p,r=32,harvesting=false,landing=false){
 return f.works?.some(w=>{
  if(w.retired!=null)return false
  if(isCut(w)&&w.open&&(!harvesting||f.day-w.day>=35*365.2425))return false
  return pieces(w).some(a=>{
   // Only the reserved centre may build over its own entrance.
   if(landing&&a.approach&&a.site.x===p.x&&a.site.z===p.z)return false
   return !a.bore&&nearest(a,p.x,p.z)<r+a.r
  })
 })
}
export function readTrees(f,p){
 const {height,sites}=surveyForest()
 return standReader(f).at(p.x,p.z,region(p.x,p.z),height(p.x,p.z),sites[0])
}
export function cutError(f,p,type){
 if(!has(methods,type))return 'Choose a harvest method.'
 if(!valid(p)||!boundsOK(p,p,32))return 'Choose managed forest or settlement land outside reserves and watersheds.'
 const {height,gates,sites}=surveyForest()
 if([...gates.filter(Boolean),...sites,...f.projects].some(q=>dist(q,p)<79))return 'Keep clear of trailheads and buildings.'
 if(overlapWork(f,p,46,true))return 'Another project or harvest occupies this stand.'
 const h=height(p.x,p.z)
 for(const x of [-32,0,32])for(const z of [-32,0,32]){
  const a=height(p.x+x,p.z+z)
  if(a<3||a>=1070||abs(a-h)>14)return 'Look for flatter, dry forest below the treeline.'
 }
 const stand=readTrees(f,p)
 if(type==='salvage')return stand?.down&&stand.age<8?'':'Select recent winter windthrow. Salvage is available for eight years.'
 if(!stand||stand.age<(type==='thin'?15:35))return 'Trees are too young. Try thinning a stand over 15 years old or harvesting one over 35.'
 return ''
}
export function findStand(f,p,type){
 if(type==='salvage'&&!Object.values(f.storms).some(day=>f.day-day<8*365.2425))return
 // Favor a clearing that can also receive a building after harvest, while
 // still allowing manual harvest on approved non-building parcels.
 let fallback
 for(let ring=0;ring<=18;ring++)for(let i=-ring;i<=ring;i++)for(let j=-ring;j<=ring;j++){
  if(max(abs(i),abs(j))!==ring)continue
  const q={x:round(p.x)+i*64,z:round(p.z)+j*64}
  if(cutError(f,q,type))continue
  if(type==='salvage'||!checkSite(f,q,0))return q
  fallback??=q
 }
 if(fallback)return fallback
 const {land}=surveyForest()
 for(const k of land.slice(0,17400)){
  const q=centre(k)
  if(!cutError(f,q,type))return q
 }
}
function loss(w){
 w.carbon=round(w.wood*.86+w.area*.0005)
 w.opposition=min(95,round(2+Math.sqrt(w.trees)*.57+w.old*.007+w.risk/12000))
 return w
}
export function harvestQuote(f,p,type){
 const error=cutError(f,p,type)
 if(error)return {error}
 const a=readTrees(f,p),[name,factor,cost,days]=methods[type],salvage=type==='salvage'
 const trees=round(salvage?19+40*a.logs:155*factor*a.density)
 const wood=round(trees*(salvage?1.55:a.height*.088))
 const area=round(4096*factor)
 return loss({type,points:[point(p)],name,style:0,area,wood,trees,old:a.old?trees:0,bore:0,minutes:0,
  risk:round(area*(a.flood?2:1)),water:region(p.x,p.z)===0?area:0,day:f.day,due:f.day+days,cost})
}
export function endpoints(link){
 const {gates}=surveyForest()
 if(link[0]==='e'){
  const id=+link[1],slot=+link[2],base=gates[id]
  // Stillwater's gate is in a watershed. Use its lower settlement bench.
  const home=({2:{x:108500,z:398500},4:{x:113500,z:410500},5:{x:104500,z:428500}})[id]||base
  return [-1,1].map(dir=>({x:home.x-330+slot*330,z:home.z+dir*132.29-360}))
 }
 const [a,b]=link[0]==='h'?[roads[+link[1]].a,roads[+link[1]].b]:[0,+link[1]]
 const off=link[0]==='h'?220:-160
 return [gates[a],gates[b]].map(p=>({x:p.x+off,z:p.z+(link[0]==='h'?85:-195)}))
}
function pathVia(a,b,n){
 const m=lerp(a,b,.5)
 return [a,{x:m.x+(b.z-a.z)*n,z:m.z-(b.x-a.x)*n},b]
}
export function routePoints(f,link,style){
 const [a,b]=endpoints(link)
 if(style===5)return [a,...(f.design[link]||[]),b]
 if(link==='h3'||link==='r4'){
  // Both valley alignments pass the actual paired stands seen from the train.
  const p=surveyForest().sites[0],x=p.x+(link==='h3'?49:-49)
  if(style!==1)return [a,{x:x-2500,z:p.z+1900},{x,z:p.z+840},{x,z:p.z-260},{x:x+1200,z:p.z-430},b]
 }
 if(style!==1)return [a,b]
 // Compare alternate bends using the timber actually standing along them.
 const {height,sites}=surveyForest(),view=standReader(f)
 function rate(ps){
  let total=0
  for(const [i,start] of ps.slice(0,-1).entries())for(let j=0;j<80;j++){
   const q=lerp(start,ps[i+1],j/80)
   const h=height(q.x,q.z),t=view.at(q.x,q.z,region(q.x,q.z),h,sites[0])
   total+=!boundsOK(q,q,22)||h<2?3:!t?1:t.old?4:t.origin==='Logged'||t.age<50?.1:1
  }
  return total
 }
 return [-.28,.28,-.19,.19,-.11,.11].map(n=>pathVia(a,b,n)).map(ps=>({ps,score:rate(ps)})).sort((a,b)=>a.score-b.score)[0].ps
}
export function corridorQuote(f,type,ps,style=0,link='',access=null){
 if(!has(facilities,type)||!Number.isInteger(style)||style<0||style>5||!Array.isArray(ps)||ps.length<2||ps.length>18||!ps.every(valid))return {error:'Choose a start and end inside Longwater.'}
 const w={points:ps.map(point),type,style:style===5?0:style,name:facilities[type][0],link}
 if(type==='road'&&access)w.access=access
 const len=lineLength(workPath(w))
 if(len>100000||len<30||ps.some((p,i)=>i&&dist(p,ps[i-1])<10))return {error:'Use a route of 30 m to 100 km. Keep bends at least 10 m apart.'}
 if(type==='airstrip'&&(ps.length!==2||len<600))return {error:'Give the runway a straight, clear approach at least 600 m long.'}
 const [,,rate,speed]=facilities[type]
 const {height,sites,gates}=surveyForest(),view=standReader(f)
 const avoid=[...sites,...gates.filter(Boolean),...f.projects]
 const oldAt=footprint(f)
 let area=0,wood=0,trees=0,old=0,risk=0,water=0,bore=0
 for(const seg of pieces(w)){
  const {m,y,length,r}=seg
  if(type==='estate'&&!boundsOK(seg.a,seg.b,r,3))return {error:'Place subdivisions on settlement land.'}
  if(seg.bore){
   if(seg.approach)return {error:'Road approach crosses protected land, water or steep ground. Choose another site or origin.'}
   if(['estate','airstrip','exit','trail','cycle','power'].includes(type))return {error:'Reroute around steep slopes, protected land, water and high peaks.'}
   bore+=length;continue
  }
  const blocked=avoid.some(p=>{
   if(seg.approach&&seg.site.x===p.x&&seg.site.z===p.z)return false
   return abs(m.x-p.x)<100+r&&abs(m.z-p.z)<100+r&&nearest(seg,p.x,p.z)<r+(p.use!=null?42:21)
  })
  if(blocked)return {error:'The route crosses a building or trailhead. Add a bend or choose a different alignment.'}
  const t=view.at(m.x,m.z,region(m.x,m.z),y,sites[0])
  const previous=oldAt(m.x,m.z)
  const strip=length*max(0,2*r-(previous&&previous.w.retired==null&&!isCut(previous.w)?2*previous.r:0))
  if(!t||!strip)continue
  const n=strip/64*t.density*min(1,t.age/30)
  area+=strip;trees+=n;wood+=n*t.height*.07
  if(t.old)old+=n
  const slope=abs(height(seg.a.x,seg.a.z)-height(seg.b.x,seg.b.z))/length
  risk+=strip*(.4+3*slope)*(t.flood?1.6:1)
  if(region(m.x,m.z)===0)water+=strip*(t.flood?1.5:.6)
 }
 if(bore>len-.1)return {error:'No buildable approach here. Move one end to land open to proposals.'}
 const factor=[1,1.15,2.35,1.82,1.23,1][style]
 const baseLength=link?lineLength(routePoints(f,link,0)):0
 const premium=round((len*(factor-1)+max(0,len-baseLength))/1000*rate)
 const cost=link?premium:ceil(12+len/1000*rate*factor+bore*.025)
 const minutes=speed?max(1,round(len*.06/speed*[1,1.12,.91,.97,1.08,1][style])):0
 return loss({...w,day:f.day,due:f.day+max(3,ceil(len/500*factor)),trees:round(trees),wood:round(wood),area:round(area),old:round(old),risk:round(risk),water:round(water),bore:round(bore),minutes,cost})
}
export function regionalQuote(s,link,style=0){
 const f=s.longwater
 if(!f||!keys.test(link))return {error:'No Longwater survey.'}
 const type=link[0]==='e'?'estate':link[0]==='r'?'single':'highway'
 const q=corridorQuote(f,type,routePoints(f,link,style),style,link)
 if(!q.error){
  const [a,b]=link[0]==='h'?[roads[+link[1]].a,roads[+link[1]].b]:[0,+link[1]]
  const {gates}=surveyForest()
  q.name=type==='estate'?gates[+link[1]].name+' · Willow Lane '+(+link[2]+1):gates[a].name+' – '+gates[b].name+' · '+(type==='single'?'Rail':'Hwy '+roads[+link[1]].number)
 }
 return q
}
export function capacityError(f,w){
 if(w.error)return w.error
 if(f.works.length>=320||f.works.reduce((n,q)=>n+lineLength(workPath(q)),0)+lineLength(workPath(w))>2000000)return 'Longwater survey capacity reached.'
 return ''
}
export function startWork(s,w,company=0){
 const f=s.longwater
 const error=capacityError(f,w)
 if(error)return error
 if(isCut(w)){
  const reason=cutError(f,w.points[0],w.type)
  if(reason)return reason
 }
 if(s.cash<w.cost)return 'Insufficient funds.'
 s.cash-=w.cost
 const item={...w,company,link:w.link||'',open:false,settled:false}
 f.works.push(item)
 if(item.opposition>=40&&Number.isFinite(s.trust))changeTrust(s,-ceil(item.opposition/25))
 return ''
}
export function retireWork(s,w,regional=false){
 if(!w||w.retired!=null||isCut(w)||!s.longwater.works.includes(w)||!!w.link!==regional)return 'Unavailable.'
 const fee=regional?0:ceil(w.cost*.22)
 if(s.cash<fee)return 'Insufficient funds.'
 s.cash-=fee
 w.retired=s.day;w.open=false
 return ''
}
export function plantBack(s,w){
 if(!w||!s.longwater.works.includes(w)||w.planted!=null||!(w.retired!=null||isCut(w)&&w.open))return 'Site unavailable.'
 if(s.longwater.projects.some(p=>dist(p,workPoint(w))<55))return 'A building occupies this site.'
 const cost=plantCost(w)
 if(s.cash<cost)return 'Insufficient funds.'
 s.cash-=cost;w.planted=s.day
 return ''
}
export const plantCost=w=>ceil(12+w.area*.00045)
export const localDiscount=(s,cost)=>s.longwater?.timber?.useLocal?min(floor(cost*.15),floor(s.longwater.timber.lumber/3)):0
export function useBoards(s,discount){
 if(!discount)return
 const t=s.longwater.timber
 t.lumber-=discount*3;t.used+=discount*3
}
export const mills=f=>f?.projects.filter(p=>p.use===5).length||0
export const yards=f=>f?.projects.filter(p=>p.use===6).length||0
export const coops=f=>f?.projects.filter(p=>p.use===1).length||0
export const logLimit=f=>400+1800*(yards(f)+coops(f))+500*mills(f)
export const boardLimit=f=>160+1200*yards(f)+300*mills(f)
export const freight={
 truck:['Log trucks',60,3,38],rail:['Freight train',240,2,65],barge:['Timber barge',520,5,92]
}
export function freightError(s,k){
 if(s.longwater.timber.ship)return 'A shipment is already in transit.'
 if(k==='rail'&&!s.region?.rail?.[5])return 'Connect Port Ellis by rail first.'
 if(k==='barge'&&!yards(s.longwater))return 'Build a lumberyard to load barges.'
 return ''
}
export function timberPrice(s){
 const t=s.longwater.timber
 return round(350+67*Math.sin(s.day*.071)+43*Math.cos(s.day*.016)-min(98,t.lumber*.07))
}
export function ship(s){
 const f=s.longwater,t=f.timber,k=t.freight
 const error=freightError(s,k)
 if(error)return error
 if(!t.lumber)return 'Mill logs into boards before shipping.'
 const [,limit,days,fee]=freight[k],amount=min(limit,t.lumber),price=timberPrice(s)
 t.lumber-=amount;t.ship=amount;t.arrival=s.day+days
 t.last=round(amount*(price-fee)/1000)
 return ''
}
export function forestDay(s,report=()=>{}){
 const f=s.longwater,t=f.timber
 f.day=s.day
 if(t.processed===s.day)return
 t.processed=s.day
 for(const w of f.works){
  if(w.retired!=null||w.open)continue
  const id=+w.link[1]
  if(w.link[0]==='h')w.open=s.region.highways[id]!=null&&s.region.highways[id]>=0
  else if(w.link[0]==='r')w.open=!!s.region.rail[id]
  else w.open=s.day>=w.due
  if(w.open&&!w.link)report(labelOf(w)+' · '+(isCut(w)?'Harvest complete':'Opened'),'project')
  if(!w.settled&&(w.open||!isCut(w)&&s.day>=w.day+2)){
   w.settled=true
   const delivered=max(0,min(logLimit(f)-t.logs,w.wood))
   t.logs+=delivered;t.cut+=w.wood
   if(w.wood)report('Longwater · '+delivered+' m³ of logs delivered'+(delivered<w.wood?' · Surplus left as habitat wood':''))
  }
 }
 const processed=max(0,min(t.logs,48*mills(f)+6*coops(f),floor((boardLimit(f)-t.lumber)/.7)))
 t.logs-=processed;t.lumber+=floor(processed*.7)
 if(t.ship&&s.day>=t.arrival){
  t.sold+=t.ship;t.earned+=t.last;s.cash+=t.last
  report('Port Ellis · '+t.ship+' m³ exported · +$'+t.last+'k')
  t.ship=0
 }
 const env=impact(s)
 if(env.slide||env.flood){
  if(env.slide)t.slides++
  if(env.flood)t.floods++
  report('Longwater · '+(env.slide&&env.flood?'Landslide and flood response':env.slide?'Landslide cleanup':'Flood response')+' · $'+env.cleanup+'k')
 }
}
export function impact(s){
 const f=s.longwater
 let risk=0,habitat=0,sediment=0,carbon=0,upkeep=0,removed=0,access=0
 for(const w of f?.works||[]){
  const active=w.retired==null&&!isCut(w)
  const years=max(0,s.day-(w.retired??w.day))/365.2425
  const planted=w.planted!=null?max(0,s.day-w.planted)/365.2425:0
  const damage=active?1:max(0,1-(years+min(14,planted*.6))/40)
  const cut=active?1:max(0,1-(years+min(20,planted*.75))/(w.old?300:78))
  const scale=w.style===3?.38:w.style===2?.8:1
  risk+=w.risk*damage;sediment+=w.water*damage
  habitat+=w.area*cut*scale+(active?lineLength(workPath(w))*scale*4:0)
  carbon+=w.carbon*cut;removed+=w.trees
  if(active&&w.open&&!w.link){
   upkeep+=ceil(w.cost*.003)
   if(w.type==='trail'||w.type==='cycle')access+=2
   if(['road','airstrip','single','double','highway','exit'].includes(w.type))access+=1
  }
 }
 for(const p of f?.projects||[])if(p.felled){
  risk+=1480;habitat+=3217;carbon+=p.felled*.8;removed+=p.felled
  if(region(p.x,p.z)===0)sediment+=1700
 }
 const index=n=>min(100,ceil(Math.sqrt(n)/17))
 const erosion=index(risk),fragmentation=index(habitat),fish=min(44,ceil(Math.sqrt(sediment)/31))
 const storm=s.weather===3
 const slide=storm&&erosion>0&&((s.day*79+23)%100)<erosion*.22
 const flood=storm&&fish>0&&((s.day*37+53)%100)<fish*.6
 const cleanup=(slide?14:0)+(flood?11:0)
 return {erosion,fragmentation,fish,carbon:round(carbon),removed,slide,flood,cleanup,upkeep,tourism:min(24,ceil(fragmentation*.22))-min(access,10)}
}
export function industryJobs(f){
 const jobs=[]
 for(const w of f?.works||[])if(!w.open&&w.retired==null)
  jobs.push({name:office[w.company],job:isCut(w)?'Forester':'Surveyor',count:[4,6,8][w.company]})
 for(const p of f?.projects||[])if([1,5,6].includes(p.use))
  jobs.push({name:p.name,job:p.use===5?'Sawyer':p.use===6?'Yard operator':'Forester',count:p.use===5?8:4})
 if(f?.timber?.ship)jobs.push({name:'Port Ellis · Timber exports',job:'Freight handler',count:4})
 return jobs
}
export const companies=office

// Intertown scenes are time-compressed. Retain their original tempo on the
// direct alignment and scale alternative trips by their surveyed duration.
export function travelFactor(s,from,to,train){
 if(!s.longwater?.works?.length)return 1
 const id=routeIndex(from,to)
 const targets=train?[from,to].filter(d=>d>=2).map(d=>'r'+d):['h'+id]
 let total=0,count=0
 for(const link of targets){
  const w=s.longwater.works.find(q=>q.link===link&&q.open&&q.retired==null)
  if(!w)continue
  const standard=lineLength(routePoints(s.longwater,link,0))
  total+=lineLength(w.points)/standard*[1,1.12,.91,.97,1.08][w.style]
  count++
 }
 return count?total/count:1
}
