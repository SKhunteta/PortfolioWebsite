// Read-only views of the same survey, ledger and contracts used in play.
// World coordinates are metres. Screen sizes, including pick radii, are CSS pixels.
import {localToWorld,seaPath} from './atlasGeo.js'
import {width,length,inside,key,classes,surveyForest,uses} from './longwater.js'
import {readTrees} from './forestIndustry.js'
import {isCut,lineLength,labelOf,lerp,workPath} from './forestFootprint.js'
import {roads} from './highways.js'
import {crossings,headways,ports,edges} from './passage.js'
import {routesNorth,serviceDays} from './northernRoutes.js'
import {railProgress} from './rail.js'
import {cityStops,parcelDepth} from './quay.js'
import {valleyStop} from './valley.js'
import {locate,stopsOf} from './bus.js'
import {transit} from './cartography.js'
import {populations} from './census.js'
import {employment} from './employment.js'
import {active} from './premises.js'
import {valuation} from './landValue.js'
import {foodReport,foodType} from './groceries.js'
import {facility,worksDone,improvements} from './communitySites.js'
import {powerReport} from './industry.js'
import {lotUse,station,uses as parking} from './fuel.js'
import {boats,report as fishReport} from './fisheries.js'
import {pose} from './fishingScene.js'
import {nursery} from './salmon.js'
import {footprint} from './plots.js'
import {outlook} from './atlasSettlement.js'
import {airportSites} from './remoteAirports.js'
import {places as gates} from './airport.js'

const {hypot,min,max,round,sqrt,PI}=Math
const fmt=n=>n.toLocaleString('en-US')
const ink='#102d36',mint='#87efc8',amber='#ffc169',blue='#70d8ff',rose='#ff987e',lilac='#d0b1ff',lemon='#ffea7a'
export const layers=[
 ['transport','Transport','Sand roads · mint rail · blue ferries · gold flights · orange works',blue],
 ['population','Population','Larger rings show more residents. Zoom in for occupied homes.',mint],
 ['values','Land values','Price per m² · blue below $150 · green $150+ · gold $300+ · red $375+',amber],
 ['conservation','Conservation','Green reserves · blue protected watersheds',mint],
 ['forestry','Forestry','Gold managed forest · rust cuts · mint replanting. Tap a stand for age and canopy.',amber],
 ['fisheries','Fisheries','West Fork nursery · Bellhaven coho and crab · Spruce Narrows oysters',rose],
 ['energy','Energy','Yellow power lines and chargers · orange imports and fuel',lemon],
 ['economy','Economy','Violet rings show jobs. Zoom in for active employers.',lilac],
 ['accessibility','Accessibility','Grocery coverage by address · green served · orange gaps. Select a parcel for distances.',mint],
 ['opinion','Public opinion','Local polls, promises, petitions and project opposition',rose],
 ['development','Development','Gold settlement land · orange construction · green open infill',amber]
].map(([id,name,legend,color])=>({id,name,legend,color}))

export function inspectLand(s,enabled,x,z){
 if(!inside(x,z))return ''
 const zone=surveyForest().zone[key(x,z)],facts=[]
 if(zone>=0&&(enabled.has('conservation')||enabled.has('development')||enabled.has('forestry'))){
  facts.push(classes[zone],zone<2?'Protected from development':zone===2?'No housing':'Village zoning')
  if(enabled.has('forestry')&&s.longwater){
   const t=readTrees(s.longwater,{x,z})
   facts.push(t?t.label+' · '+t.age+' years · '+round(100*t.canopy)+'% canopy':'No timber stand')
  }
 }
 return facts.join(' · ')
}

// The 1 km survey is immutable. Rasterize only the active classes once,
// preserving exact cell edges at parcel scale and avoiding per-frame scans.
let wash
function zones(g,v,on){
 const mask=[on('conservation'),on('conservation'),on('forestry'),on('development')]
 if(!mask.some(Boolean)||typeof document==='undefined')return
 const id=mask.join()
 if(wash?.id!==id){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=length
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(width,length)
  const colors=[[40,201,134,139],[68,162,255,156],[238,167,76,120],[255,214,98,106]]
  surveyForest().zone.forEach((n,i)=>{if(mask[n])image.data.set(colors[n],i*4)})
  ctx.putImageData(image,0,0);wash={id,canvas}
 }
 g.save();g.imageSmoothingEnabled=false
 g.drawImage(wash.canvas,...v.project(0,0),width*1000*v.scale,length*1000*v.scale)
 g.restore()
}

const rateColor=n=>n>=375?'#e46f50':n>=300?'#efb650':n>=225?'#accc73':n>=150?'#4fba99':'#6caad4'
const vacant=(p,d,i)=>!d&&i>=24&&p.style===6&&!p.newWork&&!lotUse(p)&&!p.protected
const trips=(r,d)=>edges(d).filter(i=>r.sea.levels[i])
function stops(r,d){
 const pts=d===0?cityStops.slice():r.rail[d]?[valleyStop]:[]
 if(ports[d]&&(trips(r,d).length||routesNorth.some(service=>service.from===d&&service.sea)))pts.push(ports[d].berth)
 for(const l of r.lines)if(l.id===d)for(const at of stopsOf(l)){
  const p=locate(l.path,at);pts.push([p.x,p.z])
 }
 return pts
}
function near(x,z,points,label){
 let m=Infinity
 for(const [u,v] of points)m=min(m,hypot(u-x,v-z))
 return label+(m===Infinity?' unavailable locally':' '+round(m)+' m')
}
function parcels(ctx,d,list,model,food){
 const {s,v,g,on,dot,pick}=ctx
 const byLot=new Map(model?.parcels.map(p=>[p.i,p]))
 const schools=[],shops=[],transfers=on('accessibility')?stops(s.region,d):[]
 if(on('accessibility'))list.forEach((p,i)=>{
  const {x,z}=d?p:v.coords[i]
  if(facility(p,d)?.seats)schools.push([x,z])
  if(foodType(p,d))shops.push([x,z])
 })
 list.forEach((p,i)=>{
  const c=d?p:v.coords[i],{x,z}=c,pt=localToWorld(d,x,z)
  if(!ctx.visible(pt,80*v.scale))return
  const tax=byLot.get(i),notes=[]
  const [,,a,b]=d?footprint(p):[0,0,parcelDepth(c)/2,(c.frontage||18)/2]
  let color
  if(on('development')){
   const building=!d&&s.jobs?.some(j=>j.i===i)
   const infill=vacant(p,d,i)&&!building
   notes.push(building?'Under construction':p.protected?'Protected lot':infill?'Infill site':'Developed parcel')
   color=building?rose:infill?mint:p.protected?blue:null
  }
  if(on('population')){
   const n=s.housing?.areas[d]?.sites[i]?.leases.length||0
   if(n){notes.push(n+' occupied '+(n===1?'home':'homes'));color=mint}
  }
  if(on('economy')){
   const n=(p.tenants||[]).reduce((sum,t)=>sum+(active(t)?t.jobs:0),0),shop=foodType(p,d)
   if(n||shop){notes.push(shop?shop.brand:n+' jobs');color=lilac}
  }
  if(on('energy')&&station(p)){notes.push(parking[station(p)]);color=station(p)===1?lemon:amber}
  if(on('accessibility')){
   notes.push('Straight-line distances · '+[near(x,z,shops,'Groceries'),near(x,z,schools,'Education'),near(x,z,transfers,'Transit')].join(' · '))
   if(facility(p,d)?.seats||foodType(p,d))color=blue
  }
  if(tax){
   color=rateColor(tax.rate)
   notes.push('$'+fmt(tax.rate)+'/m² · $'+fmt(tax.value)+' land · '+(tax.taxable?'$'+fmt(round(tax.tax))+'/day':'Exempt'))
  }
  if(color){
   const [u,w]=v.project(pt.x,pt.z),dx=a*v.scale,dz=b*v.scale
   g.fillStyle=color+'94';g.strokeStyle=ink;g.lineWidth=.8
   g.fillRect(u-dx,w-dz,2*dx,2*dz);g.strokeRect(u-dx,w-dz,2*dx,2*dz)
  }
  if(notes.length)pick(pt,'Parcel '+(i+1),notes.join(' · '),{town:d,parcel:i,lot:i,radius:max(5,min(a,b)*v.scale)})
 })
 for(const p of food?.points||[])dot(localToWorld(d,p.x,p.z),p.covered?mint:rose,3.2)
}

function community(ctx,p,n,fish,power){
 const {s,v,on,pick,ring}=ctx,r=s.region,d=p.town
 const notes=[],symbols=[]
 const add=(color,label,size=11)=>{notes.push(label);symbols.push({color,size})}
 const pop=d>=8?s.north?.towns[d]?.count:d==null?p.population:n?.[d]
 if(on('population')&&pop!=null)add(mint,fmt(pop)+' residents',7+min(25,sqrt(pop)*.23))
 if(p.kind==='settlement'&&['economy','energy','accessibility','development','transport'].some(on)){
  const site=s.longwater.projects.find(q=>q.village&&q.x===p.x&&q.z===p.z)
  if(site){
   const q=outlook(s.longwater,site)
   if(on('economy'))add(lilac,q.work+' local jobs',8+sqrt(q.work))
   if(on('energy'))add(q.power?lemon:amber,q.power?'Transmission nearby':'No nearby transmission')
   if(on('transport'))notes.push(q.access?'Connected to supplies':'Isolated · open a supply route',q.trail?'Trail access':'No trail nearby')
   if(on('accessibility'))add(site.village.market?mint:rose,[site.village.market?'General store':'No store',site.village.school?'School':'No school'].join(' · '))
   if(on('development'))add(amber,q.beds+' beds · projected population '+q.target)
  }
 }
 if(d>=8){
  const a=s.north?.towns[d]
  if(on('economy')&&a)add(lilac,a.stock+' days of provisions · '+a.missed+' missed deliveries')
 }
 if(d!=null&&d<8){
  const list=d?r.plots[d]:s.lots
  const hasCoords=d||v.coords?.length>=list.length
  const model=on('values')&&hasCoords?valuation(s,d,v.coords||[]):null
  if(model?.parcels.length){
   const avg=round(model.parcels.reduce((a,b)=>a+b.rate,0)/model.parcels.length)
   add(rateColor(avg),'Mean parcel rate $'+fmt(avg)+'/m²')
  }
  if(on('economy')){
   const {jobs,sector}=employment(s,d)
   add(lilac,fmt(jobs)+' jobs · '+sector,7+min(24,sqrt(jobs)*.3))
  }
  if(on('development')){
   const works=d?null:s.jobs?.length,progress=railProgress(r,d)
   const infill=list.filter((q,i)=>vacant(q,d,i)&&!s.jobs?.some(j=>j.i===i)).length
   add(works||progress?rose:amber,list.length+' managed parcels'+(d?'':' · '+infill+' infill sites · '+(works||0)+' works')+
    (progress?' · Rail '+progress.percent+'%':''))
  }
  if(on('opinion')){
   const vote=s.roadCouncil?.[d],share=vote?.share,pledge=vote?.pledge
   const priorities=['Road access','Quieter streets','Car-free access']
   const lead=share?share.indexOf(max(...share)):-1
   const petitions=s.housing?.areas?.[d]?.sites?.filter(site=>site.signers).length||0
   const notes=petitions?[petitions+' transit petition'+(petitions===1?'':'s')]:[]
   if(share&&share[lead]>0)notes.push(priorities[lead]+' '+round(share[lead])+'%')
   if(pledge)notes.push(priorities[pledge.kind]+(pledge.missed?' · Overdue promise, petition open':' due in '+(pledge.due-s.day)+' days'))
   add(pledge?.missed?rose:pledge||petitions?amber:mint,notes.join(' · ')||'No open transit petitions')
  }
  let food
  if(on('accessibility')&&hasCoords&&s.housing?.areas[d]){
   food=foodReport(s,v.coords,d)
   const count=improvements.filter((_,i)=>worksDone(s,d,i)).length
   add(food.served<food.homes?rose:mint,food.served+'/'+food.homes+' households near groceries · '+count+'/5 mobility upgrades')
  }
  function landmark(x,z,color,name,detail){
   if(v.scale<.38)return
   const point=localToWorld(d,x,z)
   ctx.dot(point,color,5)
   pick(point,name,detail,{town:d,radius:10})
  }
  if(fish){
   if(d===4)landmark(-135,52,blue,'West Fork coho','June nursery forecast '+nursery(s)+'/100 · '+fish.salmon.strength+' run strength')
   if(d===6||d===7){
    const cargo=[]
    for(const [i,boat] of boats.entries()){
     if(boat.town!==d)continue
     const station=pose(i,20)
     const yieldToday=boat.catch+' · '+fish.cases[i]+' cases'
     cargo.push(yieldToday)
     if(v.scale>=.38)route(ctx,[localToWorld(d,-81,station.z),localToWorld(d,station.x,station.z)],rose,1.6,[3,4],
      boat.name,yieldToday+' · '+boat.season,{town:d})
    }
    landmark(-63.8,45.35,rose,'Pier market',cargo.join(' · '))
   }
   if(d===4)add(blue,'West Fork nursery '+nursery(s)+'/100')
   if(d===6)add(rose,fish.cases[0]+' coho and '+fish.cases[1]+' crab cases today · crab stock '+round((s.fishery?.stock??8500)/100)+'%')
   if(d===7)add(rose,fish.cases[2]+' oyster cases today')
  }
  if(on('energy')){
   if(d===4)add(r.industry.plant?lemon:amber,'Stillwater Hydro '+(r.industry.plant?'online':'offline')+
    (power?' · '+power.generated+' MW generated · '+power.imports+' MW imports and diesel':''))
   if(d===4)landmark(30,-69,r.industry.plant?lemon:amber,'Stillwater Hydro',notes.at(-1))
   if(d===6)add(r.industry.cable?lemon:amber,r.industry.cable?'Island cable online':'Local diesel')
   if(d===6&&r.industry.yard)landmark(-56,46,r.industry.cable?lemon:amber,'Bellhaven Shipyard',notes.at(-1))
   const charge=list.filter(q=>station(q)===1).length
   if(charge)add(lemon,charge+' EV charging sites')
  }
  if(on('transport')){
   const count=r.lines.filter(l=>l.id===d).length,boats=trips(r,d).length
   if(r.rail[d])notes.push('Sound Line')
   notes.push(count+(count===1?' bus route':' bus routes'))
   if(ports[d])notes.push(boats+(boats===1?' Sound ferry route':' Sound ferry routes'))
  }
  if(v.scale>=.38&&hasCoords&&['values','energy','development','population','economy','accessibility'].some(on))parcels(ctx,d,list,model,food)
 }
 if(on('transport')&&p.port!=null){
  const routes=routesNorth.filter(service=>service.from===p.port)
  if(routes.length)notes.push(routes.filter(q=>q.sea).length+' northern ferry routes · '+routes.filter(q=>!q.sea).length+' flight routes')
 }
 if(notes.length){
  let size=0
  if(v.scale<.65||p.kind==='settlement')for(const {color,size:n} of symbols.sort((a,b)=>a.size-b.size)){
   size=max(n,size+3)
   ring(p,color,size)
  }
  pick(p,p.name,notes.join(' · '),{town:d,port:p.port,placeId:p.id,radius:max(8,size)})
 }
}

// Only place a route marker on its visible segment. Clip before applying
// dashes so a close view of a 300 km crossing stays cheap on mobile.
function clip(a,b,v){
 let lo=0,hi=1
 for(const [start,delta,half] of [[a.x-v.x,b.x-a.x,(v.w/2+6)/v.scale],[a.z-v.z,b.z-a.z,(v.h/2+6)/v.scale]]){
  if(!delta){if(Math.abs(start)>half)return;continue}
  const t=(-half-start)/delta,u=(half-start)/delta
  lo=max(lo,min(t,u));hi=min(hi,max(t,u))
  if(lo>hi)return
 }
 return [lerp(a,b,lo),lerp(a,b,hi)]
}
function route(ctx,points,color,width,dash,name,detail,extra={}){
 const {g,v,pick,dot}=ctx
 let point,longest=0
 g.beginPath()
 let end
 for(let i=1;i<points.length;i++){
  const pair=clip(points[i-1],points[i],v)
  if(!pair)continue
  const [a,b]=pair,len=hypot(a.x-b.x,a.z-b.z)
  if(!end||hypot(end.x-a.x,end.z-a.z)>.001)g.moveTo(...v.project(a.x,a.z))
  g.lineTo(...v.project(b.x,b.z));end=b
  if(len>longest){point=lerp(a,b,.5);longest=len}
 }
 if(!end)return
 g.strokeStyle=ink+'b0';g.lineWidth=width+1.8;g.stroke()
 g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([])
 if(point&&name&&ctx.pickRoutes!==false&&(longest*v.scale>42||extra.work!=null)){
  dot(point,color,3.5)
  pick(point,name,detail,{route:true,radius:9,...extra})
 }
}

function flightRoute(a,b){
 const gate=d=>{
  if(d===5)return localToWorld(d,...(b===8?gates.gate3:gates.gate4))
  const {x,z}=airportSites(d)[0]
  return localToWorld(d,x,z)
 }
 return [gate(a),gate(b)]
}

function connections(ctx,towns){
 const {s,v,on,g}=ctx,r=s.region
 const links=new Set(s.longwater?.works?.filter(w=>w.retired==null).map(w=>w.link))
 const title=(a,b)=>towns[a].name+' – '+towns[b].name
 // The regional traces represent links. Fade them over street plans,
 // where bus stops, platforms and exits give exact walking positions.
 const local=v.scale>.18&&towns.some(p=>ctx.visible(p,300*v.scale))
 const opacity=local?max(0,1-(v.scale-.18)/.32):1
 if(on('transport')&&opacity){
  g.save();g.globalAlpha=opacity;ctx.pickRoutes=opacity>.5
  const sand='#f2dbac'
  roads.forEach(({a,b,number,bypass},i)=>{
   const age=r.highways[i],highway=age!=null
   if(!highway&&(bypass||i===0&&v.scale>=.13))return
   if(highway&&links.has('h'+i))return
   const building=age<0
   route(ctx,[towns[a],towns[b]],building?amber:sand,highway?3:1.4,building?[5,4]:[],
    (highway?'Highway ':'Route ')+number,title(a,b)+(building?' · '+(-age)+' days remaining':' · Open'))
  })
  for(let d=2;d<6;d++){
   const status=railProgress(r,d)
   if((r.rail[d]||status)&&!links.has('r'+d))route(ctx,[towns[0],towns[d]],status?amber:mint,2,status?[5,4]:[],
    'Sound Line',title(0,d)+(status?' · '+status.percent+'% complete':' · Open'))
  }
  for(const [i,[a,b]] of crossings.entries()){
   const level=r.sea.levels[i]
   if(level)route(ctx,seaPath(a,b),blue,2,[7,4],title(a,b),'Inside Passage · every '+headways[level]+' s · '+fmt(r.sea.riders[i])+' riders')
  }
  for(const service of routesNorth){
   const {from:a,to:b,sea,minutes,times}=service
   if(b<a)continue
   route(ctx,sea?seaPath(a,b):flightRoute(a,b),sea?blue:amber,sea?1.8:1.3,sea?[7,4]:[1,5],
    title(a,b),(sea?'Ferry · '+minutes/60+' h':'Flight · '+minutes+' min')+
    ' · '+times.length*serviceDays(service,s.day).length+' scheduled departures/week from '+towns[a].name)
  }
  g.restore();ctx.pickRoutes=true
 }
 if(on('transport')&&v.scale>=.16)for(const p of towns){
   if(p.town===1||p.town>=8||!ctx.visible(p,560*v.scale))continue
   const xy=([x,z])=>v.project(p.x+x,p.z+z)
   g.save();g.textAlign='center';transit(g,{id:p.town},r,s.seconds,xy);g.restore()
 }
 if(on('energy')&&r.industry.cable)route(ctx,[localToWorld(4,30,-69),localToWorld(6,-56,46)],lemon,2,[8,3],
  'Island cable','Bellhaven connected to the Stillwater grid')
}

function forestWorks(ctx){
 const {s,on,v,dot,pick}=ctx,f=s.longwater
 for(const [work,w] of (f?.works||[]).entries()){
  const cut=isCut(w),removed=w.retired!=null,power=w.type==='power',rail=w.type==='single'||w.type==='double'
  const show=on('forestry')&&(cut||removed||w.trees)||on('conservation')&&w.old||on('opinion')&&w.opposition||
   !removed&&(on('development')||(power?on('energy'):!cut&&w.type!=='estate'&&on('transport')))
  if(!show)continue
  const name=labelOf(w),status=removed?'Retired':w.open?cut?'Harvested':'Open':'Under construction'
  const path=workPath(w)
  const detail=[status,cut?null:(lineLength(path)/1000).toFixed(2)+' km',(w.area/10000).toFixed(2)+' ha',
   fmt(w.trees)+' trees · '+fmt(w.old)+' old growth',w.planted!=null?'Replanted':null,'Opposition '+w.opposition+'%'].filter(Boolean).join(' · ')
  const color=on('opinion')&&w.opposition>=40?rose:w.planted!=null?mint:removed?'#c4b5aa':cut?rose:!w.open?amber:power?lemon:rail?mint:'#f2dbac'
  if(cut){
   const p=w.points[0],size=min(32,max(4,v.scale*32))
   if(!ctx.visible(p,size))continue
   dot(p,color,size);pick(p,name,detail,{work,radius:max(8,size)})
  }else route(ctx,path,color,w.type==='highway'?3:2,!w.open||removed?[5,4]:[],name,detail,{work})
 }
 for(const [i,p] of (f?.projects||[]).entries()){
  if(p.village||!ctx.visible(p,16))continue
  if(on('development')||on('economy')||on('forestry')||on('energy')&&p.use===5){
   const [name,,income]=uses[p.use]
   ctx.ring(p,on('energy')&&p.use===5?lemon:amber,8)
   pick(p,p.name,name+' · $'+income+'k/day · '+p.felled+' trees felled',{placeId:'project-'+i})
  }
 }
}
export function drawLayers(g,v,s,enabled,places){
 const features=[]
 if(!enabled.size||!s.region)return features
 const on=id=>enabled.has(id)
 const visible=(p,pad=0)=>Math.abs(p.x-v.x)*v.scale<=v.w/2+pad&&Math.abs(p.z-v.z)*v.scale<=v.h/2+pad
 const circle=(p,r)=>{g.beginPath();g.arc(...v.project(p.x,p.z),r,0,PI*2)}
 function dot(p,color,r){
  circle(p,r);g.fillStyle=color;g.fill();g.lineWidth=1.4;g.strokeStyle=ink;g.stroke()
 }
 function ring(p,color,r){
  circle(p,r);g.fillStyle=color+'32';g.fill()
  g.lineWidth=3.5;g.strokeStyle=ink+'af';g.stroke()
  g.lineWidth=1.9;g.strokeStyle=color;g.stroke()
 }
 function pick(p,name,detail,extra={}){
  if(visible(p,extra.radius||8))features.push({x:p.x,z:p.z,name,detail,...extra})
 }
 const ctx={g,v,s,on,visible,dot,ring,pick}
 const towns=places.filter(p=>p.kind==='town').sort((a,b)=>a.town-b.town)
 const n=on('population')?populations(s):null
 const fish=on('fisheries')?fishReport(s):null
 const power=on('energy')&&s.housing?powerReport(s):null
 g.save()
 g.lineJoin='round';g.lineCap='round'
 zones(g,v,on)
 if((on('transport')||on('energy'))&&towns.length===11)connections(ctx,towns)
 forestWorks(ctx)
 for(const p of places){
  if(p.kind!=='town'&&p.kind!=='settlement'||p.town===1||!visible(p,60+v.scale*350))continue
  community(ctx,p,n,fish,power)
 }
 g.restore()
 return features
}
