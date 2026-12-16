// All distances are in the town's street frame. One continuous walk from the
// landing to the gate, with the ramp and runway beyond the public fence.
import {drawAirportHotel,inHotel} from './airportHotels.js'
import {dressWalker,walkLegs} from './streetlife.js'
import {crewVest} from './ellisair.js'
import {working} from './workerScene.js'
const {PI,abs,sin,cos,max,min,hypot,floor}=Math
const ink=0x1e3440,copper=0xbd7740,cedar=0x8c4c2a,paper=0xf0e9d4,glass=0x7799a6,
 lampWhite=0xffdf9e,silver=0x93a6aa,amber=0xe2a037
const fields={
 8:{code:'MHR',name:'Mercy Harbor Regional',half:18,back:-144,h:4.8,color:0x236467,
    routes:'ELLIS    /    BLACK BEAR',story:'One belt, a single gate and the first pot of coffee before the harbor lights go out. The coastal strip starts almost at the tide line.'},
 9:{code:'BBR',name:'Black Bear Regional',half:28,back:-150,h:6,color:0x973e26,
    routes:'ELLIS   /   MERCY   /   WIDOW’S',story:'Mechanics, freight crews and island passengers share the apron. Watch for the little single-engine plane that connects Widow’s Inlet.'},
 10:{code:'WIN',name:'Widow’s Inlet Airfield',half:6.5,back:-134,h:3.4,color:0x973d31,
    routes:'BLACK BEAR',story:'Three flights a week, when the weather holds. The person taking your bag also checks you in. Put the empty cup back by the coffee machine.'}
}
const front=-124
export function airportSites(id){
 const {name,story,back,half}=fields[id]
 const spots=[{name,kind:'airport',x:0,z:back+3,yaw:0,story}]
 if(id===10)return spots
 const hub=id===9
 spots.push({name:hub?'The Holding Pattern':'Breakwater Coffee',kind:hub?'airportBar':'cafe',
  x:5-half,z:back+4,yaw:PI,story:hub?'A porter chalks the freight count on the back of a coaster. The first round waits until the last pallet is in.':'The barista watches the approach through the windows. Two cups go out to the ramp crew whenever a plane touches down.'})
 if(hub)spots.push({name:'North Road Rentals',kind:'rental',x:22,z:front-3,yaw:0,
  story:'Pickups for the local logging roads. The clerk draws the end of the road on every rental map.'})
 return spots
}
export function offAirport(x,z,id){
 const {half,back}=fields[id]
 return z< -108&&(z<back-4||abs(x)>half+8)
}
export function airportCovered(x,z,id){
 const {half,back}=fields[id]
 return inHotel(id,x,z)||z>=back&&z<=front&&abs(x)<half||z>front&&z<front+3&&abs(x)<half*.64
}
export function drawRemoteAirport(a,id){
 const {flat,box,block,quad,tri,pole,sign,tree,lamp,table,facade,end,wood,concrete,asphalt}=a
 const {half:w,back,h,name,code,routes,color}=fields[id],hub=id===9,small=id===10
 const depth=front-back,mid=(front+back)/2
 const solid=(x,z,d,l)=>block(x,z,d*.5,l*.5)
 function board(x,y,z,d,l,label,rev=false,paint='#142e39'){
  facade(x,z,rev?PI:0,()=>{
   box(0,y,-.058,d+.055,l+.055,.092,ink)
   sign(0,y,0,d,l,label,paint,'#ffe9b7')
  })
 }
 // Keep the taxiway level out to the runway's far threshold.
 flat(360,-.034,-291,840,366,a.snow?0xe6ece8:0x5e704e,0,concrete,95,48)
 end().base=true
 flat(0,.024,(back-4-108)/2,w*2+16,-back-104,small?0x847760:0xb5b1a6,6,small?concrete:asphalt,12,9)
 if(small){
  for(let j=0;j<40;j++)flat(0,.064,front+.2+j*.4,3.6,.383,j%3?0x9c744f:0x855331,9,wood)
  for(let k of [-1,1])for(let j=0;j<7;j++)tree(k*(7+j%3*3),front+3+j*2.1,9+j%4*2,0)
 }else{
  flat(0,.046,-114,w*2+16,7,0x898b8b,6,asphalt,10,2)
  for(let i=-4;i<=4;i++)flat(i*.73,.068,-114,.42,7,paper)
  for(let i=6;i<w+8;i+=5)for(let k of [-1,1])flat(i*k,.069,-114,2.3,.12,amber)
  if(hub)for(let j=0;j<4;j++){
   const x=17+j*4
   flat(x-1.9,.07,-120,.085,5,paper)
   facade(x,-120,PI,()=>a.stampMesh('wagon',{paint:[color,ink,paper,amber][j]}))
   solid(x,-120,2.2,4.5)
  }
 }
 for(let k of [-1,1]){
  lamp(3.6*k,-110,3.8)
  lamp((w+3)*k,front,5)
  const u=k*(w+1)
  for(let j=0;j<4;j++){
   box(u,1.16,back-4.2+j*1.3,.09,2.32,.09,ink)
   box(u,.87+j*.42,back-2.2,.06,.073,4,ink)
  }
 }
 for(let j=0;j<=2*w+16;j+=2){
  box(j-w-8,.53,back-4.2,.074,1.14,.09,ink)
  for(let y of [.48,1.04])box(j-w-7,y,back-4.2,2,.065,.078,ink)
 }
 end()
 if(hub)drawAirportHotel(a,9)
 // Exposed cedar ridge and broad windows on both the public and apron sides.
 flat(0,.092,mid,2*w,depth,small?0xd5a26f:0xd0c7b5,9,small?wood:concrete,w*.47,depth*.27)
 for(let k of [-1,1]){
  const door=small?1.26:2.1
  for(let z of [front,back]){
   const x=k*(w+door)/2,span=w-door
   box(x,.41,z,span,.71,.22,color)
   box(x,h-.34,z,span,.7,.22,color)
   box(x,1.08,z,span,.068,.18,ink)
   const n=small?3:Math.ceil(span/3)
   for(let j=0;j<=n;j++)box(k*(door+j*span/n),h*.5,z,.13,h,.25,ink)
   box(x,h-1,z,span,.61,.09,glass,3)
   solid(x,z,span,.24)
  }
  box(k*w,h/2,mid,.25,h,depth,cedar,9,wood)
  solid(k*w,mid,.25,depth)
  const rise=small?2:hub?1.1:2.8
  const roof=(s,z,t)=>[k*s*(w+.85),h+(1-s)*rise+t,z]
  for(let t of [0,.19])quad(roof(0,back-1,t),roof(1,back-1,t),roof(1,front+1,t),roof(0,front+1,t),t?color:cedar,9,t?0:wood,w,depth)
  for(let z of [back,front])tri([0,h,z],[k*w,h,z],[0,h+rise,z],color)
  for(let z of [back-1,front+1])quad(roof(0,z,0),roof(0,z,.2),roof(1,z,.2),roof(1,z,0),ink)
  const post=w*.6*k
  box(post,1.55,front+2.74,.21,3.1,.21,color)
  solid(post,front+2.74,.22,.22)
 }
 for(let z=back;z<=front;z+=5){
  box(0,h-.07,z,2*w,.22,.18,copper,9,wood)
  for(let k of [-1,1]){
   const x=w*.43*k
   box(x,h-.38,z,.05,.53,.05,ink)
   box(x,h-.66,z,small?.8:2,.12,.36,lampWhite,1)
  }
 }
 box(0,3.13,front+1.56,w*1.28,.23,3.18,ink)
 box(0,3,front+2.88,w*1.27,.08,.08,lampWhite,1)
 board(0,small?3.96:4.42,front+1.1,small?8:16,small?.94:1.68,code+'  /  '+name.toUpperCase())
 board(0,small?2.57:3.12,back+.19,small?3:5,.56,'GATE  1  •  '+code)
 board(0,small?2.57:3.12,front-.19,small?3:5,.56,'EXIT    /    TOWN',true)
 end()
 function counter(x,z,d,text){
  box(x,.58,z,d,1,.87,cedar,9,wood)
  box(x,1.12,z,d+.08,.09,1,paper)
  board(x,.62,z+.47,d*.93,.55,text)
  box(x+.7,1.38,z,.48,.38,.09,ink)
  box(x+.7,1.39,z-.05,.44,.31,.02,glass,1)
  solid(x,z,d+.08,1)
 }
 const desk=small?-3.5:-w*.5
 counter(desk,front-5,small?3.5:6,small?'INLET AIR  /  BAGS':hub?'ELLIS AIR   /   INLET AIR':'ELLIS AIR  /  CHECK IN')
 board(desk,small?2.56:2.93,front-6.71,small?3.34:6.5,.59,routes)
 box(desk,(h+3)/2-.17,front-6.77,.06,h-2.5,.05,ink)
 if(small){
  // One agent shuttles between the counter and the baggage shelf.
  box(-5.8,.46,front-2,1,.89,2.3,copper,9,wood)
  solid(-5.8,front-2,1,2.3)
  box(5.45,.62,front-2,1.59,1.1,1.12,cedar,9,wood)
  box(5.45,1.55,front-2,.95,1.03,.7,ink)
  box(5.45,1.52,front-1.62,.61,.57,.08,silver)
  pole(5.45,1.37,front-1.59,.17,.22,paper)
  box(5.81,1.91,front-1.624,.11,.1,.08,lampWhite,1)
  solid(5.45,front-2,1.59,1.12)
  board(5.45,2.28,front-1.56,1.7,.42,'COFFEE')
 }else{
  // One continuous belt, with parallel slats and rounded suitcase paths.
  const x=w*.5,z=front-6
  box(x,.43,z,6.8,.7,3.2,silver)
  box(x,.82,z,6.79,.1,3.18,ink)
  box(x,.99,z,4.49,.26,1.12,silver)
  for(let j=-9;j<=9;j++)for(let k of [-1,1])box(x+.34*j,.877,z+1.05*k,.022,.018,.96,silver)
  solid(x,z,6.8,3.2)
  board(x,2.8,z,5.7,.65,'01  /  BAGGAGE CLAIM')
  box(x,(h+2.8)*.5,z-.06,.06,h-2.79,.06,ink)
  if(hub){
   counter(22,front-5,4.5,'RENTALS')
   board(22,2.63,front-.19,8,.76,'PROPELLER INN   /   AIR SERVICE',true,'#692c21')
  }
  // Harbor cafe or Black Bear's little pub, against the runway windows.
  const u=5-w
  counter(u,back+7,6,hub?'THE HOLDING PATTERN':'BREAKWATER COFFEE')
  board(u,2.97,back+5.2,6,.78,hub?'DRAFTS    •    SOUP':'ESPRESSO    •    PIE')
  box(u,(h+3)*.5,back+5.14,.06,h-3,.055,ink)
  for(let j=0;j<6;j++)pole(u-2.6+j*.36,hub?1.35:1.25,back+7,.16,hub?.38:.17,hub?[0x603c23,0x355e37][j%2]:paper)
  for(let j of [-1,1]){
   table(u+j*1.84,back+2.3);solid(u+j*1.84,back+2.3,2.25,1.07)
  }
 }
 for(let i=0;i<(hub?3:small?1:2);i++){
  const x=small?3.5:w/2,z=back+3+i*3,d=small?3:6
  for(let j=0;j<d;j++){
   const u=x+(j-(d-1)*.5)*.88
   box(u,.56,z,.79,.14,.64,color)
   box(u,1,z+.31,.79,.88,.117,color)
   box(u+.39,.75,z,.053,.084,.59,silver)
   box(u,.31,z,.14,.48,.45,ink)
  }
  solid(x,z,d*.88,.78)
 }
 end()
 drawField(a,id)
}

// +Z faces town, the runway lies east-west. Both turns have radius 24 m.
function drawField(a,id){
 const {flat,box,pole,tree,facade,sign,end,concrete,asphalt}=a
 const {back,color}=fields[id],small=id===10,hub=id===9,stand=back-23,rwy=stand-48
 const strip=small?0xb09672:0x878987,tex=small?concrete:asphalt
 const len=small?312:hub?744:548,wide=small?16:28
 flat(78,.035,stand,264,42,strip,6,tex,38,6)
 if(hub)flat(109,.038,back+8,154,33,strip,6,tex,24,5)
 flat(50,.045,stand,100,.13,amber)
 for(let x of [0,100]){
  for(let j=0;j<32;j++){
   const k=x?1:-1,b=j*PI/32
   const p=(r,u)=>[x+k*r*sin(u),.049,stand-24+cos(u)*r]
   a.quad(p(15,b),p(33,b),p(33,b+PI/32),p(15,b+PI/32),strip,6,tex)
   a.quad(...[p(23.93,b),p(24.07,b),p(24.07,b+PI/32),p(23.93,b+PI/32)].map(([x,y,z])=>[x,y+.035,z]),amber)
  }
 }
 flat(len/2-46,.059,rwy,len,wide,strip,6,tex,len/6,5)
 for(let k of [-1,1]){
  if(!small)flat(len/2-46,.071,rwy+k*(wide/2-.6),len,.21,paper)
  for(let j=0;j<len;j+=19){
   box(j-46,.19,rwy+k*(wide/2),.31,.27,.28,lampWhite,1)
   if(!small&&k>0)flat(j-42,.08,rwy,8,.39,paper)
  }
  if(!small)for(let j=0;j<5;j++)flat(-37+j*1.7,.082,rwy+6*k,1,8,paper)
 }
 // Fabric windsock with alternating tapered bands.
 pole(-15,3.72,stand+15,.094,7.45,silver)
 for(let j=0;j<6;j++)pole(-15.19-j*.38,7.33-j*.086,stand+15,.64-j*.074,.39,j%2?paper:0xed561f,0,PI/2+.22)
 end()
 for(let i=0;i<(small?3:2);i++){
  for(let j=0;j<31;j++){
   const x=-44+j*11+4*i
   tree(x,rwy-28-i*11-6*sin(j),9+8*sin(j*2+i)**2,0)
  }
  end()
 }
 if(small)return
 // Freight shed, cargo cage and maintenance bays visible from gate windows.
 for(let j=0;j<(hub?3:1);j++){
  const x=65+j*30,z=back+10
  box(x,4.6,z,28,9.2,19,0x879596,0,concrete)
  box(x,9.41,z,29,.42,20,color)
  box(x,3.95,z-9.57,23,7.9,.21,ink)
  for(let i=-5;i<=5;i++){
   box(x+i*2.03,4,z-9.71,1.95,8,.082,silver)
   box(x+i*2.03,6.67,z-9.8,1.76,.8,.09,lampWhite,1)
  }
  facade(x,z-10,PI,()=>sign(0,8.62,0,10,1,['FREIGHT','MAINTENANCE  1','MAINTENANCE  2'][j],'#1c3041'))
  for(let i=0;i<6;i++)box(x-6+i*2.8,1.07,z-13,2.5,2.14,3.7,i%2?color:ink)
  end()
 }
 if(hub){
  pole(38,6,back+11,4,12,silver);pole(38,12,back+11,6.4,.6,color)
  pole(38,13.5,back+11,6,2.55,glass,3);pole(38,15,back+11,6.7,.52,ink)
  pole(38,17,back+11,.12,4,silver);pole(38,19,back+11,.29,.32,0xff5034,1)
  end()
 }
}

// Short-field fixed-gear commuter for the gravel strip. Unlike Island Air's
// floatplane, this one rolls right up to the terminal.
export function remoteAirKit({box,quad,pole,end}){
 const finish=()=>end(0,0,0,0,false)
 const red=0xc54324
 const ring=([z,y,r],i)=>[r*cos(PI*i/6),y+r*sin(PI*i/6),z]
 const sections=[[-5,1.68,.08],[-4,1.63,.19],[-1,1.59,.74],[1.6,1.59,.74],[2.3,1.48,.54],[3.47,1.5,.42],[3.5,1.5,0]]
 for(let i=1;i<sections.length;i++)for(let j=0;j<12;j++){
  const r=sections[i-1],s=sections[i]
  quad(ring(r,j),ring(r,j+1),ring(s,j+1),ring(s,j),i>4||j===6?red:j>6?ink:paper)
 }
 for(let k of [-1,1]){
  for(let i=0;i<3;i++)box(k*.719,1.83,1.19-i*.81,.061,.45,.67,ink,3)
  quad([k*.7,1.63,1.56],[k*.63,2.14,1.48],[0,2.21,1.55],[0,1.8,2.27],ink,3)
  box(k*3.15,2.35,.36,6.3,.14,1.69,paper)
  box(k*6.54,2.35,.36,.5,.14,1.69,red)
  pole(k*2.34,1.73,.51,.076,3.65,silver,0,-k*1.22)
  pole(k*.86,.71,.73,.11,1.26,silver,0,k*.52)
  pole(k*1.1,.284,.73,.56,.19,ink,0,PI/2)
  const p=(z,y)=>[k*.067,y,z]
  quad(p(-5,1.6),p(-4.99,3.06),p(-4.48,3.06),p(-3.37,1.64),red)
  // The white gull of Widow’s Inlet, painted on both sides of the rudder.
  const wing=(z,y)=>[k*.076,y,z]
  for(const s of [-1,1])quad(wing(-4.5,2.18),wing(-4.5+s*.37,2.59),wing(-4.5+s*.37,2.68),wing(-4.5,2.41),paper)
  box(k*1.3,1.78,-4.36,2.6,.105,.87,paper)
 }
 pole(0,.67,-4.5,.084,1.36,silver)
 pole(0,.2,-4.5,.4,.14,ink,0,PI/2)
 box(0,1.51,3.55,.27,.27,.35,silver)
 const plane=finish(),rotors=[]
 for(let i=0;i<8;i++){
  for(let j=0;j<3;j++){
   const b=(j+i/8)*PI*2/3
   const p=(r,u)=>[r*cos(b)+u*sin(b),1.51+r*sin(b)-u*cos(b),3.63]
   quad(p(.08,-.08),p(.08,.08),p(1.1,.096),p(1.1,-.096),ink)
   quad(p(1.1,-.096),p(1.1,.096),p(1.25,.087),p(1.25,-.087),amber)
  }
  rotors.push(finish())
 }
 return {plane,rotors,uniform:crewVest({box,quad,end},true)}
}

// Minutes are measured against the actual timetable, so delays, missed
// connections and overnight closures do not create phantom movements.
// BBR can have a departure and an inbound aircraft just fifteen minutes
// apart. Keep each runway use below half that headway.
const windowMinutes=id=>id===9?7:14
function movement(id,f){
 const duration=windowMinutes(id)
 if(f.landing<=duration)return 'landing'
 if(f.airborne<=duration)return 'airborne'
 if(f.arrival<=32&&f.arrival<f.airborne)return 'arrival'
 if(f.departure<=35&&f.departure<f.landing)return 'departure'
}
export function remoteAirPose(id,f){
 const z=fields[id].back-23,west=-PI/2,east=PI/2,rwy=z-48
 const phase=movement(id,f),scale=14/windowMinutes(id)
 if(phase==='landing'){
  const landing=f.landing*scale
  if(landing>=7){
   const u=(landing-7)/7
   return [100-175*u-340*u*u,56*max(0,(u-.32)/.68)**1.5,rwy,east]
  }
  if(landing>=4){
   const b=PI*(7-landing)/3
   return [100+24*sin(b),0,z-24-24*cos(b),east-b]
  }
  const u=landing/4
  return [100*u*u*(2-u),0,z,west]
 }
 if(phase==='airborne'){
  const airborne=f.airborne*scale
  if(airborne<4){
   const u=airborne/4,b=PI*u*u*(2-u)
   return [-24*sin(b),0,z-24+24*cos(b),west+b]
  }
  const u=(airborne-4)/10
  return [60*u+(id===10?366:520)*u*u,67*max(0,(u-(id===10?.47:.62))/(id===10?.53:.38))**1.5,rwy,east]
 }
 if(phase)return [0,0,z,west]
}

export function remoteAirActors(a,id){
 const {t,pos,push,actors,minute,flight:f={}}=a
 const {half:w,back}=fields[id],small=id===10,hub=id===9
 const pose=remoteAirPose(id,f),near=min(f.arrival,f.departure,f.landing,f.airborne)
 const plane=(kit,[x,y,z,b],spin)=>{
  if(hypot(pos.x-x,pos.z-z)>460)return
  const p=[x,y+.068,z,b]
  push(kit.plane,...p)
  if(kit.gear&&y<19)push(kit.gear,...p)
  push(kit.rotors[spin?floor(t*27)%8:0],...p)
 }
 if(pose){
  const phase=movement(id,f)
  const spin=phase==='landing'||phase==='airborne'||f.departure<2||f.arrival<1
  const bush=small||f[phase+'Town']===10
  plane(bush?actors.bush:actors.ellis,pose,spin)
  if(!bush&&!spin)push(actors.ellis.stairs,-6.38,.064,back-19.39,PI)
 }
 if(pos.z> -57||pos.y>47)return
 if(hub){
  plane(actors.bush,[43,0,back-1,PI],false)
  plane(actors.ellis,[156,0,back+5,PI],false)
 }
 const open=near<56||!small&&minute>=340&&minute<1275
 if(hub)employee(24,-26.5,-122.66,'scan')
 if(!open)return
 function employee(i,x,z,task,angle=0){
  if(hypot(pos.x-x,pos.z-z)>50)return
  working(actors,actors.people[i],{id:i},{x,z,y:.096,a:angle,counter:true},task,t,push)
  if(i===7||i===8||i===11){
   const airline=small||hub&&i===11?actors.bush:actors.ellis
   push(airline.uniform,x,.096+.016*sin((t+i)*3),z,angle)
  }
 }
 function traveler(i,x,z,b,moving=false){
  const dist=hypot(pos.x-x,pos.z-z)
  if(dist<.61||dist>65)return
  const m=actors.people[i]
  dressWalker(m,i,minute,false,dist<22,push,x,.094,z,b,true)
  walkLegs(m,dist<22,push,x,.094,z,b,t*5.6+i,moving)
 }
 if(small){
  const bags=sin(t*.28)>.5
  employee(7,-3.6,front-5.85,bags?'bags':'scan')
  push(actors.ellis.bags[0],-5.8,.933,front-2)
  traveler(23,4.16,front-1.88,PI/2)
 }else{
  employee(8,-w*.5-.64,front-5.85,'scan')
  employee(11,-w*.5+1.1,front-5.85,'bags')
  employee(17,5-w,back+6.16,'serve')
  if(hub){
   employee(2,21.58,front-5.85,'scan')
   employee(16,41.6,back-3,'repair',PI/2)
   employee(29,60,back-5.4,'pack')
  }
  traveler(6,5-w,back+8.25,PI)
  traveler(14,-w*.5,front-3.58,PI)
  if(f.arrival<35)for(let j=0;j<5;j++){
   const half=4.4+PI*1.03,u=(t*.63+j*half*.4)%(2*half),k=u<half?1:-1
   const v=u%half,b=max(0,v-4.4)/1.03
   push(actors.ellis.bags[j],w*.5+k*(min(v,4.4)-2.2+1.03*sin(b)),.89,front-6+k*1.03*cos(b),b+(k<0?PI:0))
  }
 }
 if(near<50){
  const count=small?2:hub?6:4
  for(let i=0;i<count;i++){
   const length=front-back+6,phase=(t*1.18+2*length*i/count)%(length*2),out=phase>=length
   traveler(19+i,out?.61:-.61,front+4-min(phase,length*2-phase),out?0:PI,true)
  }
  traveler(26,small?2.2:w*.5-2,back+1.4,PI)
 }
}
