import {centre,surveyForest,forestLot,checkSite,commission,uses,inside} from './longwater.js'
import {dist,pieces,nearest} from './forestFootprint.js'
import {charter,civicCost,projectIncome} from './atlasSettlementModel.js'
export {settlementBuildings} from './atlasSettlementModel.js'

const jobs=[0,4,6,0,0,8,4]
const services={market:['General store',65,1],school:['School',105,2]}
const catchment=1000
const centres=f=>(f?.projects||[]).filter(p=>p.village)
const same=(q,p)=>q.x===p.x&&q.z===p.z
const status=n=>!n?'Abandoned':n<25?'Hamlet':n<100?'Village':'Town'
const nameOf=n=>typeof n==='string'?n.replace(/[<>&"\u0000-\u001f]/g,'').trim().slice(0,36):''

export function settlementPlaces(s){
 return centres(s.longwater).map(({x,z,name,village:{population}})=>({
  x,z,name,population,kind:'settlement',id:'settlement-'+x+'-'+z
 }))
}
// Assign each workplace and housing project to a single nearest centre.
// Equal distances follow construction order, including after a save reload.
function closest(list,q){
 let winner,best=catchment
 for(const p of list){
  const d=dist(p,q)
  if(d<best){winner=p;best=d}
 }
 return winner
}
function routes(f,p){
 let access=false,power=false,trail=false
 for(const w of f.works||[]){
  if(!w.open||w.retired!=null||w.points.length<2)continue
  if(!pieces(w).some(seg=>!seg.bore&&Math.abs(seg.m.x-p.x)<1050&&Math.abs(seg.m.z-p.z)<1050&&nearest(seg,p.x,p.z)<catchment))continue
  if(w.type==='power')power=true
  if(['road','highway','exit','airstrip','single','double'].includes(w.type))access=true
  if(w.type==='trail'||w.type==='cycle')trail=true
 }
 return {access,power,trail}
}
export function outlook(f,p,list=centres(f)){
 const v=p.village
 let work=0,beds=p.use===4?24:18
 for(const q of f.projects){
  if(q===p||q.village||dist(p,q)>=catchment||closest(list,q)!==p)continue
  work+=jobs[q.use]
  if(q.use===3)beds+=18
 }
 const {access,power,trail}=routes(f,p)
 // An open freight route enables commuting. A closed, isolated camp
 // needs local work to survive. Amenities retain families near jobs.
 const positions=work+(access?5:0)
 const target=Math.min(beds,Math.round(positions*(2+(v.market?.6:0)+(v.school?.9:0)+(power?.5:0)+(trail?.25:0))))
 return {target,work,beds,access,power,trail}
}
export function advanceSettlements(s,report=()=>{}){
 const f=s.longwater,list=centres(f)
 if(!f?.projects?.length)return
 for(const p of f.projects){
  if(p.use!==3||closest(list,p))continue
  if(!f.projects.some(q=>jobs[q.use]&&dist(p,q)<catchment&&!closest(list,q)))continue
  charter(p,s.day,{population:4})
  if(p.name===uses[3][0])p.name='Cedar Vale '+(list.length+1)
  list.push(p)
  report(p.name+' · Workers have settled beside the housing lane. Find them on the map.','project')
 }
 for(const p of list){
  const v=p.village
  if(v.last>=s.day)continue
  const old=status(v.population),{target}=outlook(f,p,list)
  const gap=target-v.population
  v.population+=Math.sign(gap)*Math.ceil(Math.abs(gap)/12)
  v.last=s.day
  if(status(v.population)!==old)report(p.name+' · '+status(v.population)+' · '+v.population+' residents','project')
 }
}

const money=k=>'$'+k+'k'
const button=(id,label)=>'<button type="button" data-settlement="'+id+'">'+label+'</button>'
const field=name=>'<input data-settlement-name aria-label="Settlement name" maxlength="36" placeholder="Settlement name" value="'+nameOf(name)+'">'
function estimate(s,p,use){
 const q=forestLot(s,p,use)
 return money(q.cost)+' · '+q.felled+' trees'
}
function nearbySite(f,p,use){
 const list=centres(f)
 for(let r=120;r<=960;r+=120)for(let a=0;a<16;a++){
  const q={x:Math.round(p.x+r*Math.cos(a*Math.PI/8)),z:Math.round(p.z+r*Math.sin(a*Math.PI/8))}
  if(closest(list,q)===p&&!checkSite(f,q,use))return q
 }
}
function findLand(f,p){
 const {land,zone}=surveyForest()
 let best,range=Infinity
 for(const k of land){
  if(zone[k]!==3)continue
  const q=centre(k),d=dist(q,p)
  if(d<range&&d>5&&!checkSite(f,q,4)){best=q;range=d}
 }
 return best
}

export function settlementPanel(s,p){
 if(!s.longwater||!p||!inside(p.x,p.z))return ''
 const f=s.longwater,town=centres(f).find(q=>same(p,q))
 if(!town){
  const error=checkSite(f,p,4)
  const nearby=closest(centres(f),p)
  return '<h3>Start a settlement</h3>'+
   (error?'<p>'+error+'</p>':field('')+button('found','Found village · '+estimate(s,p,4))+
    '<p>12 residents arrive. Open a workplace or a transport link within 1 km to keep them here.</p>')+
   (nearby?button('nearest','Manage '+nameOf(nearby.name)):'')+
   '<p>Or build housing within 1 km of an unclaimed lodge, cooperative, mill or lumberyard. A hamlet will form overnight.</p>'
 }
 const v=town.village,n=v.population,{target,work,beds,access,power,trail}=outlook(f,town)
 const gross=projectIncome(town,uses[town.use][2])
 let html='<h3>'+status(n)+' · '+n+' residents</h3>'+
  '<p>Founded day '+v.founded+' · '+work+' local jobs · Room for '+beds+'. '+(n===target?'Stable.':(n<target?'Growing':'Declining')+' toward '+target+'.')+'</p>'+
  '<p>'+[access?'Transport nearby':'Isolated',power?'Power line nearby':'Off grid',trail?'Trail access':'',v.market?'Store':'',v.school?'School':''].filter(Boolean).join(' · ')+
  '</p><p>Centre earns '+money(gross)+'/day. Services cost '+money(civicCost(town))+'/day.</p>'+
  (target===0?'<p>Open a workplace or connect a road, rail line or airfield within 1 km to attract residents.</p>':'')+
  field(town.name)+button('rename','Rename settlement')+
  '<h3>Develop nearby</h3><p>New buildings use the nearest suitable lot within 1 km. Services help families stay.</p>'
 for(const use of [1,2,5,3,6]){
  const q=nearbySite(f,town,use)
  if(q)html+=button('add-'+use,uses[use][0]+' · '+(use===3?'+18 beds':'+'+jobs[use]+' jobs')+' · '+estimate(s,q,use))
 }
 for(const [id,[name,cost,daily]] of Object.entries(services))if(!v[id])html+=button(id,name+' · '+money(cost)+' + '+money(daily)+'/day')
 return html
}

export function settlementAction(s,p,id,container){
 const fail=message=>({message,changed:false})
 if(!s.longwater||!p||!inside(p.x,p.z))return fail('Select Longwater land first.')
 const f=s.longwater,list=centres(f)
 const select=(point,message,changed=false)=>({point,message,changed})
 if(id==='find'){
  const q=findLand(f,p)
  return q?select(q,'Suitable settlement land. Name your village to begin.'):fail('No suitable site found.')
 }
 if(id==='nearest')return select(closest(settlementPlaces(s),p),'')
 let town=list.find(q=>same(q,p)),message
 if(id==='found'||id==='rename'){
  const name=nameOf(container.querySelector('[data-settlement-name]')?.value)
  if(!name)return fail('Enter a settlement name.')
  if(list.some(q=>q!==town&&q.name.toLowerCase()===name.toLowerCase()))return fail('Another settlement already has that name.')
  if(id==='found'){
   const error=commission(s,p,4,name)
   if(error)return fail(error)
   town=f.projects.at(-1)
   message=name+' founded. Add jobs or a transport link to keep families here.'
  }else if(town){
   town.name=name
   message='Renamed to '+name+'.'
  }else return fail('Select a settlement.')
 }else if(!town)return fail('Select a settlement.')
 else if(Object.hasOwn(services,id)){
  const [name,cost]=services[id]
  if(town.village[id])return fail('Already open.')
  if(s.cash<cost)return fail('Insufficient funds.')
  s.cash-=cost
  town.village[id]=true
  message=name+' opened in '+town.name+'.'
 }else if(/^add-[12356]$/.test(id)){
  const use=Number(id.at(-1)),q=nearbySite(f,town,use)
  if(!q)return fail('No nearby plot available.')
  const error=commission(s,q,use,town.name+' · '+uses[use][0])
  if(error)return fail(error)
  const offset=(n,a,b)=>n?Math.abs(n)+' m '+(n>0?a:b):''
  const directions=[offset(Math.round(q.x-town.x),'east','west'),offset(Math.round(q.z-town.z),'south','north')]
  message=uses[use][0]+' opened · '+directions.filter(Boolean).join(', ')+'.'
 }else return fail('Unknown settlement action.')
 return select(settlementPlaces(s).find(q=>same(q,town)),message,true)
}
