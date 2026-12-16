// Island centres are layout anchors on the schematic. Landing coordinates
// are always projected from the district berth, in metres.
export const ports={
 0:{name:'Alderton Quay',berth:[-101,-41],hall:-82,water:-1.45,pop:0,detail:'West Promenade · downtown and Sound Line transfers · Meet under the clock'},
 5:{name:'Port Ellis',berth:[-119.6,-21],hall:-89,water:-.33,pop:0,detail:'Grain port · floatplane connections to both islands · Salt pans under cover in the rain'},
 6:{name:'Bellhaven',at:[217,339],berth:[-83,0],hall:-63,water:-1.1,pop:564,detail:'A fishing village built around a cedar cannery and a sheltered boat basin. On launch days the whole village comes down to the rail.'},
 7:{name:'Spruce Narrows',at:[248,531],berth:[-83,0],hall:-63,water:-1.1,pop:219,detail:'An old light station, a general store and cabins along a spruce trail. Winter reading at Spruce Books. No cruise landings.'}
}
export const harbors=[0,5,6,7]
export const crossings=[
 [0,6,155,[[311,415],[168,414],[148,395],[148,339]]],
 [0,7,105,[[316,427],[235,427],[219,445],[195,531]]],
 [0,5,195,[[353,448],[353,586],[398,654]]],
 [5,6,210,[[366,624],[202,605],[150,552],[130,432],[130,339]]],
 [5,7,125,[[349,610],[244,602],[220,575],[190,531]]],
 [6,7,95,[[148,339],[148,405],[204,443],[185,531]]]
]
export const plans=['Cedar shed','Steel lantern','Folded roof']
export const paints=['Spruce green','Oxide red','Fog white','Deep blue']
export const rooms=['Open shelter','Heated hall','Coffee counter']
export const headways=[0,120,80,48]
const defaultHall=id=>({roof:id===0?1:0,color:id===7?1:id===5?3:0,room:id===0?1:0,bays:id===7?2:3,lights:1})
export const edges=id=>crossings.flatMap(([a,b],i)=>a===id||b===id?[i]:[])
export const other=(i,id)=>crossings[i][0]===id?crossings[i][1]:crossings[i][0]
export const match=(a,b)=>edges(a).find(i=>other(i,a)===b)
const choice=(v,max,d=0,min=0)=>Number.isInteger(v)&&v>=min&&v<=max?v:d
export function restorePassage(s){
 const halls={}
 for(let id of harbors){
  const h=s?.halls?.[id]||defaultHall(id)
  halls[id]={roof:choice(h.roof,2),color:choice(h.color,3),room:choice(h.room,2),bays:choice(h.bays,5,3,2),lights:choice(h.lights,1,1)}
 }
 return {halls,reverse:crossings.map((_,i)=>s?.reverse?.[i]===true),clock:Number.isFinite(s?.clock)&&s.clock>=0?s.clock:0,
  levels:crossings.map((_,i)=>choice(s?.levels?.[i],3,i===3?1:0)),
  opened:crossings.map((_,i)=>Number.isFinite(s?.opened?.[i])&&s.opened[i]>=0&&s.opened[i]<=s.clock?s.opened[i]:0),
  riders:crossings.map((_,i)=>choice(s?.riders?.[i],1e9))}
}
export function hallCost(old,h){
 if(Object.keys(old).every(k=>old[k]===h[k]))return 0
 return 12+Math.abs(h.bays-old.bays)*11+(h.roof!==old.roof?19:0)+(h.room!==old.room?23:0)+(h.lights!==old.lights?6:0)
}
export const lineCost=(s,i,n)=>!n?0:(!s.levels[i]?crossings[i][2]:0)+Math.max(0,n-Math.max(1,s.levels[i]))*49
export function lineStats(r,i,n=r.sea.levels[i]){
 if(!n)return {riders:0,net:0,upkeep:0}
 const [a,b]=crossings[i]
 const attraction=id=>{
  const h=r.sea.halls[id],homes=(r.plots[id]||[]).filter(p=>p.style<4||p.style===7).length
  return [0,3,6][h.room]+2*h.bays+h.lights*2+(r.rail[id]?8:0)+Math.min(12,homes*2)
 }
 const demand=18+attraction(a)+attraction(b)+(a===0?19:0)+(b===7?-8:0)
 const capacity=Math.min(r.sea.halls[a].bays,r.sea.halls[b].bays)*15
 const riders=Math.round(Math.min(capacity*[0,1,1.5,2.5][n],demand*[0,.75,1,1.24][n]))
 const upkeep=[0,6,10,18][n]+(crossings[i][2]>180?2:0)
 return {riders,upkeep,net:Math.round(riders*.22)-upkeep}
}
export function fleetStats(r,record=false){
 let net=0,access=0,upkeep=0
 r.sea.levels.forEach((level,i)=>{
  if(!level)return
  const line=lineStats(r,i)
  net+=line.net
  upkeep+=line.upkeep
  access+=level===3?2:1
  if(record)r.sea.riders[i]=Math.min(1e9,r.sea.riders[i]+line.riders)
 })
 return {net,access,upkeep}
}
export function setService(r,i,level,from){
 const s=r.sea
 s.levels[i]=level
 s.opened[i]=s.clock
 // A newly funded line dispatches first from the selected bank.
 s.reverse??=[]
 s.reverse[i]=from===crossings[i][1]
}
export const duration=i=>[32,24,36,40,28,30][i]
function firstDeparture(s,i,from){
 const first=s.reverse[i]?crossings[i][1]:crossings[i][0]
 return s.opened[i]+6+(from===first?0:duration(i)+8)
}
export function nextBoat(s,i,from){
 const h=headways[s.levels[i]]
 if(!h)return Infinity
 const delay=firstDeparture(s,i,from)-s.clock
 return delay>0?delay:((delay%h)+h)%h
}
// Time since each arrival, including passengers still making their rail transfer.
export function arrivalAges(s,id,window=80){
 const ages=[]
 for(const i of edges(id)){
  const h=headways[s.levels[i]],age=s.clock-firstDeparture(s,i,id)+8
  if(!h||age<0)continue
  for(let k=age%h;k<=age&&k<window;k+=h)ages.push(k)
 }
 return ages
}
export function berthTime(s,id){
 let best=null
 for(const i of edges(id)){
  if(!s.levels[i])continue
  const wait=nextBoat(s,i,id),since=s.clock<firstDeparture(s,i,id)?Infinity:wait===0?0:headways[s.levels[i]]-wait
  const elapsed=wait<=8?0:Math.min(since,wait-8)
  if(elapsed<13&&(!best||elapsed<best.elapsed))best={i,elapsed}
 }
 return best
}
const price=v=>v===Infinity?'Unlimited':(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US')+'k'
const key=(id,label,style='action',disabled=false)=>'<button data-map="'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const select=(id,label,value,opts)=>'<label>'+label+'<select id="'+id+'" aria-label="'+label+'">'+opts.map(([k,v])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
export function chartPanel({region:r,current,cash},from,to,level){
 const s=r.sea,i=match(from,to),open=s.levels[i],due=lineCost(s,i,level),estimate=lineStats(r,i,level)
 const row=(k,v)=>'<div class="row">'+k+'<b>'+v+'</b></div>'
 const options=harbors.map(id=>[id,ports[id].name])
 const local=current===from
 const fly=local&&from!==0&&to!==0&&[from,to].includes(5)
 const waiting=nextBoat(s,i,from)
 let html='<small>Marine highway &nbsp; / &nbsp; '+price(Math.floor(cash))+'</small><h2>Inside Passage</h2>'+
  select('origin','From',from,options)+select('port','To',to,options.filter(p=>p[0]!==from))+
  '<p>'+ports[to].detail+'</p>'+
  row('Sailing time',duration(i)+' s')+row('Current service',open?'Every '+headways[open]+' s':'No ferry')
 if(local&&open)html+=key('sail','Board for '+ports[to].name+' · '+Math.ceil(waiting)+' s','primary')
 if(fly)html+=key('air','Take the floatplane','action')
 if(current>=8)html+='<p>Transfer at Port Ellis or Spruce Narrows to board Inside Passage services.</p>'+key('north','Northern departures','primary')
 else if(!local)html+='<p>Travel to '+ports[from].name+' to board.'+(current>=6?' Use the floatplane to Port Ellis if needed.':'')+'</p>'
 if(local&&from>=6&&!fly)html+=key('airHome','Floatplane to Port Ellis')
 if(local&&from===7)html+=key('spruceBoat','Longwater · Scenic sailings','primary')
 if(local)html+=key('wharf','Design '+ports[from].name+' terminal')+key('pier','Walk to the landing')
 html+='<hr><small>Ferry service</small>'+select('frequency','Departures',level,[[1,'Every 120 s'],[2,'Every 80 s'],[3,'Every 48 s']])+
  row('Estimated boardings',estimate.riders+' / budget')+row('Operating cost',price(estimate.upkeep))+row('Net income',price(estimate.net))+
  (open?row('Total boardings',s.riders[i].toLocaleString()):'')
 if(open!==level)html+=key('service',(open?'Change frequency':'Open ferry route')+(due?' · '+price(due):''),'primary',cash<due)
 if(cash<due)html+='<p>Short by '+price(Math.ceil(due-cash))+'.</p>'
 if(open)html+=key('retire','Suspend this route')
 html+='<p>Tap the departure port, then the destination. Solid lines are open. Wider terminals and sheltered waiting areas can increase ridership.</p>'
 if(!local&&ports[current])html+=key('homePort','Show departures here')
 return html+'<div role="status" id="mapStatus"></div>'
}
export function seaChart(g,s,r,selected,berth){
 g.lineJoin=g.lineCap='round'
 crossings.forEach(([a,b,,via],i)=>{
  const active=i===selected,run=r.sea.levels[i]
  if(!active&&!run)return
  const points=[berth(a),...via,berth(b)]
  g.beginPath();points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y))
  g.strokeStyle='#0d222c';g.lineWidth=(active?7:5)/s;g.stroke()
  g.strokeStyle=active?'#ffcf82':'#74d5f8';g.lineWidth=(active?3.6:2.3)/s
  g.setLineDash(run?[]:[7/s,5/s]);g.stroke();g.setLineDash([])
 })
}
