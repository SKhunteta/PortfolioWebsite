import {centre,surveyForest,forestLot,checkSite,commission,uses,inside} from './longwater.js'
import {dist,pieces,nearest} from './forestFootprint.js'
import {network,accessLimit,opened,community,modes} from './settlementLinks.js'
import {linkPanel} from './settlementPanel.js'
import {changeTrust} from './trust.js'
import {charter,civicCost,projectIncome,supply} from './atlasSettlementModel.js'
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
 let power=false,trail=false
 for(const w of f.works||[]){
  if(!w.open||w.retired!=null||w.points.length<2)continue
  if(!pieces(w).some(seg=>!seg.bore&&Math.abs(seg.m.x-p.x)<1050&&Math.abs(seg.m.z-p.z)<1050&&nearest(seg,p.x,p.z)<catchment))continue
  if(w.type==='power')power=true
  if(w.type==='trail'||w.type==='cycle')trail=true
 }
 return {power,trail}
}
export function outlook(f,p,list=centres(f),net=network(f)){
 const v=p.village
 let work=0,beds=p.use===4?24:18
 for(const q of f.projects){
  if(q===p||q.village||dist(p,q)>=catchment||closest(list,q)!==p)continue
  work+=jobs[q.use]
  if(q.use===3)beds+=18
 }
 const {power,trail}=routes(f,p),limit=accessLimit(f,p,net),access=limit>0
 const positions=work+(access?5:0)
 const target=Math.min(limit,beds,Math.round(positions*(2+(v.market?.6:0)+(v.school?.9:0)+(power?.5:0)+(trail?.25:0))))
 return {target,work,beds,access,power,trail,limit}
}
export function advanceSettlements(s,report=()=>{}){
 const f=s.longwater
 if(!f)return
 const list=centres(f),net=network(f)
 for(const l of f.links||[])if(l.due===s.day&&opened(f,l)&&!l.paused&&accessLimit(f,l,net)){
  report(modes[l.mode].name+' from '+community(f,l.from).name+' opened. Map → '+(list.some(q=>same(q,l))?'Settlements':'Ready to settle')+'.','project')
 }
 for(const p of f.projects){
  if(p.use!==3||closest(list,p)||!accessLimit(f,p,net))continue
  if(!f.projects.some(q=>jobs[q.use]&&dist(p,q)<catchment&&!closest(list,q)))continue
  charter(p,s.day,{population:4})
  if(p.name===uses[3][0])p.name='Cedar Vale '+(list.length+1)
  list.push(p)
  report(p.name+' · Workers have settled beside the housing lane. Find them on the map.','project')
 }
 for(const p of list){
  const v=p.village
  if(v.last>=s.day)continue
  const old=status(v.population),{target,access}=outlook(f,p,list,net)
  if(!access){
   v.isolated=Math.min(365,(v.isolated||0)+1)
   if(v.isolated===1)report(p.name+' · Supply line lost. Open Map to reconnect.','project')
   if(v.isolated===5&&v.population){
    changeTrust(s,-2)
    report(p.name+' · Residents protest food shortages. Trust −2.','project')
   }
   // Two days of reserves, then outmigration. Even large towns empty by day 30.
   if(v.isolated>2)v.population-=Math.ceil(v.population/Math.max(1,31-v.isolated))
  }else{
   if(v.isolated)report(p.name+' · Supplies restored. Families can return.','project')
   v.isolated=0
   const gap=target-v.population
   v.population+=Math.sign(gap)*Math.ceil(Math.abs(gap)/12)
  }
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
  if(d<range&&d>5&&!checkSite(f,q,4)&&!f.links?.some(l=>same(l,q))){best=q;range=d}
 }
 return best
}

export function settlementPanel(s,p,choice={}){
 if(!s.longwater||!p||!inside(p.x,p.z))return ''
 const f=s.longwater,town=centres(f).find(q=>same(p,q))
 if(!town){
  const housing=f.projects.some(q=>q.use===3&&same(q,p))
  const error=housing?'':checkSite(f,p,4),nearby=closest(centres(f),p)
  const ready=accessLimit(f,p)
  return '<h3>'+(housing?'Housing lane':'Start a settlement')+'</h3>'+
   (error?'<p>'+error+'</p>':(ready&&!housing?field('')+button('found','Found village · '+estimate(s,p,4)):'' )+
    linkPanel(f,p,choice)+
    (housing?'<p>With a live connection and unclaimed jobs within 1 km, this lane can form a hamlet overnight.</p>':'<p>The village costs '+estimate(s,p,4)+'. 12 residents arrive when you found it.</p>'))+
   (nearby?button('nearest','Manage '+nameOf(nearby.name)):'')
 }
 const v=town.village,n=v.population,{target,work,beds,access,power,trail}=outlook(f,town)
 const gross=projectIncome(town,uses[town.use][2])
 let html='<h3>'+status(n)+' · '+n+' residents</h3>'+
  '<p>Founded day '+v.founded+' · '+work+' local jobs · Room for '+beds+'. '+(n===target?'Stable.':(n<target?'Growing':'Declining')+' toward '+target+'.')+'</p>'+
  '<p>'+[access?'Connected':'Isolated',power?'Power line nearby':'Off grid',trail?'Trail access':'',v.market?'Store':'',v.school?'School':''].filter(Boolean).join(' · ')+
  '</p><p>Centre earns '+money(gross)+'/day. Services cost '+money(civicCost(town))+'/day.</p>'+
  linkPanel(f,p,choice,town)+
  field(town.name)+button('rename','Rename settlement')+
  '<h3>Develop nearby</h3><p>New buildings use the nearest suitable lot within 1 km. Services help families stay.</p>'
 for(const use of [1,2,5,3,6]){
  const q=nearbySite(f,town,use)
  if(q)html+=button('add-'+use,uses[use][0]+' · '+(use===3?'+18 beds':'+'+jobs[use]+' jobs')+' · '+estimate(s,q,use))
 }
 for(const [id,[name,cost,daily]] of Object.entries(services))if(!v[id])html+=button(id,name+' · '+money(servicePrice(town,cost))+' + '+money(daily)+'/day')
 return html
}

const servicePrice=(town,cost)=>Math.ceil(cost*(100+supply(town.village).building)/100)
export function settlementAction(s,p,id,container){
 const fail=message=>({message,changed:false})
 if(!s.longwater||!p||!inside(p.x,p.z))return fail('Select Longwater land first.')
 const f=s.longwater,list=centres(f)
 const select=(point,message,changed=false)=>({point,message,changed})
 if(id==='find'){
  const q=findLand(f,p)
  return q?select(q,'Choose a town and a route to supply this site.'):fail('No suitable site found.')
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
   message=name+' founded. Add jobs and homes to grow.'
  }else if(town){
   town.name=name
   message='Renamed to '+name+'.'
  }else return fail('Select a settlement.')
 }else if(!town)return fail('Select a settlement.')
 else if(Object.hasOwn(services,id)){
  const [name,base]=services[id],cost=servicePrice(town,base)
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
