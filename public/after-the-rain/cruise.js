// Cruise visits use the civic clock. Looking away, loading a save or skipping
// to the last sailing must produce the same people in the same places.
import {minutesPerSecond} from './calendar.js'
import {frontage,active,groundCount,signs} from './premises.js'
import {bookRoom} from './bookshop.js'
import {walkGrid} from './residentPaths.js'
import {walkLegs,walkBody} from './streetlife.js'

const {PI,sin,cos,hypot,min,max,floor}=Math
const clamp=x=>min(1,max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const east=PI/2,west=-east
// [liner centre x, water level, centre z, foot of gangway x, landing z, end of pier x]
export const landings={
 0:[-145,-1.45,-109,-100,-78,-63],
 5:[-149,-.33,52,-119,53,-69],
 6:[-109,-1.1,81,-72,46,-39]
}
// The two camera angles show the ramp and the shore excursion respectively.
export const shoreViews={
 0:[[-99,-79,west,.045],[-56,-74,-.99,-.07]],
 2:[[-9,4,2.62,-.06],[5.8,17,.52,-.08]],
 3:[[-9,4,2.62,-.06],[6,4,2.57,-.075]],
 4:[[-9,4,2.62,-.06],[26,-54,.43,-.06]],
 5:[[-113,52,west,.04],[-79,-98.35,west,-.055]],
 6:[[-60,45,west,.04],[-41,21,.6,-.05]]
}
const stop=(x,z,wait=0,action='',a=0)=>({x,z,wait,action,a})
// Waypoints keep parties on the waterfront and send them across the
// arterials at the marked crossings. Each party walks back in reverse.
// A seasonal print stall on public pavement, facing the passing visitors.
const stalls={
 0:[-57,-79,west],2:[8,15,PI],3:[8,15,PI],4:[26,14,PI],
 5:[-66,39,west],6:[-35,21,west]
}
const outings={
 0:[
  [stop(-60,-74,15,'map'),stop(-60,-54),stop(-60,-9,18,'photo',west),stop(-59,17,23,'coffee',west)],
  [stop(-59,-79,14,'buy',east),stop(-59,-92,19,'photo',west)],
  [stop(-60,-53),stop(-18,-53),stop(-16,-12,20,'buy',west),stop(-15,7,14,'map',PI)],
  [stop(-61,-53),stop(8,-53),stop(8,-31,16,'photo',east),stop(8,-15,18,'coffee',east)]
 ],
 2:[
  [stop(-7,12),stop(8,13,9,'buy',0),stop(9,9,15,'buy',east),stop(25,1,20,'photo',east)],
  [stop(-14,12,8,'map'),stop(-28,29,17,'photo',west)]
 ],
 3:[
  [stop(-7,12),stop(8,13,9,'buy',0),stop(9,9,18,'buy',east),stop(16,33,21,'meal',east)],
  [stop(-16,12,9,'map'),stop(-30,30,18,'photo',west)]
 ],
 4:[
  [stop(-7,12),stop(7,12),stop(26,12,8,'buy',0),stop(30,12,12,'photo',east),stop(29,-59,22,'photo',PI)],
  [stop(7,12),stop(29,12,12,'map'),stop(51,12,16,'photo',west),stop(60,7,17,'coffee',PI)]
 ],
 5:[
  [stop(-69,48,14,'photo',west),stop(-69,-98),stop(-81,-98,18,'photo',west)],
  [stop(-68,39,18,'buy',east),stop(-68,-19,24,'buy',west)],
  [stop(-69,12),stop(-8,12,12,'map'),stop(9,14,15,'buy',east)]
 ],
 6:[
  [stop(-39,44,12,'photo',west),stop(-37,21,8,'buy',east),stop(-37,15,23,'buy',east)],
  [stop(-39,38,12,'photo',west),stop(-38,-13,16,'coffee',east)],
  [stop(-40,46,14,'map'),stop(-39,63,19,'photo',east)]
 ]
}

// Choose real operating storefronts and parks, including rotated rural plots.
// Plain archival storefronts predate the commercial leasing system.
export function sideTrips(s,d,coords){
 const list=d?s.region.plots[d]:s.lots,choices=new Map()
 list.forEach((p,i)=>{
  if(!d&&s.jobs.some(j=>j.i===i))return
  const town=d?s.region.life[d]:null
  if(town&&p.x===town.worksX&&p.z===town.worksZ&&s.seconds-town.worksStart<16)return
  if(p.style===4){
   const {x,z}=d?p:coords[i]
   if(!choices.has('park'))choices.set('park',[stop(x,z,21,'photo',west)])
   return
  }
  if(!frontage(p,d))return
  const tenants=(p.tenants||[]).slice(0,groundCount(p)).filter(active)
  const kinds=tenants.length?tenants.map(b=>b.k):signs(p).length?[]:[p.shop===6?28:p.shop]
  const kind=kinds.find(k=>k===1||k===24)??kinds[0]
  const action=kind===1||kind===24?'read':[0,6].includes(kind)?'coffee':
   [2,25,27,28,29].includes(kind)?'meal':[3,4,5,10,26,30].includes(kind)?'buy':null
  if(!action||choices.has(action))return
  const {x,z,angle:a,d:depth,sz}=bookRoom(p,d?null:coords[i])
  const at=(v,wait,task)=>stop(x+sin(a)*v,z+cos(a)*v,wait,task,a+PI)
  const front=sz*depth/2
  const route=[at(front+1.36,action==='read'?2:18,action==='read'?'map':action)]
  if(action==='read')route.push(at(front-1.35*sz,15,'read'))
  choices.set(action,route)
 })
 return [...choices.values()]
}

// Index the current district once. Each route search checks thousands of
// possible footfalls, but only a handful of walls border any given cell.
export function shoreCollision(walls,blocked){
 const bins=new Map(),cell=x=>floor(x/8),empty=[]
 for(const wall of walls){
  const [x,z,a,b]=wall
  for(let u=cell(x-a-.25);u<=cell(x+a+.25);u++)
   for(let v=cell(z-b-.25);v<=cell(z+b+.25);v++){
    const key=u+v*128
    if(!bins.has(key))bins.set(key,[])
    bins.get(key).push(wall)
   }
 }
 return (x,z)=>blocked(x,z,bins.get(cell(x)+cell(z)*128)||empty)
}

// Reuse the resident navigation mesh for the shore portion. A party can
// shorten its walk if a newly placed building cuts off the next stop.
export function shorePlan(s,d,coords,blocked){
 const grid=walkGrid(blocked),pier=landings[d],routes=[]
 const start=pier?stop(pier[5],pier[4]):stop(-7,12)
 const extra=sideTrips(s,d,coords)
 const paths=outings[d].concat(extra.map(route=>d===0?[stop(-60,-53),...route]:route))
 for(const [index,stops] of paths.entries()){
  let from=start,length=0
  const legs=[]
  for(const to of stops){
   const q=grid(from,to,1)
   if(!q||!Number.isFinite(q.length)||hypot(q.x-to.x,q.z-to.z)>4)break
   legs.push({from,to,meters:q.length})
   length+=q.length
   from=to
  }
  if(legs.length&&length>2)routes.push({legs,length,guided:index<outings[d].length})
 }
 return {d,pier,grid,blocked,routes}
}

function shorePose(plan,route,distance,speed,returning,lane,member,group){
 const {pier,grid,blocked}=plan
 if(pier){
  const [ship,,,dock,z,end]=pier,x=ship+9.6+distance
  if(x<end){
   const height=.08+1.16*clamp((dock-x)/(dock-ship-9.6))
   return {x,z:z+lane,y:height,a:returning?west:east,walk:true,action:'pier'}
  }
  distance-=end-ship-9.6
 }
 for(const {from,to,meters} of route.legs){
  const hold=to.wait*speed
  if(distance<=meters+hold){
   const rest=hold>0&&distance>=meters,progress=meters?min(.999999,distance/meters):1
   const q=grid(from,to,progress)
   if(!q)return
   let a=q.a+(returning?PI:0)
   // Spread out around a guide instead of occupying one exact point.
   const taper=smooth(min(distance,meters-distance)/1.2)
   let dx=lane*cos(q.a)*taper,dz=-lane*sin(q.a)*taper
   if(rest){
    a=to.a
    const spread=to.action==='read'?.38:1
    const across=spread*(1.46*sin(group*2.4)+(member?(member%2?1:-1)*(.48+floor((member-1)/2)*.77):0))
    const behind=spread*(.41*cos(group*1.7)+(member?1.1+floor((member-1)/2)*.66:0))
    const settle=smooth(min(distance-meters,meters+hold-distance)/1.7)
    dx=settle*(across*cos(a)-behind*sin(a))
    dz=settle*(-across*sin(a)-behind*cos(a))
   }
   if(blocked(q.x+dx,q.z+dz)){
    for(const factor of [.65,-.44,.25,0]){
     if(!blocked(q.x+dx*factor,q.z+dz*factor)){
      dx*=factor;dz*=factor;break
     }
    }
    if(blocked(q.x+dx,q.z+dz)){
     const safe=grid(q)
     if(!safe)return
     dx=safe.x-q.x;dz=safe.z-q.z
    }
   }
   return {x:q.x+dx,z:q.z+dz,y:.075,a,walk:!rest,action:rest?to.action:'walk'}
  }
  distance-=meters+hold
 }
}

// Render a representative set of parties. Compress headcounts, not walking
// speed. Every outing includes both legs and finishes before all-aboard.
export function parties(plan,call,minute,emit){
 if(!plan.routes.length||!call?.visitors||minute<call.start||minute>=call.end)return
 const {routes,pier}=plan,span=(call.end-call.start)/minutesPerSecond
 const now=(minute-call.start)/minutesPerSecond
 const approach=pier?pier[5]-pier[0]-9.6:0
 const waves=min(55,10+Math.ceil(call.visitors*min(1,span/900)/50))
 for(let i=0;i<waves;i++){
  const route=routes[i%routes.length]
  const guided=route.guided&&floor(i/routes.length)%3!==1,n=guided?5+i%2:1+i%3
  const speed=1.21+(i*7%9)*.044
  const walk=(approach+route.length)/speed
  const waits=route.legs.reduce((a,l)=>a+l.to.wait,0)
  // Stagger the groups, keeping a final party on the way back at the bell.
  const duration=2*(walk+waits)-route.legs.at(-1).to.wait
  const gap=1.08,window=span-duration-(n-1)*gap
  if(window<0)continue
  const start=window*(i===0||i===waves-1?i:i+.36*sin(i*13.1))/(waves-1)
  for(let j=0;j<n;j++){
   const time=now-start-j*gap
   if(time<0||time>=duration)continue
   const returning=time>duration/2
   const lane=(returning?1:-1)*(.29+.48*(j%2)+.16*sin(i*2.4))
   const q=shorePose(plan,route,min(time,duration-time)*speed,speed,returning,lane,j,i)
   if(!q)continue
   const guide=guided&&!j
   if(guide&&!q.walk)q.a+=PI
   emit({...q,id:i*7+j,guide,colour:i%3,returning,phase:time*speed*4.7,
    bag:returning&&!guide&&route.legs.some(l=>['buy','read'].includes(l.to.action))})
  }
 }
}

export function cruiseKit({box,pole,quad,end,sign,facade}){
 const ink=0x133443,cream=0xffedc4,gold=0xffba32,red=0xd64833,part=()=>end(0,0,0,0,false)
 const flags=[red,0x10a6af,gold].map(col=>{
  pole(0,.52,0,.029,1.36,ink)
  box(.25,1,0,.51,.34,.03,col)
  box(.25,1,.017,.48,.055,.012,cream,1)
  box(.25,1,-.017,.48,.055,.012,cream,1)
  return part()
 })
 box(0,0,0,.23,.147,.097,ink)
 box(0,0,.068,.112,.112,.064,0x567488)
 box(.058,.102,0,.076,.045,.04,cream)
 const camera=part()
 box(0,0,0,.084,.058,.028,0xfffded,1)
 const flash=part()
 pole(0,.13,0,.08,.31,ink)
 const grip=part()
 for(let i=-1;i<=1;i++){
  box(i*.125,.041,0,.124,.201,.016,i?cream:0x8fc7c5)
  for(let j=0;j<3;j++)box(i*.125,.092-.054*j,-.01,.078,.012,.01,i===j?red:ink)
 }
 const map=part()
 box(0,0,0,.21,.054,.19,cream)
 box(0,.055,0,.14,.069,.13,0xbf7636)
 box(0,.077,0,.15,.021,.14,0x6c9b42)
 const meal=part()
 for(const k of [-1,1])box(.076*k,-.071,0,.017,.15,.018,ink)
 box(0,0,0,.165,.016,.018,ink)
 box(.025,-.314,.03,.36,.36,.18,0x058389)
 for(const k of [-1,1]){
  box(.025,-.405,.03+k*.094,.36,.035,.012,cream)
  box(.025,-.259,.03+k*.094,.119,.12,.012,gold)
 }
 const souvenir=part()
 box(0,.46,0,2.58,.91,.92,ink)
 box(0,.96,0,2.68,.13,1.04,cream)
 for(const k of [-1,1])pole(k*1.14,1.61,0,.062,1.49,ink)
 for(let j=-4;j<=4;j++){
  box(j*.31,2.41,0,.315,.13,1.61,j%2?cream:red)
  box(j*.31,2.26,.75,.315,.21,.1,j%2?cream:red)
  box(j*.26,1.21,.05,.23,.35,.055,[gold,red,0x67b1c1][(j+4)%3])
  box(j*.26,1.26,.09,.16,.064,.035,cream)
 }
 sign(0,.59,.47,2.29,.44,'SOUND   /   PRINTS','#133443','#ffeabd',true)
 const stand=part()
 const ramps={}
 for(const [d,[ship,,,dock]] of Object.entries(landings)){
  const l=dock-ship-9.6
  const y=x=>1.24-1.16*x/l
  // Ribbed deck and paired safety rails, in the same frame as the visitors.
  quad([0,y(0),-1.48],[l,y(l),-1.48],[l,y(l),1.48],[0,y(0),1.48],0x9ba7a7)
  for(let x=.25;x<l;x+=.69)box(x,y(x),0,.084,.035,2.82,cream)
  for(const side of [-1,1]){
   const z=side*1.46
   for(let x=0;x<l;x+=1.9)pole(x,y(x)+.52,z,.067,1.1,ink)
   for(const h of [-.06,.49,1.06])quad([0,y(0)+h-.062,z],[l,y(l)+h-.062,z],[l,y(l)+h+.062,z],[0,y(0)+h+.062,z],h>1?gold:ink)
  }
  box(.64,2.6,0,1.35,2.9,3.41,cream)
  box(1.34,2.58,0,.072,2.72,2.92,0x0e202a)
  box(1.42,3.85,0,.18,.088,2.83,cream,1)
  facade(1.34,0,east,()=>sign(0,4.19,.06,3.35,.47,'AURORA   /   COASTAL','#123546','#ffe9ac'))
  ramps[d]=part()
 }
 return {ramps,stand,flags,camera,flash,grip,map,meal,souvenir}
}

function visitor(q,t,pos,actors,push,inside){
 const {x,z,y,a,phase,walk,id,action,guide,colour,bag}=q
 const dist=hypot(x-pos.x,z-pos.z,y+1-pos.y)
 if(dist>79||dist<.74)return
 const p=actors.people[(id*5+2)%actors.people.length],close=dist<25,kit=actors.cruise
 const lift=y+(walk?.026*Math.abs(sin(phase)):0)
 const progress=inside(x,z,y)
 walkBody(p,close,push,x,lift,z,a,walk?progress:!!progress)
 walkLegs(p,close,push,x,y,z,a,phase,walk)
 const hand=(model,u=.19,v=.255,h=0)=>push(model,x+cos(a)*u+sin(a)*v,lift+p.grip+h,z+cos(a)*v-sin(a)*u,a)
 if(guide){
  hand(kit.flags[colour])
  return
 }
 if(!close)return
 if(action==='photo'){
  const beat=(t+id*1.71)%5,lift=.34*smooth(min(beat,4-beat)*1.6)
  if(lift>.14)hand(kit.grip,.18,.264,lift-.29)
  hand(kit.camera,.175,.296,lift)
  if(beat>1.85&&beat<1.97)hand(kit.flash,.233,.324,lift+.104)
 }else if(action==='read')hand(actors.book,.13)
 else if(action==='coffee')hand(p.cup)
 else if(action==='meal')hand(kit.meal)
 else if(bag||action==='buy')hand(kit.souvenir,.205,.26+.03*sin(phase))
 else if(action==='map'||id%4===1)hand(kit.map)
 else if(id%3===0)hand(kit.camera)
}

// A dedicated excursion coach runs even before the player builds a bus
// network. Regular buses, including player-drawn routes, keep their schedule.
export function coachAt(t,d){
 const time=t%48,stop=d?12:-65
 const away=time<14?time-14:time>32?time-32:0
 const offset=Math.sign(away)*(Math.abs(away)<4?away*away*1.7:13.6*(Math.abs(away)-2))
 return {z:stop+offset,dwell:time-14,stopped:!away}
}
export function transfer(d,progress,t,train,emit){
 const ridingOut=d===0||d===5
 const returning=progress>.62
 const outbound=ridingOut!==returning
 const coach=coachAt(t,d)
 const boarding=(rail,z,time,limit)=>{
  const door=rail?-12.63:-4.01
  for(let i=0;i<8;i++){
   const board=i< (outbound?6:2)
   const j=board?i:7-i
   const u=(time-(board?limit-5.5:0)-floor(j/2)*.86)/2.8
   if(board&&u>1||!board&&u<0)continue
   const outside=board?1-clamp(u):clamp(u)
   const lane=i%2,side=rail?lane?5.7:-5.7:lane?3.61:-1.05
   const x=door-(rail?1.6:2.51)*outside
   const across=(floor(j/2)*.86+(board?.4:-.5))*outside
   emit({x,z:z+side+across,y:rail?7.8:.08,a:board?east:west,
    walk:u>0&&u<1,phase:u*14,id:200+i,colour:1,guide:i===0,bag:returning,action:'transfer'})
  }
 }
 if(coach.stopped)boarding(false,coach.z,coach.dwell,18)
 if(train?.stopped)boarding(true,train.z,train.elapsed,9)
 return coach
}

export function shoreScene(plan,call,minute,t,pos,actors,push,train,clearLane,inside=()=>false){
 const {d,pier}=plan
 const show=q=>visitor(q,t,pos,actors,push,inside)
 if(pier){
  const [x,y,z]=pier
  push(actors.liner,x,y+.071*sin(t*.56),z,PI)
  push(actors.cruise.ramps[d],x+9.6,0,pier[4],0)
 }
 const [x,z,a]=stalls[d]
 if(hypot(x-pos.x,z-pos.z)<88&&!plan.blocked(x,z)){
  push(actors.cruise.stand,x,.065,z,a)
  show({x:x-sin(a)*.75,z:z-cos(a)*.75,y:.075,id:189,walk:false,a,action:'vendor'})
 }
 parties(plan,call,minute,show)
 if(d<6){
  const coach=transfer(d,(minute-call.start)/(call.end-call.start),t,train,show)
  if(coach.z> -108&&coach.z<(d?108:47)){
   clearLane(-2.65,coach.z)
   push(actors.fleet.coach,-2.65,.075,coach.z,0)
  }
 }
}
