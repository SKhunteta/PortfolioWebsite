import {walkBody,walkLegs} from './streetlife.js'
import {bookRoom} from './bookshop.js'
import {drawFriend} from './fleet.js'
import {planter,post,mailbox,deliver,lunch} from './robotCulture.js'
import {dayTrips} from './valley.js'

const {sin,cos,PI,hypot}=Math
const ink=0x193345,light=0x75eadb,cream=0xffefcc,cedar=0xb37245,brass=0xd9a643
// Service counters live in public space. Keep the gangway and Station Green's
// two diagonal routes clear even with a market or new station in operation.
const sites=[
 [-60,-20,'West Promenade','Quay Pip Museum',9,20,'First Light',0xe8aa33,'The 2018 cart on the left carried medicine. Its little two-note receipt gave the whole family a name.'],
 null,
 [-31,21,'Station Green','Orchard Repairs',7,19,'Apple red',0xd3423b,'The orchard crews fit wide wheels in autumn. Windfall apples used to jam the little casters.'],
 [-31,21,'Station Green','Foxglove Shell Studio',10,21,'Heather',0xac73f1,'These violet side plates use the same enamel as the creamery’s old milk cans.'],
 [-31,21,'Station Green','Mill River Pip Depot',6,22,'River blue',0x3d93f6,'This was a municipal night depot. A row of sleeping Pips on the sill meant the bridge was clear.'],
 [-31,21,'Station Green','Sound Robotics Cooperative',8,20,'Foundry orange',0xf47733,'The cooperative’s first workshop opened in Port Ellis. Watch a new shell move along the test line at this factory counter.'],
 [-40.9,15.9,'Quayside','Net Shed Electronics',7,20,'Sea glass',0x4cd5b6,'The net makers brought in a corroded Pip in 2027. The repair shop now seals every joint with saltproof rubber.'],
 [-40.9,15.9,'Quayside','Spruce Restoration',8,19,'Weathered bronze',0xab7746,'Rebuilt in this workshop after the November storm. The original Pip kept its crooked aerial.']
].map((r,d)=>{
 if(!r)return null
 const [x,z,street,label,opens,closes,finish,color,story]=r
 return {d,x,z,street,label,opens,closes,finish,color,story}
})
const local=d=>sites[d===1?0:d]
const towns=sites.filter(Boolean)
const active=(s,o)=>s.minute>=60*o.opens&&s.minute<60*o.closes
const townName=o=>dayTrips[o.d]||'Alderton'
export function near(d,pos){
 const o=local(d)
 return !!o&&pos.y<3&&hypot(o.x-pos.x,o.z-pos.z)<6.8
}
// Keep only collected municipal liveries and the currently fitted pair.
export function restore(s){
 const raw=s.pipWorks
 const owned=towns.map(o=>o.d).filter(d=>Array.isArray(raw?.owned)&&raw.owned.includes(d))
 s.pipWorks={owned,trim:owned.includes(raw?.trim)?raw.trim:-1}
}
const pad=(x,z,label,height=.85)=>({x,z,kind:'charger',label,height})
function publicPads(d){
 const o=local(d)
 if(!o)return []
 const list=[pad(o.x+2.38,o.z+.96,o.label)]
 if(d>=6) list.push(pad(-48,2.4,'Ferry landing'),pad(-36,-28,'Village walk'))
 else{
  list.push(pad(6.96,17.3,'Main Street'),pad(-6.88,-32.4,'North walk'))
  if(!d)list.push(pad(-8.3,-60,'North Basin'),pad(-69,-42,'Ferry landing'))
  if(d===5)list.push(pad(-77,-23,'Ferry landing'))
 }
 return list
}
const fixed=sites.map((_,d)=>publicPads(d))
export function stations(s,d,coords){
 let list=fixed[d]||[]
 const add=(p,c)=>{
  if(p.edge!==4||p.style>=4&&p.style!==8)return
  if(list===fixed[d])list=list.slice()
  const r=bookRoom(p,c),u=-r.w*.29*r.sx,v=(r.d/2+.51)*r.sz+p.set/2
  list.push(pad(r.x+u*cos(r.angle)+v*sin(r.angle),r.z+v*cos(r.angle)-u*sin(r.angle),'Charging bench',.56))
 }
 if(!d&&coords)s.lots.forEach((p,i)=>{if(coords[i])add(p,coords[i])})
 for(const p of (d?s.region?.plots?.[d]:s.gardens)||[])add(p)
 return list
}
function classic(api,color,base=0){
 const lift=fn=>(x,y,...a)=>fn(x,y+base,...a)
 const box=lift(api.box),ball=lift(api.ball),pole=lift(api.pole)
 const bronze=color===0xad824a
 pole(0,.21,0,.91,.42,ink)
 box(0,.59,0,.46,.37,.45,color)
 for(const k of [-1,1])pole(k*.243,.54,0,.245,.1,ink,0,PI/2)
 ball(0,.94,0,.71,.55,.56,color)
 ball(0,.94,.118,.63,.43,.39,ink)
 for(const k of [-1,1])ball(.105*k,.95,.303,.059,.11,.041,bronze?brass:light,bronze?0:1)
 pole(.111,1.27,0,.026,.29,ink,0,-.22)
 ball(.14,1.414,0,.086,.086,.086,color)
}
const memorial=[-35.5,6.9]
export function scene(s,d,api){
 const {facade,box,pole,sign,wood,end,walls}=api
 const o=local(d)
 if(!o)return
 const {x,z,color}=o
 facade(x,z,0,()=>{
  box(0,.021,0,3.93,.18,2.4,cedar,0,wood)
  box(0,1.32,-1.01,3.82,2.54,.14,ink)
  for(const k of [-1,1]){
   box(k*1.82,1.33,.89,.13,2.56,.12,cedar)
   box(k*1.82,1.31,-.12,.12,2.51,1.94,color)
  }
  box(0,2.71,.23,4.2,.2,3.1,ink)
  box(0,2.4,1.56,4.2,.52,.11,color)
  sign(0,2.4,1.622,4.1,.43,o.label.toUpperCase(),'#173744','#fff2cd',true)
  box(0,2.54,.52,2.64,.067,.09,cream,1)
  for(const k of [0,1]){
   const y=1.26+k*.52
   box(0,y,-.77,3.57,.06,.33,cedar,0,wood)
   for(let j=-4;j<=4;j++){
    const col=[brass,color,cream][(j+4+k)%3]
    box(j*.386,y+.158,-.75,.31,.25,.27,col)
    box(j*.386,y+.144,-.604,.21,.065,.035,ink)
   }
  }
  box(0,.54,.84,3.61,.92,.54,ink)
  box(0,1.03,.84,3.89,.09,.68,cedar,0,wood)
  box(0,.81,1.123,3.6,.03,.031,color)
  if(d===5)for(let i=-5;i<=5;i++)pole(i*.234,1.11,.87,.086,.51,ink,0,PI/2)
  if(!d)box(-1.13,1.12,.72,1,.1,.91,ink)
 })
 end()
 if(!d){facade(x-1.13,z+.72,0,()=>classic(api,color,1.17));end()}
 walls.push([x,z,1.93,1.17])
 for(const a of fixed[d]||[]){
  facade(a.x,a.z,0,()=>{
   box(0,.061,0,.77,.091,.78,ink)
   for(const k of [-1,1])box(k*.345,.111,0,.044,.012,.71,light,1)
   box(0,.69,-.419,.15,1.33,.12,ink)
   box(0,1.39,-.419,.51,.49,.114,ink)
   for(let j=0;j<3;j++)box(0,1.28+.104*j,-.352,.265,.045,.031,light,1)
   if(d===0&&a===fixed[0][0]){
    box(1.3,1.83,0,3.52,.12,1.82,cedar,0,wood)
    box(1.3,1.89,0,3.64,.07,1.9,ink)
    for(const u of [0,2.78])box(u,.92,-.58,.087,1.81,.09,ink)
    box(1.62,1.76,-.22,2.27,.047,.08,cream,1)
    box(1.7,1.71,.873,2.46,.23,.09,ink)
    sign(1.7,1.71,.923,2.4,.201,'QUAY   /   CREW CHARGING','#193345','#9ef5dc')
   }else box(0,1.74,-.18,.86,.078,.89,cedar,0,wood)
  })
  end()
 }
 if(d===2){
  facade(x-2.7,z+.97,.27,()=>planter(api))
  end()
  walls.push([x-2.7,z+.97,.48,.48,1.5])
 }
 if(d===7){
  facade(post.x,post.z,PI/2,()=>mailbox(api))
  end()
  walls.push([post.x,post.z,.21,.28,1.34])
  facade(...memorial,0,()=>{
   classic(api,0xad824a)
   sign(0,.23,.463,.88,.27,'17   /   2032','#293933','#e5ba77')
  })
  end()
  walls.push([...memorial,.42,.42,1.5])
 }
}
export function kit({ball,pole,end}){
 const trims=[]
 for(const o of towns){
  for(const k of [-1,1]){
   pole(.272*k,0,0,.14,.038,o.color,9,PI/2)
   ball(k*.25,-.09,.005,.102,.211,.18,o.color,9)
  }
  ball(.12,.278,-.04,.064,.064,.064,o.color,1)
  trims[o.d]=end(0,0,0,0,false)
 }
 return trims
}
export function trim(s,push,actors,x,y,z,a){
 const pair=actors.pipTrim?.[s.pipWorks?.trim]
 if(pair)push(pair,x,y,z,a)
}
export function draw(s,d,t,pos,actors,push,tone){
 if(d===0)lunch(s,t,fixed[0][0],pos,actors,push,tone)
 const o=local(d)
 if(!o||!active(s,o))return
 if(d===7)deliver(t,pos,actors.crew,push)
 if(hypot(o.x-pos.x,o.z-pos.z)>42)return
 const {x,z}=o
 function person(i,u,v,a,staff){
  if(hypot(x+u-pos.x,z+v-pos.z)<.64)return
  const model=actors.people[i],y=staff?.12:.06
  walkBody(model,true,push,x+u,y,z+v,a,staff?1:0)
  walkLegs(model,true,push,x+u,y,z+v,a,0,false)
 }
 person(2+d*2+(s.minute>=840?1:0),.62*sin(.54*t),0,.32*cos(t*.54),true)
 // The factory's moving rack returns out of sight between cycles.
 const pass=t%10
 const u=d===5?-.94+.24*pass:.38
 if(d!==5||pass<8)drawFriend(actors.fleet,push,d===5?4:3,x+u,d===5?1.16:1.46+.08*sin(2*t),z+.84,.72*sin(1.7*t),t,2.1)
 if((s.minute+3*d)%22<15)person(20+d,-.78,1.85,PI-.28+.1*cos(t),false)
}
export function panel(s,d,pos,btn){
 const o=local(d)
 if(!o)return ''
 const here=near(d,pos),open=active(s,o),parts=s.pipWorks
 const current=sites[parts?.trim]
 const onHand=parts?.owned?.includes(o.d)
 const at=here&&open&&!onHand
 let html='<small>'+townName(o)+' · '+o.street+'</small><h2>'+o.label+'</h2>'+
  '<p>'+(open?'Open':'Closed')+' · Daily '+o.opens+':00–'+o.closes+':00 · Free charging around the clock</p>'+
  btn('pipWorks-visit','Walk to the counter','action')+
  (here?'<p>'+o.story+'</p>':'<p>Visit during opening hours to collect a local finish for your Pip.</p>')
 if(at)html+=btn('pipWorks-buy-'+o.d,'Fit '+o.finish+' · '+(o.d?'$1,000 from treasury':'Free museum pair'),'primary')
 else if(here&&!open&&!onHand)html+='<p>The staff return at '+o.opens+':00.</p>'
 if(d===0)html+='<p>From noon to 1 pm the work crews trade chirps beneath the charging canopy next door.</p>'+btn('pipWorks-lunch','Walk to the crew canopy','action')
 if(d===2)html+='<p>The last municipal sweeper from the orchard roads spends retirement tending flowers just left of the counter.</p>'+btn('pipWorks-planter','Visit Public Works 04','action')
 if(d===7)html+='<p>During workshop hours, look for three stickers on the mail carrier’s bags. Mercy Harbor sent the lighthouse, Black Bear the bear and Widow’s Inlet the fjord.</p>'+btn('pipWorks-post','Watch the island post','action')
 if(d===7)html+=btn('pipWorks-bronze','Visit the storm memorial','action')
 html+='<h3>Your Pip · '+(current?.finish||'Original ceramic')+'</h3>'
 for(const i of parts?.owned||[])if(i!==parts.trim)html+=btn('pipWorks-fit-'+i,'Wear '+sites[i].finish,'action')
 if(current)html+=btn('pipWorks-reset','Restore original finish','action')
 html+='<h3>Dock network</h3><p>Three mint bars mark each pad. Wheels roll in below and flying Pips settle under the canopy. Add a Pip charging bench to a building with a setback of at least 4 m under Setback use.</p>'
 for(const [i,pad] of fixed[d].entries())html+=btn('pipWorks-pad-'+i,'Visit charger · '+pad.label,'action')
 return html+'<details><summary>All seven workshop finishes</summary>'+
  towns.map(q=>'<p>'+townName(q)+' · '+q.label+'<br>'+q.finish+(parts?.owned?.includes(q.d)?' · Collected':'')+'</p>').join('')+'</details>'+btn('pip','Back to Pip','action')
}
export function action(s,d,id,{pos,walkAt,note,show,save,tutorial}){
 const o=local(d)
 if(!o||tutorial)return
 if(id==='pipWorks-visit'){
  walkAt(o.x+.32,o.z+5.17,-.07,-.046)
  return note(o.label+' · Open Pip workshops & charging here for local finishes.')
 }
 if(id==='pipWorks-lunch'&&d===0){
  walkAt(o.x+4.06,o.z+4.12,0,-.25)
  return note('Quay crews · Lunch break from noon to 1 pm.')
 }
 if(id==='pipWorks-planter'&&d===2){
  walkAt(o.x-2.23,o.z+3.15,-.21,-.31)
  return note('Public Works 04 · Retired from street sweeping.')
 }
 if(id==='pipWorks-post'&&d===7){
  walkAt(post.x-3.74,post.z+4.11,0,-.21)
  return note('Island post · Deliveries from 8 am to 7 pm at the red box.')
 }
 if(id==='pipWorks-bronze'&&d===7){
  walkAt(memorial[0],memorial[1]+2.78,0,-.29)
  return note('November 2032 · Seventeen trips to the shelter. Three weeks later, the village found Pip.')
 }
 const padId=/^pipWorks-pad-([0-9])$/.exec(id)
 if(padId){
  const a=fixed[d]?.[+padId[1]]
  if(!a)return
  walkAt(a.x+.67,a.z+2.68,-.245,-.28)
  return note(a.label+' · Free charging, day and night.')
 }
 if(!s.pipWorks)restore(s)
 const parts=s.pipWorks
 const fit=/^pipWorks-fit-([0-7])$/.exec(id)
 if(id==='pipWorks-reset')parts.trim=-1
 else if(fit&&parts.owned.includes(+fit[1]))parts.trim=+fit[1]
 else if(id==='pipWorks-buy-'+o.d){
  if(!near(d,pos))return note('Walk to the counter first.')
  if(!active(s,o))return note('Closed · Return at '+o.opens+':00.')
  if(!parts.owned.includes(o.d)){
   const fee=o.d?1:0
   if(fee&&s.cash<fee)return note('Insufficient municipal funds.')
   s.cash-=fee
   parts.owned.push(o.d)
  }
  parts.trim=o.d
 }else return
 save()
 show()
 note(parts.trim<0?'Original ceramic restored.':sites[parts.trim].finish+' fitted · Look at Pip’s aerial and ear plates.')
}
