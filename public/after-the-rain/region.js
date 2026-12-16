import {dragX,dragY} from './cameraDrag.js'
import {valuation,valueLayer,assessment,legend} from './landValue.js'
import {portsNorth} from './northernRoutes.js'
import {feedbackButton} from './feedback.js'
import {restoreCoast} from './coastRoad.js'
import {stationDesign} from './stationDesign.js'
import {editStation} from './stationEditor.js'
import {alignmentPicker,footprintSummary} from './forestPolicy.js'
import {regionalQuote,routePoints} from './forestIndustry.js'
import {restoreParking,parkingEffects} from './parking.js'
import {sprawlDemand} from './sprawl.js'
import {restoreExits,highwayQuote} from './interchanges.js'
import {evShare,percent,restoreFleet,setUse} from './fuel.js'
import {roads,defaultRoute,restoreHighways,roadImpact,junctions} from './highways.js'
import {highwayPanel} from './highwayPanel.js'
import {disruption,railPhase,railDays,railColor,railProgress,restoreRail,railTotal,drawFor,workDays,trafficRestricted} from './rail.js'
import {corridors,emptyGrid,restoreGrid} from './streetGrid.js'
import * as river from './millRiver.js'
import {paintPlan,drawPlan,transit} from './cartography.js'
import {cityStops} from './quay.js'
import {valleyStop,dayTrips} from './valley.js'
import {forkTrack,spanSeconds} from './works.js'
import {restoreIndustry} from './industry.js'
import {ports,match,chartPanel,seaChart,restorePassage} from './passage.js'
import {coverage,restored,routeName,busDelay} from './bus.js'
import {newBikes,restoreBikes,bikeShift,network as bikeNetwork} from './bikes.js'
import {settlement,stationAgeFromSeconds,riders} from './growth.js'
import {conflict,detailLimit,detailUsage,preset,restore,townStats} from './plots.js'
// Alderton regional planning model. Money in this module is in nominal game dollars.
const inset=.45,quayAnchor=[408,457]
const northAnchor=cityStops[1].map((v,i)=>quayAnchor[i]+inset*(v-cityStops[0][i]))
export const towns=[
 [ports[0].name,...quayAnchor,0,0,0,'The waterfront district and the southern terminus of the Sound Line. In winter the iron piers take market awnings.'],
 ['North Basin',...northAnchor,0,0,0,'The northern transfer point for proposed valley trains. Rope makers watch the rents across the tracks.'],
 [dayTrips[2],621,202,2860,91,410,'Berry fields, a packing shed and long stretches of detached housing along Route 2. At harvest even the café closes to pick.'],
 [dayTrips[3],863,284,5180,88,590,'Apple orchards and dairy farms meet a growing commuter town at the foot of the pass. One long table at the packhouse seats them all.'],
 [dayTrips[4],815,583,3810,94,520,'A glacier feeds the millrace below Red Bridge. Route 9 crosses the West Fork toward Port Ellis. They call a good downpour city weather.'],
 [dayTrips[5],514,673,7450,84,390,'Port Ellis Regional Airport, island floatplanes and a ferry wharf serve the grain port and market gardens. The first shift meets for toast at the west café.']
]
export const newRegion=()=>({coast:restoreCoast(),stations:Array(6).fill(null),parking:restoreParking(),interchanges:roads.map(()=>null),retired:roads.map(()=>false),reclaimed:Array(6).fill(0),humanEV:restoreFleet(),highways:restoreHighways(),grid:emptyGrid(),industry:restoreIndustry(),sea:restorePassage(),serviceTime:0,lines:[],bikes:newBikes(),plots:Array.from({length:8},()=>[]),age:Array(6).fill(0),works:Array(6).fill(0),life:Array.from({length:8},()=>({})),roads:1,auto:1,rail:[true,true,false,false,false,false],railWork:Array(6).fill(null),railMode:Array(6).fill(0),railHold:Array(6).fill(false),railClock:'days',estates:Array(8).fill(0),demand:0,past:[]})
export function normalizeRegion(s){
 const a=newRegion(),r=s.region||{}
 for(const k of ['roads','auto'])if(Number.isInteger(r[k])&&r[k]>=0&&r[k]<=(k=='auto'?4:2))a[k]=r[k]
 for(let i=2;i<8;i++){
 a.plots[i]=restore(r.plots?.[i])
 if(i>=6)for(const p of a.plots[i]){setUse(p,0);delete p.garage;delete p.stalls;delete p.extraBays;delete p.requiredParking}
 if(i<6&&r.stations?.[i]&&typeof r.stations[i]==='object')a.stations[i]=stationDesign(r.stations[i])
 if(i<6)a.rail[i]=r.rail?.[i]===true
 if(a.rail[i]&&Number.isFinite(r.age?.[i]))a.age[i]=Math.min(1e6,Math.max(0,r.railClock==='days'?r.age[i]:stationAgeFromSeconds(r.age[i])))
 if(i<6&&r.railMode?.[i]===1)a.railMode[i]=1
 if(i<6&&r.railHold?.[i]===true)a.railHold[i]=true
 if(i<6&&[1,2,3].includes(r.works?.[i]))a.works[i]=r.works[i]
 for(let [key,val] of Object.entries(r.life?.[i]||{})){
 if(!/^[A-Za-z][A-Za-z0-9]*$/.test(key))continue
 if(typeof val==='boolean'||Number.isFinite(val))a.life[i][key]=val
 if(key==='memories'&&Array.isArray(val))a.life[i].memories=val.filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&typeof p?.name==='string').slice(-15)
 }
 let n=r.estates?.[i];if(i<6&&Number.isInteger(n)&&n>=0&&n<=3)a.estates[i]=n
 }
 if(Number.isFinite(r.demand))a.demand=Math.min(420,Math.max(r.demand,0))
 if(Array.isArray(r.past))a.past=r.past.filter(x=>Number.isFinite(x)&&x>0).slice(-20)
 a.serviceTime=Number.isFinite(r.serviceTime)?r.serviceTime:0
 a.railWork=restoreRail(a,r.railWork,r.railClock==='days')
 for(let i=0;i<6;i++)if(a.railWork[i]==null)a.railHold[i]=false
 if(r.life?.[0]?.soundWall===true)a.life[0].soundWall=true
 a.coast=restoreCoast(r.coast)
 a.parking=restoreParking(r.parking)
 a.humanEV=restoreFleet(r.humanEV)
 a.highways=restoreHighways(r.highways)
 restoreExits(s,a,r)
 a.grid=restoreGrid(r.grid,a.plots)
 a.lines=restored(r.lines,a.grid)
 a.bikes=restoreBikes(r.bikes,a.grid)
 a.sea=restorePassage(r.sea)
 a.industry=restoreIndustry(r.industry,s.day)
 s.region=a
}
// Append after restoring street edits and before assigning leases. Keep existing
// plot indices stable and honour removals, even when a preferred site opens up.
export function seedWarehouses(s){
 if(s.warehouses)return
 s.warehouses=true
 const {plots,grid}=s.region
 for(const [id,x,sites] of [[4,132,[38,-2]],[5,94,[-40,-2,38]]]){
  const list=plots[id],roads=corridors(id,grid[id])
  const store={...preset(16),w:30,d:24,x,costco:true,customName:dayTrips[id]+' Costco'}
  if(list.some(p=>p.costco)||detailUsage(list,store).projected>detailLimit)continue
  for(const z of sites){
   // Face the nearest cross street with clearance for the sidewalk.
   const p={...store,z,r:z===-2?2:0}
   if(conflict({...p,w:p.w+3,d:p.d+3},roads,list))continue
   list.push(p)
   break
  }
 }
}
// Pay the deposit now and one draw for each completed workday.
export function fundRail(state,i,mode=0){
 const r=state.region
 if(!Number.isInteger(i)||!railDays[i])return 'No rail extension available.'
 if(r.rail[i])return 'Already connected.'
 if(r.railWork[i]!=null)return 'Construction already funded.'
 const cost=towns[i][5]
 if(state.cash<cost)return 'Insufficient funds. Return to the city to earn revenue.'
 state.cash-=cost
 state.scandal+=2
 r.railWork[i]=0
 r.railMode[i]=mode?1:0
 r.railHold[i]=false
 return null
}
// Road number for a car trip between two stops, as marked on the regional map.
export function roadBetween(from,to){
 const town=i=>i<2?0:i,a=town(from),b=town(to)
 if(a!==b&&[3,4,5].includes(a)&&[3,4,5].includes(b))return 9
 return [1,1,2,2,3,1][b||a]
}
export function network(r){
 return {links:r.rail.filter(Boolean).length-2,projects:r.estates.reduce((a,b)=>a+b,0)}
}
export function carShare(s,n,width,list){
 const detached=list.filter(p=>p.style===7).length
 return Math.min(97,Math.max(9,49+roadImpact(s.region,0,list).demand+(s.region.roads-1)*25+2*s.region.auto+(width-5)*7-s.transit*7+detached*1.2+n.projects*2-n.links*3-coverage(s.region.lines,0)-bikeShift(s.region.bikes,0)+parkingEffects(s.region,0).bike))
}
export function market(r,homes,beauty,n){
 // Local supply shifts rents more than homes a long commute away.
 const local=r.plots.reduce((v,_,i)=>v+settlement(r,i).units+settlement(r,i).extra,0)
 const excess=575-local*.4+r.demand-homes-r.estates.reduce((a,x,i)=>a+x*(r.rail[i]?18:8),0)
 const lease=Math.round(Math.max(825,2070+2.5*(beauty-62)+1.78*excess))
 const value=Math.round((lease*273+38000)/100)*100
 const mortgage=Math.round(value*.8*(.05/12)/(1-(1+.05/12)**(-360)))
 return {lease,value,mortgage}
}
export const dollars=n=>n===Infinity?'Unlimited':'$'+Math.round(n).toLocaleString('en-US')
export function housingRows(m,r){
 let a=m.housing,x=a.lease-r.past.at(-1)
 let series=[...r.past,a.lease],lo=Math.min(...series)-4,hi=Math.max(...series)+4
 let plot=series.map((v,i)=>(i*300/(series.length-1||1))+','+(40*(hi-v)/(hi-lo)+2)).join(' ')
 let spark=r.past.length?'<svg class="trend" viewBox="0 0 300 44" aria-label="Rent over the last '+r.past.length+' budget periods"><polyline points="'+plot+'"/></svg>':''
 let row=(a,b)=>'<div class="row">'+a+'<b>'+b+'</b></div>'
 return '<hr><small>Housing · Alderton Quay</small>'+row('Homes on editable sites',m.homes)+row('Market rent estimate',dollars(a.lease)+(Number.isFinite(x)?'  '+(x>0?'+':x<0?'−':'±')+dollars(Math.abs(x)):''))+spark+row('Typical sale',dollars(a.value))+row('Mortgage per month',dollars(a.mortgage))+'<p>Simulated prices. Rent changes each budget period as households arrive and homes open. The loan assumes 20% down, 5% fixed for 30 years, before tax and insurance.</p>'
}
// Districts have separate metre coordinate frames. The network only describes
// connections. Each inset uses a uniform scale with its own scene origin.
function onChart(id,[x,z]){
 const [,u,v]=towns[id]||[null,...ports[id].at]
 const [a,b]=id>=6?[0,0]:id?valleyStop:cityStops[0]
 return [u+inset*(x-a),v+inset*(z-b)]
}
const stationAt=i=>towns[i].slice(1,3)
const berthAt=i=>onChart(i,ports[i].berth)
export function createMap(root,access,commit,leave){
 const q=s=>root.querySelector(s)
 const chartTowns=[...towns,...[6,7].map(i=>[ports[i].name,...ports[i].at])]
 const available=()=>access().tutorial?towns:chartTowns
 let style=0,planning=false,selected=0,removing=false,shields=[],kinds=[0,0],consent=null
 function selectRoad(i,alignment=0){
  style=alignment;selected=i;kinds=[0,0];consent=null;removing=false;planning=true;local=corridor=marine=false
  info();q('aside').scrollTop=0
 }
 let marine=false,local=true,corridor=false,from=0,to=6,frequency=1,source=null
 function pair(a,b){
  from=a;to=a===b?(a>=6?5:6):b
  frequency=access().region.sea.levels[match(from,to)]||1
 }
 // Keep this map's selection, layers, zoom and pan across the forest atlas.
 function forest(mode){
  const scroll=q('aside').scrollTop
  root.close()
  leave(-5,mode,()=>{
   root.showModal()
   info()
   q('aside').scrollTop=scroll
  })
 }
 function fit(){zoom=1;dx=dy=0}
 function seaView(on,dest){
  marine=on;fit();source=null
  const {current}=access(),id=ports[current]?current:current>=8?5:0
  pair(id,dest??(id>=6?5:6))
  info();q('aside').scrollTop=0
 }
 let prices=false,model=null,probe=null
 let chosen=0,zoom=1,dx=0,dy=0,layers=[true,true,true],buses=true,places=true
 root.innerHTML=`<div class="mapStage">
 <canvas id="cartography" aria-label="Regional map"></canvas>
 <div class="mapHeading"><small></small><h2></h2></div>${feedbackButton}<button class="practiceExit" data-act="endlesson" hidden>Exit practice</button><div class="scaleBar"></div><div class="mapKey" hidden>You are here</div>
 <div class="zoomLine"><button data-map="minus" aria-label="Zoom out">−</button><button data-map="fit" aria-label="Fit map">⌖</button><button data-map="plus" aria-label="Zoom in">+</button></div></div>
 <aside id="regionInfo"><button class="dismiss" aria-label="Close regional map" data-map="exit">×</button>
 <button class="action" data-map="atlas">← World atlas</button><div class="tabs"><button data-map="local">Local</button><button data-map="network">Region</button><button data-map="river">Mill River</button></div>
 <div id="destinations"></div>
 <div class="layers"><button data-map="layer0"></button><button data-map="layer1"></button><button data-map="layer2">Rail</button></div>
 <button class="action" data-map="highways">Build highways</button>
 <button class="primary" data-map="passage">Inside Passage</button><button class="action" data-map="buses">Draw bus routes</button>
 <div id="placeInfo"></div><div id="policies"></div><button data-map="exit" class="action">Close map</button></aside>`
 const c=q('canvas'),g=c.getContext('2d'),plans=new Map()
 function plan(i){
  const id=i===1?0:i
  if(!plans.has(id))plans.set(id,paintPlan(access().planFor(id)))
  return plans.get(id)
 }
 let points=[],labels=[],insets=[],w,h,s,ox,oy
 const scaled=(x,y)=>[ox+x*s,oy+y*s]
 function frame([left,top,right,bottom]){
  const margin=w<540?12:24,head=h<480?55:90,foot=h<480?48:78
  s=Math.min((w-margin*2)/(right-left),Math.max(50,h-head-foot)/(bottom-top))*zoom
  const limit=(v,a)=>Math.max(-a,Math.min(a,v))
  dx=limit(dx,(right-left)*s*.5);dy=limit(dy,(bottom-top)*s*.5)
  ox=w/2-(left+right)*s/2+dx;oy=(h+head-foot)/2-(top+bottom)*s/2+dy
 }
 function dot(x,y,r,color){
  g.fillStyle=color;g.strokeStyle='#10242f';g.lineWidth=2
  g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()
 }
 function detail(p){
  const {region,current,pos,seconds}=access()
  frame(p.bounds)
  const xy=([x,z])=>scaled(x,z)
  const [l,t,r,b]=p.bounds
  g.save();g.beginPath();g.rect(...scaled(l,t),(r-l)*s,(b-t)*s);g.clip()
  drawPlan(g,p,ox,oy,s)
  if(prices&&model)valueLayer(g,model,p.bounds,xy,s)
  transit(g,p,region,seconds,xy,layers[2],buses)
  g.restore()
  scaleBar()
  const occupied=[],here=p.id===current
  if(here)occupied.push([...xy([pos.x,pos.z]),11,11])
  function label({name,x,z},priority=false,index){
   const [u,v]=scaled(x,z)
   if(u<0||v<0||u>w||v>h||occupied.some(([X,Y,W,H])=>Math.abs(u-X)<W+4&&Math.abs(v-Y)<H+4))return
   g.font=(priority?'bold ':'')+(w<540?11:13)+'px Arial'
   if(g.measureText(name).width>w-26){
    const chars=Array.from(name).slice(0,80)
    while(chars.length&&g.measureText(chars.join('')+'…').width>w-26)chars.pop()
    name=chars.join('')+'…'
   }
   const half=g.measureText(name).width/2+6
   for(const offset of [-19,20]){
    const a=Math.max(half+5,Math.min(w-half-5,u)),b=v+offset
    if(b<12||b>h-12||b<(w<540?60:96)&&a-half<245||b>h-65&&a+half>w-166)continue
    if(occupied.some(([X,Y,W,H])=>Math.abs(a-X)<half+W+4&&Math.abs(b-Y)<H+12))continue
    occupied.push([a,b,half,10],[u,v,4,4])
    if(index!=null){labels[index]=[a,b,half];points[index]=[u,v]}
    g.fillStyle='#0d2028e8';g.fillRect(a-half,b-10,half*2,20)
    g.fillStyle=priority?'#ffdf9d':'#fff6dc';g.fillText(name,a,b+4)
    if(index==null)dot(u,v,3,priority?'#ffdf9d':'#fff6dc')
    return
   }
  }
  if(!p.id)cityStops.forEach(([x,z],i)=>label({name:towns[i][0],x,z},true,i))
  if(places&&!prices){
   const major=m=>m.custom||m.station||/station$|East road|Cedar walk|Coach stop|Regional|Ferry landing|West Fork Bridge|Hydro|Shipyard|Light$|Red Bridge|Supermarket|Grocery store/.test(m.name)
   for(const m of p.marks.filter(major))label(m,true)
   for(const m of p.marks.filter(m=>!major(m))){
    if(!p.id&&zoom<1.55&&!['Salt Market','Ferry Green','Terminal Yard','Rainier Books','Montane','Old Exchange','Eastbank · 9'].includes(m.name))continue
    label(m)
   }
  }
  if(prices&&probe){
   const [x,y]=scaled(...probe)
   dot(x,y,6,'#101d26');g.strokeStyle='#fff';g.stroke()
  }
  if(here){
   const [x,y]=scaled(pos.x,pos.z)
   dot(x,y,11,'#6cceff66');dot(x,y,6,'#69caff');g.strokeStyle='white';g.stroke()
  }
 }
 function scaleBar(){
  const metre=[1,2,5,10,20,50,100,200,500].filter(m=>m*s<=Math.min(110,w*.29)).at(-1)||1
  q('.scaleBar').style.width=metre*s+'px';q('.scaleBar').textContent=metre+' m'
 }
 function riverView(){
  // Chainage grows south from the Quay. The far district faces back
  // along the same track, as in the game's streamed scenery.
  const route=plan(-1),city=plan(0),still=plan(4)
  const end=river.frame(0,0,river.length)[1]+valleyStop[1]
  frame([-420,city.bounds[1],420,end-still.bounds[1]])
  drawPlan(g,route,ox,oy,s)
  drawPlan(g,city,ox,oy,s)
  g.save();g.translate(...scaled(0,end));g.rotate(Math.PI);drawPlan(g,still,0,0,s);g.restore()
  function path(fn,color,width,dash=[]){
   g.beginPath()
   for(let d=0;d<=river.length;d+=6)g.lineTo(...scaled(...river.frame(0,fn(d),d)))
   g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([])
  }
  path(river.center,'#eaba74',Math.max(1.5,s*6))
  const {region}=access(),open=region.rail[4],funded=region.railWork[4]!=null
  path(river.track,open?'#89e8d2':funded?railColor:'#eee9ce',Math.max(1.5,s*3),open?[]:funded?[10,4]:[4,4])
  g.font=(w<540?'11':'13')+'px Arial'
  let last=-100
  for(const [d,name] of river.districts){
   const stop=!d||name===towns[4][0],at=stop&&d?river.length:d
   const [x,y]=scaled(...river.frame(0,stop?river.track(at):river.center(at),at))
   if(y<16||y>h-18||!stop&&y-last<25)continue
   const side=at>0&&at<river.length&&at<river.length*.5?-1:1
   const half=g.measureText(name).width/2+6
   const lx=Math.max(half+6,Math.min(w-half-6,x+side*(Math.min(w*.17,Math.max(20,100*s))+half)))
   if(lx-half<215&&y<(w<540?57:94))continue
   g.beginPath();g.moveTo(x,y);g.lineTo(lx,y);g.strokeStyle='#b8c4c7';g.lineWidth=1;g.stroke()
   dot(x,y,stop?5:3,stop?'#ffdf9d':'#f4eedb')
   g.fillStyle='#10212bf2';g.fillRect(lx-half,y-10,2*half,20)
   g.fillStyle=stop?'#ffdf9d':'#ffffff';g.fillText(name,lx,y+4)
   if(stop){const i=at?4:0;points[i]=[x,y];labels[i]=[lx,y,half]}
   last=y
  }
  scaleBar()
 }
 function networkView(){
  const {region:r,seconds}=access()
  frame(marine?[105,255,645,760]:[100,105,985,765])
  shields=[]
  let selectedExits=[]
  function connect(a,b,color,width,dash=false){
   const [x,y]=scaled(...a),[u,v]=scaled(...b)
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
   g.strokeStyle='#101f26';g.lineWidth=width+3;g.setLineDash(dash?[5,5]:[]);g.stroke()
   g.strokeStyle=color;g.lineWidth=width;g.stroke();g.setLineDash([])
  }
  // Preserve bends when projecting a survey onto the schematic. The two
  // ends stay attached to the actual stations or selected interchanges.
  function crossing(link,a,b,preview=false){
   const f=access().state?.longwater
   const w=f?.works?.find(q=>q.link===link&&q.retired==null)
   const ps=w?.points||(preview&&f?routePoints(f,link,style):null)
   if(!ps||ps.length<3)return [a,b]
   const p=ps[0],q=ps.at(-1),dx=q.x-p.x,dz=q.z-p.z,k=dx*dx+dz*dz
   if(!k)return [a,b]
   return ps.map(v=>{
    const u=((v.x-p.x)*dx+(v.z-p.z)*dz)/k,t=((v.z-p.z)*dx-(v.x-p.x)*dz)/k
    return [a[0]+u*(b[0]-a[0])-t*(b[1]-a[1]),a[1]+u*(b[1]-a[1])+t*(b[0]-a[0])]
   })
  }
  if(!marine&&(planning||layers[0]))for(const [i,{a,b,number,bypass}] of roads.entries()){
   const age=r.highways[i],active=planning&&selected===i
   if(bypass&&age==null&&!planning)continue
   const preview=active&&age==null?highwayQuote(access().state,i,kinds,access().coords):null
   const [start,end]=(preview?.pair||junctions(r,i)).map(({x,z},k)=>onChart(k?b:a,[x,z]))
   if(active)selectedExits=[start,end]
   const path=crossing('h'+i,start,end,active)
   if(active)for(let j=1;j<path.length;j++)connect(path[j-1],path[j],'#67bdff',10)
   for(let j=1;j<path.length;j++)connect(path[j-1],path[j],age==null?'#dca765':age<0?'#ff853e':'#fff6de',age==null?3:6,age<0||bypass&&age==null)
   const mid=path.length===2?[(start[0]+end[0])/2,(start[1]+end[1])/2]:path[Math.floor(path.length/2)]
   shields.push({number,i,x:ox+s*mid[0],y:oy+s*mid[1]})
  }
  for(const i of available().keys()){
   if(i===1||marine&&!ports[i])continue
   const p=plan(i),[x,y]=scaled(...onChart(i,[0,0])),k=s*inset
   const [l,t,r,b]=p.bounds
   g.save();g.strokeStyle='#a0c6bd66';g.lineWidth=1
   insets.push({i,left:x+l*k,top:y+t*k,right:x+r*k,bottom:y+b*k})
   g.strokeRect(x+l*k,y+t*k,(r-l)*k,(b-t)*k)
   drawPlan(g,p,x,y,k)
   if(!marine&&layers[1]){
    g.fillStyle='#ec975b'
    for(const h of p.houses){
     g.save();g.translate(x+h.x*k,y+h.z*k);g.rotate(-h.angle)
     g.fillRect(-h.w*k/2,-h.d*k/2,h.w*k,h.d*k);g.restore()
    }
   }
   g.restore()
  }
  if(!marine&&!planning&&layers[2]){
   for(let i=1;i<6;i++){
    const built=r.rail[i],funded=r.railWork[i]!=null
    const line=crossing('r'+i,stationAt(i<=1||i>3?0:1),stationAt(i),i>1&&chosen===i&&!built&&!funded)
    for(let j=1;j<line.length;j++)connect(line[j-1],line[j],built?'#89e8d2':funded?railColor:'#badbd0',built||funded?3:1.7,!built)
   }
   if(Number.isFinite(r.life[4].viaduct)){
    const building=seconds-r.life[4].viaduct<spanSeconds
    connect(onChart(4,[forkTrack.to,forkTrack.z]),stationAt(5),building?railColor:'#89e8d2',3,building)
   }
  }
  if(!access().tutorial){
   g.save();g.translate(ox,oy);g.scale(s,s)
   seaChart(g,s,r,marine?match(from,to):-1,berthAt);g.restore()
  }
  if(!access().tutorial&&!marine&&!planning){
   const [x,y]=scaled(272,176)
   const label='Longwater forest'
   g.font='bold 13px Arial'
   const half=g.measureText(label).width/2+9,u=Math.max(half+5,x)
   g.fillStyle='#204f44';g.fillRect(u-half,y-15,half*2,30)
   g.fillStyle='#d0f1cd';g.fillText(label,u,y+4)
   insets.unshift({i:-5,left:u-half,right:u+half,top:y-16,bottom:y+16})
  }
  for(const {number,i,x,y} of shields){
   const active=planning&&selected===i
   dot(x,y,planning?13:9,active?'#2477a8':'#77532f');g.font='bold 12px Arial';g.fillStyle='#fff0d0';g.fillText(number,x,y+4)
  }
  for(const i of available().keys()){
   if(marine&&!ports[i])continue
   let [x,y]=scaled(...(marine||i>=6?berthAt(i):stationAt(i)))
   points[i]=[x,y]
   const active=planning?i===roads[selected].a||i===roads[selected].b:marine?i===from||i===to:chosen===i
   if(!planning||!active)dot(x,y,active?7:5,active?'#ffdf9d':r.rail[i]?'#a9f4e6':'#f4f0db')
   if(x<0||x>w||y<0||y>h)continue
   g.font=(active?'bold ':'')+(w<540?12:15)+'px Arial'
   const name=chartTowns[i][0],half=g.measureText(name).width/2+6
   let lx=Math.min(w-half-5,Math.max(x,half+5)),ly=y+(i===0||i===4||i===5||i===7?21:-21)
   if(i===7&&s<.8)lx=Math.max(half+6,lx-18)
   if(i===0&&s<.7)lx=Math.min(w-half-5,lx+24)
   labels[i]=[lx,ly,half]
   g.fillStyle='#0e1b20ef';g.fillRect(lx-half,ly-11,half*2,22)
   g.fillStyle=active?'#ffde9c':'#f6efe4';g.fillText(name,lx,ly+5)
  }
  for(const point of selectedExits)dot(...scaled(...point),7,'#2477a8')
  q('.scaleBar').style.width='auto';q('.scaleBar').textContent='Schematic routes'
 }
 function draw(){
  if(!root.open)return
  const dpr=Math.min(2,window.devicePixelRatio||1);w=c.clientWidth;h=c.clientHeight
  if(!w||!h)return
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
  g.setTransform(dpr,0,0,dpr,0,0)
  g.fillStyle='#142b35';g.fillRect(0,0,w,h)
  g.fillStyle='#91bcbd27'
  for(let x=0;x<w;x+=22)for(let y=0;y<h;y+=22)g.fillRect(x,y,1.2,1.2)
  g.lineCap=g.lineJoin='round';g.textAlign='center'
  points=[];labels=[];insets=[]
  if(corridor&&!marine)riverView()
  else if(local&&!marine)detail(plan(chosen))
  else networkView()
 }
 function info(){
 q('[data-map=atlas]').hidden=access().tutorial
 q('.practiceExit').hidden=!access().tutorial
 root.classList.toggle('maritime',marine)
 const {state,coords,current,tutorial}=access()
 const shortcuts=q('#destinations')
 shortcuts.hidden=planning||marine||corridor||tutorial
 const district=chosen===1?0:chosen
 model=null
 if(!shortcuts.hidden){
  const options=chartTowns.map((t,i)=>[i,t[0]]).concat(portsNorth.map(p=>[p.id,p.name]))
  shortcuts.innerHTML='<small>Viewing from '+(portsNorth.find(p=>p.id===state.north?.at)?.name||chartTowns[current][0])+'</small><div class="jumpRow"><select id="mapGo" aria-label="Explore destination">'+options.map(([i,name])=>'<option value="'+i+'" '+(i===chosen?'selected':'')+'>'+name+'</option>').join('')+'</select><button data-map="jump">Go now</button></div>'+
   '<div class="jumpRow"><button data-map="values" aria-pressed="'+prices+'">Land values</button><button data-map="longwater">Explore forest</button></div>'
  if(prices){
   model=valuation(state,district,coords)
   shortcuts.innerHTML+='<div class="valueLegend">'+legend+'</div><div id="mapValue">'+(probe?assessment(model,...probe):'Tap the map for a price per m².')+'</div><p>Daily land tax is 0.2% of assessed parcel value. Parks and civic sites are exempt. Prices change with development and transit.</p>'
  }
 }
 const title=planning?'Highways':marine?(source===null?'Inside Passage':'Choose destination'):corridor?'Mill River':local?chosen<2?'Alderton':chartTowns[chosen][0]:'Alderton Sound'
 q('.mapHeading small').textContent=(corridor&&!marine?'Quay – Stillwater  /  2.4 km':local&&!marine?'Local map  /  ↑ North':'Regional network')+'  /  '+access().year
 q('.mapHeading h2').textContent=title
 q('.mapKey').hidden=marine||!local||(chosen===1?0:chosen)!==access().current
 c.setAttribute('aria-label',title+(local&&!marine?' street map':' route map'))
 q('[data-map=highways]').style.display=planning||marine||access().tutorial?'none':''
 q('[data-map=river]').style.display=access().tutorial?'none':''
 for(const id of ['local','network','river']){
  const a=q('[data-map='+id+']'),on=!marine&&id===(corridor?'river':local?'local':'network')
  a.classList.toggle('active',on);a.setAttribute('aria-pressed',on)
 }
 const names=local?['Buses','Places','Rail']:['Highways','Sprawl','Rail']
 names.forEach((name,i)=>{
  const button=q('[data-map=layer'+i+']')
  button.textContent=name;button.setAttribute('aria-pressed',local&&i<2?(i?places:buses):layers[i])
 })
 q('[data-map=passage]').textContent=marine?'Return to map':'Inside Passage · Ferries'
 q('[data-map=passage]').style.display=planning||access().tutorial?'none':''
 q('[data-map=buses]').style.display=planning||marine||corridor||chosen>=6||access().tutorial?'none':''
 q('.layers').style.display=planning||marine||corridor?'none':''
 for(const i of [0,2])q('[data-map=layer'+i+']').style.display=local&&chosen>=6?'none':''
 q('#policies').style.display=planning||marine||chosen>=6?'none':''
 if(planning){
  q('#placeInfo').innerHTML=highwayPanel(access(),selected,towns,removing,kinds,consent,style)
  draw();return
 }
 if(marine){q('#placeInfo').innerHTML=chartPanel(access(),from,to,frequency);draw();return}
 if(corridor){
  q('#policies').style.display='none'
  q('#placeInfo').innerHTML='<small>Route 3 · Mill River</small><h2>Alderton Quay to Stillwater</h2><p>This map follows the route south from Alderton. Stillwater is rotated 180° from its local map.</p><p>Gold marks the road. '+(access().region.rail[4]?'Teal marks the open rail line.':access().region.railWork[4]!=null?'Amber marks the line under construction.':'The dotted line shows proposed rail.')+'</p><button class="action" data-map="quay">Alderton Quay map</button><button class="action" data-map="still">Stillwater map</button>'
  draw();return
 }
 const {region:r,cash,metrics:m}=access(),[name,x,y,pop,share,cost,desc]=chartTowns[chosen],i=chosen
 const row=(a,b)=>'<div class="row">'+a+'<b>'+b+'</b></div>'
 let rural=i>1,n=r.estates[i],car=rural?Math.min(99,share+roadImpact(r,i).demand+sprawlDemand(r,i)+parkingEffects(r,i).bike-coverage(r.lines,i)-bikeShift(r.bikes,i)+2*n+(r.roads-1)*3-(r.rail[i]?34:0)-settlement(r,i).shift):Math.round(m.driving)
 let html='<small>Municipal funds &nbsp; '+dollars(cash*1000)+'</small><select id="town" aria-label="Town" class="full">'+available().map(([name],k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+name+'</option>').join('')+'</select><p>'+(desc||ports[i].detail)+'</p>'
 if(chosen>=6){
  q('#placeInfo').innerHTML=html+row('Village population',(m.populations?.[i]??(ports[i].pop+settlement(r,i).people)).toLocaleString())+row('Local projects',r.plots[i].length)
  draw();return
 }
 html+=row(rural?'Town population':'District population',(rural?m.populations?.[i]??(pop+settlement(r,i).people-Math.round((m.vacancies?.[i]||0)*2.3)):m.population).toLocaleString())+row('Trips by car',car+'%')
 if(rural&&r.plots[i].length)html+=row('Local projects',r.plots[i].length)+row('Homes added locally',townStats(r.plots[i]).homes)
 if(rural)html+=row('Detached homes',(Math.round(pop*.39)+n*42+townStats(r.plots[i]).houses).toLocaleString())+row('Farmland converted',n*7+' ha')
 const work=railProgress(r,i)
 html+=row('Rail',work?'Under construction':!r.rail[i]?'Proposed':rural?'Open · '+(i<=3?'North Basin':'Quay'):'Sound Line')
 if(rural){
  const design=r.stations[i]
  html+='<button class="stationCard" data-map="designStation"><span><small>Sound Line · '+(work?'Building':r.rail[i]?'Open':'Proposed')+'</small><b>'+
   (design?.name||name+' station')+'</b></span><span>'+(design||work||r.rail[i]?'Edit':'Design')+' station ›</span></button>'
 }
 if(work){
  html+=row(work.label,work.percent+'%')+'<progress aria-label="Rail construction" value="'+work.percent+'" max="100"></progress>'+
   row('Construction',work.open?'Main Street kept open':'Shoulder closure')+row('Daily draw','$'+work.draw+'k')+
   (work.held?'<p role="alert"><strong>Work paused.</strong> The treasury could not cover the $'+work.draw+'k draw at midnight. Work resumes after a midnight with enough funds.</p>':
   '<p>About '+work.time+' left. Close the map '+(access().speed===0?'and resume the city clock ':'')+'to continue work.</p>')
 }
 if(rural&&r.rail[i])html+=row('Daily riders',(r.life[i].riders||riders(r,i,m.populations?.[i]??pop+settlement(r,i).people)).toLocaleString())+row('Station quarter',settlement(r,i).units+' homes')
 if(rural&&!r.rail[i]){
  const penalty=disruption(r,i)
  if(penalty&&!trafficRestricted(r,i)){
   html+=row('Satisfaction','−'+penalty+' points')+'<p>Works stay behind the curb. Cars and buses run at normal speed. A stop near a shop reduces lost sales to 5%.</p>'
  }else if(penalty){
   const delayed=r.lines.filter(l=>l.id===i&&busDelay(l)).map(l=>routeName(l)+' +'+busDelay(l)+' s')
   html+=row('Satisfaction','−'+penalty+' points')+(delayed.length?'<p>Extra time per bus cycle · '+delayed.join(', ')+'</p>':'')+
    '<p>Main Street is slow. '+(r.life[i].filtered?'Willow Lane is protected from through traffic.':'Filter Willow Lane in Town projects to reduce the impact.')+' A bus stop near a shop limits lost sales. Restrictions end at testing.</p>'
  }else if(railPhase(r,i)===3)html+='<p>Main Street is clear. Passenger service follows testing.</p>'
  else if(work?.open)html+='<p>Cars and buses keep their normal speeds during construction. Shops still lose some trade until testing.</p>'
  else html+='<p>During foundation and track work, expect slower buses and cars on Main Street, less trade near the station and a temporary dip in satisfaction.</p>'
 }
 html+=row('Bus lines',r.lines.filter(l=>l.id===(i===1?0:i)).length)
 {const b=bikeNetwork(r.bikes,i===1?0:i);if(b.metres||b.docks)html+=row('Bike lanes · docks',b.metres+' m · '+b.docks)}
 if(i===5&&current<8&&!tutorial)html+='<button class="action" data-map="airport">Port Ellis Airport</button>'
 if(i===4&&Number.isFinite(r.life[4].viaduct))html+=row('West Fork rail',access().seconds-r.life[4].viaduct>=spanSeconds?'Open':'Under construction')
 if(rural&&!r.rail[i]&&!work){
  const draw=drawFor(i),open=drawFor(i,1),days=railDays[i]
  const survey=access().tutorial?{html:'',premium:0}:alignmentPicker(access().state,'r'+i,style)
  html+=survey.html
  html+='<p>Rail to '+towns[i<=3?1:0][0]+' takes about '+days+' days. Pay a $'+(cost+survey.premium)+'k deposit now, then $'+draw+'k each midnight until testing ends. Work pauses whenever the treasury cannot cover a day.</p>'+
   row('Shoulder closure',dollars((cost+survey.premium+railTotal(i))*1000)+' · '+days+' days')+row('Keep Main Street open',dollars((cost+survey.premium+railTotal(i,1))*1000)+' · '+workDays(i,1)+' days')+
   '<p>Keeping Main Street open costs $'+open+'k a day. Cars and buses keep their normal speeds, shops lose less trade and the satisfaction penalty is halved.</p>'+
   '<button class="primary" data-map="rail">Fund rail · shoulder closure</button><button class="action" data-map="railOpen">Fund rail · keep Main Street open</button>'
 }
 if(rural&&n<3&&access().state?.longwater)html+='<details><summary>Willow Lane · Forest impact</summary>'+footprintSummary(regionalQuote(access().state,'e'+i+n))+'</details>'
 if(rural&&n<3)html+='<button class="action" data-map="estate">Build 42 detached homes · $135k</button>'
 if(current>=8)html+='<button class="primary" data-map="north">Northern departures</button>'
 else if(current>=6)html+='<button class="primary" data-map="passage">Plan a return by sea or air</button>'
 else if(rural)html+='<button class="primary" data-map="visit">'+(access().current===i?'Explore town':'Travel to '+name)+'</button>'
 else html+='<button class="primary" data-map="visit">Walk at this station</button>'
 q('#placeInfo').innerHTML=html+'<div role="status" id="mapStatus"></div>'
 q('#policies').innerHTML='<hr><small>Regional transport</small><label>Land use<select aria-label="Land use" id="roads">'+['Transit first','Mixed access','Car dependent'].map((l,k)=>'<option '+(r.roads===k?'selected':'')+' value="'+k+'">'+l+'</option>').join('')+'</select></label><label>Autonomous cars<select id="auto" aria-label="Autonomous cars">'+[0,25,50,75,100].map((l,k)=>'<option value="'+k+'" '+(k===r.auto?'selected':'')+'>'+l+'%</option>').join('')+'</select></label>'+row('Human drivers',(100-r.auto*25)+'%')+row('Local EVs · gas cars',percent(evShare(r,i))+' · '+percent(100-evShare(r,i)))+row('District car trips',Math.round(m.driving)+'%')+row('District rent',dollars(m.housing.lease)+'/mo')+'<p>Policy changes apply immediately. Every autonomous car is electric. Look for the roof sensors. More chargers encourage human drivers to choose EVs. More gas stations favor gas cars. The local mix shifts over several weeks. Teal lines are open. Amber means construction. Pale dotted lines are proposals. Select a town to fund a connection or build homes.</p>'
 draw()
 }
 function change(id,value){
 let result=commit(id,value,style)
 if(id==='rail'||id==='railOpen'||id==='estate'){plans.delete(value);if(value===4)plans.delete(-1)}
 info();q('#mapStatus').textContent=result
 }
 root.onchange=e=>{
 let id=e.target.id,v=+e.target.value
 if(marine){
  source=null
  if(id==='origin')pair(v,v===to?from:to)
  if(id==='port')pair(from,v)
  if(id==='frequency')frequency=v
  info();return
 }
 if(id==='alignment'){style=v;consent=null;info();return}
 if(id==='highwayRoute'&&planning)return selectRoad(v)
 if(planning&&(id==='exit0'||id==='exit1')){
  kinds[+id.at(-1)]=v;consent=null;info();return
 }
 if(id==='mapGo'&&v>=8)return
 if(id==='town'||id==='mapGo'){chosen=v;style=0;probe=null;fit();info()}
 else if(['roads','auto'].includes(id))change(id,v)
 }
 const magnify=k=>{let before=zoom;zoom=Math.min(corridor?12:5,Math.max(1,zoom*k));dx*=zoom/before;dy*=zoom/before;draw()}
 root.onclick=e=>{
 let b=e.target.closest('[data-map]');if(!b)return
 let id=b.dataset.map
 if(id==='atlas'&&!access().tutorial){root.close();leave(-7,chosen);return}
 if(id==='jump'&&!access().tutorial){
  const dest=+q('#mapGo').value
  root.close();leave(-6,dest);return
 }
 if(id==='values'){
  prices=!prices;local=true;probe=null;fit();info();return
 }
 if(['local','network','river','passage','highways'].includes(id)){prices=false;probe=null}
 if(id==='designStation'){
  const i=chosen,{region,previewStation}=access()
  editStation(towns,i,region.stations,previewStation,design=>{
   const status=commit('stationDesign',i,design)
   plans.delete(i);info()
   q('#mapStatus').textContent=status
   q('[data-map=designStation]').focus({preventScroll:true})
  })
  return
 }
 if(id==='highways'&&!planning&&!access().tutorial){
  fit();return selectRoad(defaultRoute(chosen))
 }
 if(planning&&id==='reviewHighway'){
  consent=highwayQuote(access().state,selected,kinds,access().coords)?.consent
  info();return
 }
 if(planning&&id==='declineHighway'){kinds=[0,0];consent=null;info();return}
 if(planning&&['undoHighway','keepHighway'].includes(id)){removing=id==='undoHighway';info();return}
 if(planning&&['fundHighway','removeHighway'].includes(id)){
  if(id==='removeHighway'&&!removing)return
  const input=id==='fundHighway'&&kinds.some(Boolean)?{index:selected,kinds,consent}:selected
  if(id==='removeHighway')kinds=[0,0]
  removing=false;consent=null;plans.clear();change(id,input);q('aside').scrollTop=0
  return
 }
 if(id==='quay'||id==='still'){chosen=id==='still'?4:0;id='local'}
 if(['local','network','river'].includes(id)){planning=false;local=id==='local';corridor=id==='river';return seaView(false)}
 if(id==='passage')return seaView(!marine,chosen>=6?chosen:undefined)
 if(id==='homePort')return seaView(true)
 if(id==='service'||id==='retire'){
  change('marine',{from,to,level:id==='retire'?0:frequency})
  q('aside').scrollTop=0;return
 }
 if(['sail','air','airHome','wharf','pier','spruceBoat'].includes(id)){
  root.close();leave(-3,{op:id,from,to:id==='airHome'?5:to});return
 }
 if(id==='surveyLine')return forest({link:planning?'h'+selected:'r'+chosen,style})
 if(id==='longwater')return forest()
 if(id==='north'){root.close();leave(-8);return}
 if(id==='airport'){root.close();leave(-4);return}
 if(id==='buses'){root.close();leave(-2,chosen===1?0:chosen);return}
 if(id==='exit'||id==='visit'){root.close();leave(id==='visit'?chosen:-1);return}
 if(id.startsWith('layer')){
  const l=+id.slice(-1)
  if(local&&l===0)buses=!buses
  else if(local&&l===1)places=!places
  else layers[l]=!layers[l]
  info()
 }
 if(id==='fit'){zoom=1;dx=dy=0;draw()}
 if(id==='plus'||id==='minus')magnify(id==='plus'?1.35:1/1.35)
 if(id==='rail'||id==='railOpen'||id==='estate')change(id,chosen)
 }
 let pan=new Map(),pinch=0
 c.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))}
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);pan.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0});pinch=0}
 c.onpointermove=e=>{
 let p=pan.get(e.pointerId);if(!p)return
 let a=e.clientX-p.x,b=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.travel+=Math.abs(a)+Math.abs(b)
 if(pan.size===2){let [u,v]=[...pan.values()],d=Math.hypot(u.x-v.x,u.y-v.y);u.travel=v.travel=20;if(pinch)magnify(d/pinch);pinch=d;return}
 dx+=dragX(a);dy+=dragY(b);draw()
 }
 c.onpointerup=e=>{
 let v=pan.get(e.pointerId);pan.delete(e.pointerId)
 if(v&&v.travel<9){
 let box=c.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top
 if(planning){
  const shield=shields.find(p=>Math.hypot(p.x-x,p.y-y)<18)
  if(shield)selectRoad(shield.i)
  return
 }
 if(prices&&model&&local&&!marine&&!corridor){
  probe=[(x-ox)/s,(y-oy)/s]
  q('#mapValue').innerHTML=assessment(model,...probe)
  draw();return
 }
 let i=points.findIndex(p=>p&&Math.hypot(p[0]-x,p[1]-y)<12)
 if(i<0)i=labels.findIndex(label=>label&&Math.abs(label[0]-x)<label[2]&&Math.abs(label[1]-y)<13)
 if(i<0)i=insets.find(p=>x>=p.left&&x<=p.right&&y>=p.top&&y<=p.bottom)?.i??-1
 if(i===-5)return forest()
 if(i>=0){
  if(marine){
   if(source===null){source=i;pair(i,i===to?from:to)}
   else{pair(source,i);source=null}
  }else {chosen=i;style=0;if(!local){local=true;corridor=false;fit()}}
  info();q('aside').scrollTop=0
 }
 }
 }
 c.onlostpointercapture=c.onpointercancel=e=>pan.delete(e.pointerId)
 root.oncancel=e=>{e.preventDefault();root.close();leave(-1)}
 root.onclose=()=>{if(!root.open)plans.clear()}
 new ResizeObserver(draw).observe(c)
 return (i,sea=false,highways=false,survey=null,view='local')=>{
  prices=view==='values';probe=null
  plans.clear();style=survey?.style||0;chosen=i;local=view!=='network'||access().tutorial;corridor=planning=false;root.showModal()
  if(highways&&!access().tutorial){fit();return selectRoad(survey?+survey.link[1]:defaultRoute(i),style)}
  seaView(sea,view==='ferries'?i:undefined)
 }
}
